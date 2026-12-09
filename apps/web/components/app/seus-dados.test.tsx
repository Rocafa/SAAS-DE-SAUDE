import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SeusDados } from './seus-dados';

describe('SeusDados (garantia de saída)', () => {
  it('promete a saída e leva à exportação total', () => {
    const html = renderToStaticMarkup(<SeusDados />);
    expect(html).toContain('Seus dados são seus');
    expect(html).toContain('Levar todos os dados');
    expect(html).toContain('href="/configuracoes/privacidade"');
  });
});
