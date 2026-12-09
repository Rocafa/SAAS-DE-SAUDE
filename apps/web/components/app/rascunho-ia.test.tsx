import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { podeAssinar, RascunhoIA } from './rascunho-ia';

describe('podeAssinar (rascunho de IA exige revisão humana)', () => {
  it('com rascunho da IA e sem revisão: não assina', () => {
    expect(podeAssinar({ evolucao: 'x' }, true, false)).toBe(false);
  });
  it('com rascunho da IA revisado: assina', () => {
    expect(podeAssinar({ evolucao: 'x' }, true, true)).toBe(true);
  });
  it('sem IA: assina com texto preenchido', () => {
    expect(podeAssinar({ evolucao: 'x' }, false, false)).toBe(true);
  });
  it('tudo vazio: não assina', () => {
    expect(podeAssinar({ evolucao: '' }, false, false)).toBe(false);
  });
  it('só espaços conta como vazio', () => {
    expect(podeAssinar({ evolucao: '   ', plano: '' }, false, false)).toBe(false);
  });
});

describe('RascunhoIA', () => {
  it('avisa que é rascunho, cita a norma e o direito de recusar', () => {
    const html = renderToStaticMarkup(
      <RascunhoIA rascunho={{ texto: 'Texto fictício', origem: 'demonstracao' }} revisado={false} onRevisado={() => {}} />,
    );
    expect(html).toContain('Rascunho da IA — revise antes de assinar');
    expect(html).toContain('Res. CFM 2.454/2026');
    expect(html).toContain('o paciente pode recusar');
    expect(html).toContain('Revisei o rascunho');
  });
});
