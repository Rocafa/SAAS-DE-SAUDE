import { describe, expect, it } from 'vitest';
import { espacoInferior } from './estrutura';

describe('espacoInferior (lugar da barra inferior do celular)', () => {
  it('fora do modo foco reserva o espaço da barra', () => {
    expect(espacoInferior(false)).toContain('pb-52');
  });
  it('no modo foco a barra some, então não sobra faixa vazia', () => {
    expect(espacoInferior(true)).not.toContain('pb-52');
  });
});
