import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Cronometro, formatarDuracao } from './cronometro';

describe('Cronometro', () => {
  it('é um timer que o leitor de tela entende', () => {
    const html = renderToStaticMarkup(<Cronometro />);
    expect(html).toContain('role="timer"');
    expect(html).toContain('Tempo de atendimento');
  });

  it('formata minutos e segundos', () => {
    expect(formatarDuracao(0)).toEqual({ curto: '00:00', falado: '0 minutos e 0 segundos' });
    expect(formatarDuracao(125)).toEqual({ curto: '02:05', falado: '2 minutos e 5 segundos' });
  });
});
