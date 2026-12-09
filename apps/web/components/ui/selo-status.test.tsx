import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SeloStatus } from './selo-status';

describe('SeloStatus', () => {
  it('mostra texto, ícone e a cor do tom (a cor nunca vem sozinha)', () => {
    const html = renderToStaticMarkup(<SeloStatus status="faltou" />);
    expect(html).toContain('Faltou');
    expect(html).toContain('<svg');
    expect(html).toContain('text-erro');
  });

  it('status neutro não usa cor de alerta', () => {
    const html = renderToStaticMarkup(<SeloStatus status="cancelado" />);
    expect(html).toContain('Cancelado');
    expect(html).not.toMatch(/text-(ok|erro|atencao|info)/);
  });
});
