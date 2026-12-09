import { describe, expect, it } from 'vitest';
import { lerDensidade } from './densidade';

describe('densidade da interface', () => {
  it('sem nada guardado, é confortável', () => {
    expect(lerDensidade(null)).toBe('confortavel');
  });
  it('lê o compacto guardado', () => {
    expect(lerDensidade('compacto')).toBe('compacto');
  });
  it('valor estranho no armazenamento volta para confortável', () => {
    expect(lerDensidade('xyz')).toBe('confortavel');
  });
});
