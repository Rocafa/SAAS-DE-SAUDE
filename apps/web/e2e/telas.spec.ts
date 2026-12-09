import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { coresForaDaPaleta, paletaDoCss } from '../lib/cores.mjs';
import { capturar, exigirModoFake } from './captura';

const TELAS: [string, string][] = [
  ['inicio', '/inicio'],
  ['agenda', '/agenda'],
  ['marcar-consulta', '/agenda/marcar'],
  ['pacientes', '/pacientes'],
  ['ficha-paciente', '/pacientes/p01'],
  ['mais', '/mais'],
  ['agenda-semana', '/agenda?ver=semana'],
  ['agenda-profissional', '/agenda?ver=profissional'],
  ['lista-espera', '/agenda?ver=espera'],
  ['novo-paciente', '/pacientes/novo'],
  ['atendimento-recepcao', '/atendimento'],
  ['documentos-vazio', '/documentos'],
  ['prontuario-sigiloso', '/pacientes/p04/prontuario'],
  ['financeiro', '/financeiro'],
  ['recibos', '/financeiro/recibos'],
  ['guias', '/guias'],
  ['mensagens', '/mensagens'],
  ['relatorios', '/relatorios'],
  ['configuracoes', '/configuracoes'],
  ['config-clinica', '/configuracoes/clinica'],
  ['config-usuarios', '/configuracoes/usuarios'],
  ['config-horarios', '/configuracoes/horarios'],
  ['config-tipos', '/configuracoes/tipos'],
  ['config-modelos', '/configuracoes/modelos'],
  ['config-privacidade', '/configuracoes/privacidade'],
  ['config-plano', '/configuracoes/plano'],
  ['primeiros-passos', '/primeiros-passos'],
  ['ajuda', '/ajuda'],
  ['entrar', '/entrar'],
  ['esqueci-senha', '/esqueci-senha'],
  ['convite', '/convite'],
  ['escolher-clinica', '/escolher-clinica'],
  ['sessao-expirada', '/sessao-expirada'],
  ['portal-entrar', '/portal/entrar'],
  ['portal-consultas', '/portal'],
  ['portal-documentos', '/portal/documentos'],
  ['portal-dados', '/portal/dados'],
  ['portal-direitos', '/portal/direitos'],
  ['portal-convite', '/portal/convite'],
  ['sem-conexao', '/offline'],
  ['pagina-404', '/nao-existe-esta-pagina'],
];


/** Paleta do design system, lida do próprio globals.css (claro e escuro). */
const PALETA = paletaDoCss(readFileSync(fileURLToPath(new URL('../app/globals.css', import.meta.url)), 'utf8'));

/** Lê as cores CALCULADAS de todos os elementos da tela e devolve as que estão fora da paleta. */
async function coresRenderizadas(page: Page): Promise<string[]> {
  const cores = await page.evaluate(() => {
    const props = ['color', 'background-color', 'border-top-color', 'border-bottom-color', 'border-left-color', 'border-right-color', 'outline-color', 'fill', 'stroke', 'box-shadow', 'text-decoration-color'];
    const out = new Set<string>();
    for (const el of Array.from(document.querySelectorAll('*'))) {
      const cs = getComputedStyle(el);
      for (const p of props) {
        const v = cs.getPropertyValue(p);
        if (v && v !== 'none') out.add(v);
      }
    }
    return [...out];
  });
  return cores.flatMap((c) => coresForaDaPaleta(`x{c:${c}}`, PALETA));
}

async function axe(page: Page) {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  return r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

test.describe('telas do PR 1', () => {
  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage();
    try {
      await exigirModoFake(page);
    } finally {
      await page.close();
    }
  });

  for (const [nome, rota] of TELAS) {
    test(`${nome}: acessível, só cores da paleta, letra de 18 px e captura`, async ({ page }, info) => {
      await page.goto(rota);
      await expect(page.locator('main h1').first()).toBeVisible();
      await page.waitForLoadState('networkidle');
      expect(await axe(page)).toEqual([]);
      expect(await coresRenderizadas(page)).toEqual([]);
      expect(await page.evaluate(() => getComputedStyle(document.body).fontSize)).toBe('18px');

      // Alvos de clique: botões, campos e itens de menu com pelo menos 48 px de altura.
      const pequenos = await page.evaluate(() =>
        Array.from(document.querySelectorAll('button, input, select, nav a'))
          .filter((el) => (el as HTMLElement).getClientRects().length > 0)
          // Caixa de marcar conta pelo rótulo inteiro, que é clicável.
          .map((el) => (el.matches('input[type=checkbox], input[type=radio]') ? (el.closest('label') ?? el) : el))
          .filter((el) => el.getBoundingClientRect().height < 48)
          .map((el) => el.outerHTML.slice(0, 80)),
      );
      expect(pequenos).toEqual([]);

      await capturar(page, info, nome);
    });
  }

  test('modo escuro também só usa a paleta e é acessível', async ({ page }, info) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/inicio');
    await expect(page.locator('main h1')).toBeVisible();
    await page.waitForLoadState('networkidle');
    expect(await axe(page)).toEqual([]);
    expect(await coresRenderizadas(page)).toEqual([]);
    await capturar(page, info, 'inicio-escuro');
  });

  test('Ajudante aberto: acessível e só cores da paleta', async ({ page }, info) => {
    await page.goto('/inicio');
    await page.getByTestId('abrir-ajudante').click();
    await page.getByRole('combobox', { name: 'O que você precisa?' }).fill('marcar consulta para João quinta às 14h');
    await expect(page.getByRole('option').first()).toBeVisible();
    expect(await axe(page)).toEqual([]);
    expect(await coresRenderizadas(page)).toEqual([]);
    await capturar(page, info, 'ajudante', { fullPage: false });
  });

  test('modo compacto em 375 px: nenhum alvo clicável abaixo de 48 px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    // A preferência salva no aparelho, como quando a pessoa liga "Tela compacta" no menu.
    await page.addInitScript(() => localStorage.setItem('densidade', 'compacto'));
    await page.goto('/inicio');
    await expect(page.locator('main h1').first()).toBeVisible();
    await page.waitForLoadState('networkidle');
    expect(await page.evaluate(() => document.documentElement.dataset.densidade)).toBe('compacto');
    const pequenos = await page.evaluate(() =>
      Array.from(document.querySelectorAll('a, button, [role=button]'))
        .filter((el) => (el as HTMLElement).getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden')
        // "Pular para o conteúdo" só aparece (com 48 px) quando recebe o foco.
        .filter((el) => !el.classList.contains('sr-only'))
        .filter((el) => el.getBoundingClientRect().height < 48)
        .map((el) => el.outerHTML.slice(0, 80)),
    );
    expect(pequenos).toEqual([]);
  });

  test('estado de erro tem "Tentar de novo"', async ({ page }) => {
    await page.goto('/inicio?demo=erro');
    await expect(page.getByRole('button', { name: 'Tentar de novo' })).toBeVisible();
  });

  test('estado vazio diz o que fazer', async ({ page }) => {
    await page.goto('/inicio?demo=vazio');
    await expect(page.getByText('Nenhuma consulta marcada para hoje')).toBeVisible();
    await expect(page.getByText(/Aperte “Marcar consulta”/)).toBeVisible();
  });

  test('estado carregando aparece', async ({ page }) => {
    await page.goto('/pacientes?demo=lento');
    await expect(page.getByRole('status').filter({ hasText: 'Carregando' })).toBeVisible();
  });

  test('sem internet mostra aviso', async ({ page, context }) => {
    await page.goto('/inicio');
    await context.setOffline(true);
    await expect(page.getByText(/Sem internet/)).toBeVisible();
    await context.setOffline(false);
    await expect(page.getByText(/Sem internet/)).toBeHidden();
  });

  test('erro de formulário diz o que fazer', async ({ page }) => {
    await page.goto('/agenda/marcar');
    await page.getByTestId('confirmar-consulta').click();
    await expect(page.getByText('Falta o paciente. Digite o nome e escolha na lista.')).toBeVisible();
    await expect(page.getByText('Falta o dia. Escolha no calendário.')).toBeVisible();
  });

  test('menu: 6 itens no computador, 4 + Mais no celular', async ({ page }, info) => {
    await page.goto('/inicio');
    const menu = page.locator('nav[aria-label="Menu principal"]:visible a');
    await expect(menu).toHaveCount(info.project.name === 'celular' ? 5 : 6);
    await expect(menu.last()).toHaveText('Mais');
  });

  test('rota desconhecida dá 404', async ({ page }) => {
    const r = await page.goto('/nao-existe-isso');
    expect(r?.status()).toBe(404);
  });
});
