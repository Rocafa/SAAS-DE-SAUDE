import { beforeEach, describe, expect, it } from 'vitest';
import { guardarRecente, lerRecentes, limparRecentes } from './recentes';

describe('recentes do Ajudante (só na memória da aba)', () => {
  beforeEach(() => limparRecentes());

  it('guarda no máximo 5, o mais novo primeiro, sem repetir', () => {
    for (const t of ['a', 'b', 'c', 'd', 'e', 'f', 'b']) guardarRecente({ titulo: t });
    expect(lerRecentes().map((r) => r.titulo)).toEqual(['b', 'f', 'e', 'd', 'c']);
  });

  it('limparRecentes apaga tudo (troca de sessão em computador compartilhado)', () => {
    guardarRecente({ titulo: 'Maria Silva', rota: '/pacientes/p01' });
    limparRecentes();
    expect(lerRecentes()).toEqual([]);
  });
});
