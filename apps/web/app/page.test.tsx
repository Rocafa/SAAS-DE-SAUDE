import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import HomePage from './page';

describe('HomePage', () => {
  const html = renderToStaticMarkup(<HomePage />);

  it('renderiza o título da plataforma', () => {
    expect(html).toContain('<h1');
    expect(html).toContain('Plataforma Saúde');
  });

  it('leva à demonstração e ao login', () => {
    expect(html).toContain('href="/inicio"');
    expect(html).toContain('href="/entrar"');
  });

  it('avisa que a demonstração usa pacientes fictícios', () => {
    expect(html).toContain('pacientes fictícios');
  });

  it('não inventa números: nenhum percentual nem contagem de clientes', () => {
    const texto = html.replace(/<[^>]+>/g, ' ');
    expect(texto).not.toMatch(/\d+\s*%/);
    expect(texto).not.toMatch(/\d+\s*(clínicas|clientes|usuários)/i);
  });
});
