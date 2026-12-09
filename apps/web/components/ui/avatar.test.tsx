import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Avatar, iniciais } from './avatar';

describe('iniciais', () => {
  it('primeira e última palavra do nome', () => {
    expect(iniciais('Maria Eduarda Santos')).toBe('MS');
  });
  it('ignora "de", "da", "dos" e espaços sobrando', () => {
    expect(iniciais('  João   dos Santos ')).toBe('JS');
  });
  it('nome de uma palavra vira uma letra', () => {
    expect(iniciais('Ana')).toBe('A');
  });
});

describe('Avatar', () => {
  it('é só visual: o nome já está escrito ao lado', () => {
    const html = renderToStaticMarkup(<Avatar nome="Pedro Santos" />);
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('PS');
  });
});
