/** Regra de qual estado fica na tela enquanto a nova resposta não chega. */
import { describe, expect, it } from 'vitest';
import { aoRecarregar, ehMesmaPergunta, type EstadoConsulta } from './dados';

const pronto: EstadoConsulta<number> = { estado: 'pronto', dados: 1 };

describe('aoRecarregar', () => {
  it('atualização em segundo plano não pisca a tela', () => {
    expect(aoRecarregar(pronto, true)).toBe(pronto);
  });

  it('pergunta nova volta a carregando, para não mostrar a resposta da pergunta antiga', () => {
    expect(aoRecarregar(pronto, false)).toEqual({ estado: 'carregando' });
  });

  it('erro e carregando sempre recomeçam', () => {
    expect(aoRecarregar({ estado: 'erro', mensagem: 'x', tentarDeNovo: () => {} }, true)).toEqual({ estado: 'carregando' });
    expect(aoRecarregar({ estado: 'carregando' }, true)).toEqual({ estado: 'carregando' });
  });
});

describe('ehMesmaPergunta', () => {
  const apiDaClinicaA = {};
  const apiDaClinicaB = {};

  it('mesmos filtros e mesma API: é a mesma pergunta (atualização em segundo plano)', () => {
    expect(ehMesmaPergunta({ pergunta: '["7d"]', api: apiDaClinicaA }, { pergunta: '["7d"]', api: apiDaClinicaA })).toBe(true);
  });

  it('filtro trocado é pergunta nova', () => {
    expect(ehMesmaPergunta({ pergunta: '["30d"]', api: apiDaClinicaA }, { pergunta: '["7d"]', api: apiDaClinicaA })).toBe(false);
  });

  it('troca de sessão, clínica ou papel (outra API) é pergunta nova, mesmo com os mesmos filtros', () => {
    const anterior = { pergunta: '["7d"]', api: apiDaClinicaA };
    const atual = { pergunta: '["7d"]', api: apiDaClinicaB };
    expect(ehMesmaPergunta(anterior, atual)).toBe(false);
    expect(aoRecarregar(pronto, ehMesmaPergunta(anterior, atual))).toEqual({ estado: 'carregando' });
  });
});
