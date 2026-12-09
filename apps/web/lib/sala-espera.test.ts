import { describe, expect, it } from 'vitest';
import type { Agendamento, ItemEspera, StatusAgendamento } from './api/tipos';
import { FUSO_PADRAO, montarSala, sugerirDaEspera } from './sala-espera';

// 10:20 em São Paulo (fuso padrão da sala), independente do fuso da máquina que roda o teste.
const AGORA = new Date(Date.UTC(2026, 11, 9, 13, 20));

function ag(id: string, hora: string, status: StatusAgendamento): Agendamento {
  return { id, pacienteId: `p${id}`, profissionalId: 'r1', tipoId: 't1', data: '2026-12-09', hora, minutos: 50, status, encaixe: false };
}

describe('montarSala (sala de espera ao vivo)', () => {
  it('cada status vai para a sua coluna; faltou e cancelado ficam fora', () => {
    const s = montarSala(
      [ag('1', '11:00', 'agendado'), ag('2', '11:30', 'confirmado'), ag('3', '10:10', 'chegou'), ag('4', '09:00', 'em_atendimento'), ag('5', '08:00', 'atendido'), ag('6', '08:30', 'faltou'), ag('7', '12:00', 'cancelado')],
      AGORA,
    );
    expect(s.a_caminho.map((i) => i.ag.id)).toEqual(['1', '2']);
    expect(s.chegou.map((i) => i.ag.id)).toEqual(['3']);
    expect(s.em_atendimento.map((i) => i.ag.id)).toEqual(['4']);
    expect(s.concluido.map((i) => i.ag.id)).toEqual(['5']);
  });

  it('quem chegou há mais de 15 min acende a atenção', () => {
    const s = montarSala([ag('1', '10:00', 'chegou'), ag('2', '10:10', 'chegou')], AGORA);
    expect(s.chegou[0]).toMatchObject({ esperaMin: 20, atencao: true });
    expect(s.chegou[1]).toMatchObject({ esperaMin: 10, atencao: false });
  });

  it('consulta cuja hora já passou e o paciente não chegou: fica em "a caminho", com atenção', () => {
    const s = montarSala([ag('1', '10:00', 'agendado'), ag('2', '11:00', 'agendado')], AGORA);
    expect(s.a_caminho[0]).toMatchObject({ esperaMin: 20, atencao: true });
    expect(s.a_caminho[1]).toMatchObject({ esperaMin: 0, atencao: false });
  });

  it('dentro da coluna, a ordem é a da hora', () => {
    const s = montarSala([ag('b', '11:30', 'confirmado'), ag('a', '09:30', 'agendado')], AGORA);
    expect(s.a_caminho.map((i) => i.ag.id)).toEqual(['a', 'b']);
  });
});

describe('sugerirDaEspera (vaga cancelada)', () => {
  const item = (id: string, criadoEm: string): ItemEspera => ({ id, pacienteId: `p${id}`, preferencia: 'manhã', criadoEm });

  it('lista vazia: ninguém para sugerir', () => {
    expect(sugerirDaEspera([])).toBeNull();
  });

  it('sugere quem está esperando há mais tempo', () => {
    expect(sugerirDaEspera([item('2', '2026-12-05T10:00:00'), item('1', '2026-11-20T09:00:00')])?.id).toBe('1');
  });
});

describe('montarSala no fuso da clínica (não no do aparelho)', () => {
  // 13:20 em UTC = 10:20 em São Paulo (UTC-3) = 09:20 em Manaus (UTC-4), qualquer que seja o fuso do aparelho.
  const instante = new Date(Date.UTC(2026, 11, 9, 13, 20));

  it('São Paulo: chegou às 10:00, espera 20 min', () => {
    const s = montarSala([ag('1', '10:00', 'chegou')], instante, 'America/Sao_Paulo');
    expect(s.chegou[0]).toMatchObject({ esperaMin: 20, atencao: true });
  });

  it('Manaus: a mesma hora marcada 09:00 também dá 20 min', () => {
    const s = montarSala([ag('1', '09:00', 'chegou')], instante, 'America/Manaus');
    expect(s.chegou[0]).toMatchObject({ esperaMin: 20 });
  });

  it('o fuso padrão é o de São Paulo', () => {
    expect(FUSO_PADRAO).toBe('America/Sao_Paulo');
    expect(montarSala([ag('1', '10:00', 'chegou')], instante).chegou[0]?.esperaMin).toBe(20);
  });
});
