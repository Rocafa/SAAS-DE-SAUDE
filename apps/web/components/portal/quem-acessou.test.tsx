import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { AcessoProntuario } from '@/lib/api/portal';
import { QuemAcessou } from './quem-acessou';

const ACESSO: AcessoProntuario = { quando: '2026-12-05T14:30:00', funcao: 'Fisioterapeuta', motivo: 'Consulta de rotina' };

describe('QuemAcessou (só a função, nunca o nome)', () => {
  it('mostra a função, o motivo e a data em pt-BR', () => {
    const html = renderToStaticMarkup(<QuemAcessou acessos={[ACESSO]} />);
    expect(html).toContain('Fisioterapeuta');
    expect(html).toContain('Consulta de rotina');
    expect(html).toContain('05/12/2026');
  });

  it('traz o selo "Demonstração"', () => {
    expect(renderToStaticMarkup(<QuemAcessou acessos={[ACESSO]} />)).toContain('Demonstração');
  });

  it('sem acessos: diz que ninguém acessou', () => {
    expect(renderToStaticMarkup(<QuemAcessou acessos={[]} />)).toContain('Ninguém acessou seu prontuário nos últimos 90 dias');
  });

  it('o tipo não aceita nome de quem acessou', () => {
    // @ts-expect-error -- AcessoProntuario não tem `nome` (LGPD: mostramos a função, nunca a pessoa).
    const x: AcessoProntuario = { quando: '', funcao: '', motivo: '', nome: 'x' };
    expect(x.funcao).toBe('');
  });
});
