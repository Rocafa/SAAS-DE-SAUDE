import { describe, expect, it } from 'vitest';
import { criarApiFake } from './api/fake';
import { MODELOS, diasPorExtenso, ehRestrito, faltasParaAssinar, faltasParaEmitir, modeloDoProfissional, textoAtestado, textoDeclaracao, validarCid } from './prontuario';

describe('modelos por nicho', () => {
  it('escolhe pelo profissional', () => {
    expect(modeloDoProfissional({ especialidade: 'Fisioterapia' })).toBe('fisio');
    expect(modeloDoProfissional({ especialidade: 'Terapia ocupacional' })).toBe('to');
    expect(modeloDoProfissional({ especialidade: 'Psicologia' })).toBe('psicologia');
  });
  it('só psicologia é compartimento sigiloso', () => {
    expect(ehRestrito('psicologia')).toBe(true);
    expect(ehRestrito('fisio')).toBe(false);
  });
  it('todo modelo tem pelo menos um campo obrigatório e rótulos sem jargão', () => {
    for (const m of Object.values(MODELOS)) {
      expect(m.campos.some((c) => c.obrigatorio)).toBe(true);
      for (const c of m.campos) expect(c.rotulo).not.toMatch(/registro|entidade|submeter|tenant/i);
    }
  });
  it('faltas para assinar dizem o campo', () => {
    expect(faltasParaAssinar('fisio', {})).toEqual(['Falta preencher “Como o paciente chegou hoje”.', 'Falta preencher “O que foi feito na sessão”.']);
    expect(faltasParaAssinar('fisio', { queixa: 'x', conduta: 'y' })).toEqual([]);
    expect(faltasParaAssinar('fisio', { queixa: '   ', conduta: 'y' })).toHaveLength(1);
  });
  it('campos clínicos da issue 167 usam as chaves da API e não mudam os obrigatórios', () => {
    expect(MODELOS.fisio.campos).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: 'diagnostico', rotulo: 'Diagnóstico e prognóstico fisioterapêuticos', tipo: 'texto', obrigatorio: false }),
        expect.objectContaining({ id: 'exames', rotulo: 'Exames complementares realizados ou solicitados', tipo: 'texto', obrigatorio: false }),
      ]),
    );
    expect(MODELOS.to.campos).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: 'diagnostico', rotulo: 'Diagnóstico e prognóstico terapêutico ocupacional', tipo: 'texto', obrigatorio: false }),
        expect.objectContaining({ id: 'exames', rotulo: 'Exames complementares realizados ou solicitados', tipo: 'texto', obrigatorio: false }),
        expect.objectContaining({ id: 'nivel_assistencia', rotulo: 'Nível de assistência', tipo: 'texto', obrigatorio: false }),
      ]),
    );
    const instrumentos = MODELOS.psicologia.campos.find((c) => c.id === 'instrumentos');
    expect(instrumentos).toMatchObject({ tipo: 'texto', obrigatorio: false });
    expect(instrumentos?.ajuda).toContain('SATEPSI');
    expect(faltasParaAssinar('to', { objetivo: 'x', atividades: 'y', diagnostico: '', exames: '', nivel_assistencia: '' })).toEqual([]);
    expect(faltasParaAssinar('psicologia', { tema: 'x', evolucao: 'y', instrumentos: '' })).toEqual([]);
  });
});

describe('documentos', () => {
  it('não emite sem registro do conselho nem sem nome da clínica', () => {
    const clinica = { nome: 'Clínica Exemplo' };
    expect(faltasParaEmitir({ nome: 'Dra. Exemplo', registro: 'CREFITO-3 000000-F' }, clinica)).toEqual([]);
    expect(faltasParaEmitir({ nome: 'Dra. Exemplo' }, clinica)[0]).toMatch(/registro do conselho de Dra. Exemplo/);
    expect(faltasParaEmitir({ nome: 'Dra. Exemplo', registro: '   ' }, clinica)).toHaveLength(1);
    expect(faltasParaEmitir(undefined, clinica)[0]).toMatch(/profissional/);
    expect(faltasParaEmitir({ nome: 'Dra. Exemplo', registro: 'CRP 06/000000' }, { nome: ' ' })[0]).toMatch(/nome da clínica/);
  });

  it('dias por extenso e limite', () => {
    expect(diasPorExtenso(1)).toBe('1 (um) dia');
    expect(diasPorExtenso(3)).toBe('3 (três) dias');
    expect(() => diasPorExtenso(0)).toThrow();
    expect(() => diasPorExtenso(16)).toThrow(/INSS/);
  });
  it('atestado só leva o CID com autorização', () => {
    const base = { paciente: 'Maria Silva', profissional: 'Dra. X', registro: 'R', data: '12 de outubro de 2026', dias: 2, cid: 'm54.5' };
    expect(textoAtestado({ ...base, autorizouCid: false })).not.toContain('CID');
    expect(textoAtestado({ ...base, autorizouCid: true })).toContain('CID: M54.5');
    expect(textoAtestado({ ...base, autorizouCid: false })).toContain('2 (dois) dias');
  });
  it('declaração de comparecimento', () => {
    expect(textoDeclaracao({ paciente: 'Ana', data: '12 de outubro de 2026', inicio: '09:00', fim: '10:00' })).toBe(
      'Declaro, para os devidos fins, que Ana compareceu a atendimento nesta clínica em 12 de outubro de 2026, das 09:00 às 10:00.',
    );
  });
  it('CID no formato', () => {
    expect(validarCid('')).toBeNull();
    expect(validarCid('M54.5')).toBeNull();
    expect(validarCid('dor nas costas')).toMatch(/formato/);
  });
});

describe('fake: registro clínico', () => {
  const agora = new Date(2026, 9, 12, 10);

  it('psicologia fica ilegível para quem não é o autor', async () => {
    const api = criarApiFake({ agora });
    const comoRecepcao = await api.listarRegistros('p04');
    const psi = comoRecepcao.find((r) => r.restrito)!;
    expect(psi.campos).toEqual({});
    await api.entrarComo('u3');
    const comoPsicologo = await api.listarRegistros('p04');
    expect(Object.keys(comoPsicologo.find((r) => r.restrito)!.campos).length).toBeGreaterThan(0);
  });

  it('abrir a demonstração como profissional dá um profissional de verdade, com vínculo', async () => {
    const api = criarApiFake({ agora, papel: 'profissional' });
    const usuario = await api.usuarioAtual();
    expect(usuario.papel).toBe('profissional');
    // Sem o vínculo o perfil não é clínico: todo registro voltaria oculto e nada poderia ser assinado.
    expect(usuario.profissionalId).toBeTruthy();
    const registros = await api.listarRegistros('p04');
    expect(registros.some((r) => Object.keys(r.campos).length > 0)).toBe(true);
  });

  it('só o profissional do atendimento escreve e assina; assinado não muda', async () => {
    const api = criarApiFake({ agora });
    const ag = (await api.listarAgendamentos({ de: '2026-10-12', ate: '2026-10-12', profissionalId: 'pr1' })).find((a) => a.status === 'chegou')!;
    await expect(api.salvarRascunho(ag.id, { queixa: 'x' })).rejects.toThrow(/Só o profissional/);
    await api.entrarComo('u2');
    const r = await api.salvarRascunho(ag.id, { queixa: 'Chegou bem' });
    await expect(api.assinarRegistro(r.id)).rejects.toThrow(/O que foi feito na sessão/);
    await api.salvarRascunho(ag.id, { queixa: 'Chegou bem', conduta: 'Exercícios' });
    const assinado = await api.assinarRegistro(r.id);
    expect(assinado.status).toBe('assinado');
    expect((await api.listarAgendamentos()).find((a) => a.id === ag.id)?.status).toBe('atendido');
    await expect(api.salvarRascunho(ag.id, { queixa: 'mudei' })).rejects.toThrow(/adendo/);
    const comAdendo = await api.adicionarAdendo(r.id, 'Esqueci: orientei gelo.');
    expect(comAdendo.adendos).toHaveLength(1);
    expect(comAdendo.campos.queixa).toBe('Chegou bem');
  });
});

describe('rascunho de IA: a revisão fica gravada no registro, não na tela', () => {
  const agora = new Date(2026, 9, 12, 10);
  it('recarregar não libera a assinatura: o registro guarda que a IA escreveu e falta revisar', async () => {
    const api = criarApiFake({ agora });
    const ag = (await api.listarAgendamentos({ de: '2026-10-12', ate: '2026-10-12', profissionalId: 'pr1' })).find((a) => a.status === 'chegou')!;
    await api.entrarComo('u2');
    const rasc = await api.rascunhoIA!(ag.id);
    const r = await api.salvarRascunho(ag.id, { queixa: rasc.texto, conduta: 'Exercícios' });
    // "Recarregar": a tela lê de novo o registro do servidor.
    expect((await api.obterRegistroDoAgendamento(ag.id))?.iaPendenteRevisao).toBe(true);
    await expect(api.assinarRegistro(r.id)).rejects.toThrow(/Revisei o rascunho/);
    await api.marcarRascunhoRevisado!(ag.id);
    expect((await api.obterRegistroDoAgendamento(ag.id))?.iaPendenteRevisao).toBe(false);
    expect((await api.assinarRegistro(r.id)).status).toBe('assinado');
  });
});

describe('B1 do Guardião: conteúdo clínico só para perfil clínico com vínculo de cuidado', () => {
  const agora = new Date(2026, 9, 12, 10);
  const fisioDe = (rs: Awaited<ReturnType<ReturnType<typeof criarApiFake>['listarRegistros']>>) => rs.filter((r) => !r.restrito);

  it('administradora não clínica e recepção veem só data e profissional', async () => {
    for (const u of ['u1', 'u4']) {
      const api = criarApiFake({ agora });
      await api.entrarComo(u);
      const rs = fisioDe(await api.listarRegistros('p01'));
      expect(rs.length).toBeGreaterThan(0);
      for (const r of rs) expect(r).toMatchObject({ campos: {}, adendos: [], conteudoOculto: true, motivoOculto: 'perfil_nao_clinico' });
    }
  });

  it('fisioterapeuta com vínculo lê; profissional sem vínculo não lê', async () => {
    const api = criarApiFake({ agora });
    await api.entrarComo('u2');
    expect(fisioDe(await api.listarRegistros('p01')).every((r) => !r.conteudoOculto && Object.keys(r.campos).length > 0)).toBe(true);
    await api.entrarComo('u5'); // administradora que também é TO, sem consulta com p01
    expect(fisioDe(await api.listarRegistros('p01')).every((r) => r.motivoOculto === 'sem_vinculo')).toBe(true);
  });

  it('anexo clínico sem nome para quem não cuida; documento administrativo aparece', async () => {
    const api = criarApiFake({ agora });
    const comoAdmin = await api.listarAnexos('p01');
    expect(comoAdmin.filter((x) => x.clinico).every((x) => x.conteudoOculto && x.nome === 'Anexo clínico')).toBe(true);
    expect(comoAdmin.find((x) => !x.clinico)?.nome).toMatch(/Carteirinha/);
    await api.entrarComo('u2');
    expect((await api.listarAnexos('p01')).some((x) => x.nome.startsWith('Raio-x'))).toBe(true);
  });
});

describe('B2 do Guardião: atestado só pelo profissional que atendeu', () => {
  const agora = new Date(2026, 9, 12, 10);
  it('recepção e administradora não emitem atestado; recibo e declaração sim', async () => {
    const api = criarApiFake({ agora });
    await expect(api.registrarEmissaoDocumento({ tipo: 'atestado', pacienteId: 'p01', profissionalId: 'pr1' })).rejects.toThrow(/profissional que atendeu/);
    await api.entrarComo('u4');
    await expect(api.registrarEmissaoDocumento({ tipo: 'atestado', pacienteId: 'p01' })).rejects.toThrow(/profissional que atendeu/);
    await expect(api.registrarEmissaoDocumento({ tipo: 'recibo', pacienteId: 'p01' })).resolves.toBeUndefined();
    await expect(api.registrarEmissaoDocumento({ tipo: 'declaracao', pacienteId: 'p01' })).resolves.toBeUndefined();
  });
  it('profissional só em nome próprio e com vínculo', async () => {
    const api = criarApiFake({ agora });
    await api.entrarComo('u2');
    await expect(api.registrarEmissaoDocumento({ tipo: 'atestado', pacienteId: 'p01', profissionalId: 'pr2' })).rejects.toThrow(/próprio nome/);
    await expect(api.registrarEmissaoDocumento({ tipo: 'atestado', pacienteId: 'p05', profissionalId: 'pr1' })).rejects.toThrow(/não atendeu/);
    await expect(api.registrarEmissaoDocumento({ tipo: 'atestado', pacienteId: 'p01', profissionalId: 'pr1' })).resolves.toBeUndefined();
  });
});
