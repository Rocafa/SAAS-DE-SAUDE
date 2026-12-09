/**
 * Design system com paleta de saúde (redesenho de 12/2026, substitui a ORDEM-001 do cinza): toda cor do
 * app vem dos tokens de app/globals.css, e o contraste mínimo é conferido aqui no claro e no escuro
 * (texto >= 7:1, selos >= 4,5:1, borda de campo >= 3:1). O CSS final do build é conferido por
 * scripts/checar-cores.mjs (roda no "pnpm build") e as telas renderizadas pelo Playwright.
 */
import { fileURLToPath } from 'node:url';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contraste, coresForaDaPaleta, paletaDoCss } from './cores.mjs';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const css = readFileSync(join(raiz, 'app/globals.css'), 'utf8');

function tokens(bloco: string): Record<string, string> {
  return Object.fromEntries([...bloco.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map((m) => [m[1]!, m[2]!]));
}
const claro = tokens(css.slice(css.indexOf(':root {'), css.indexOf('@media (prefers-color-scheme: dark) {')));
const escuro = tokens(css.slice(css.indexOf('@media (prefers-color-scheme: dark) {')));
const temas = [
  ['claro', claro],
  ['escuro', { ...claro, ...escuro }],
] as const;

function fontes(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    if (['node_modules', '.next', 'e2e'].includes(n)) return [];
    if (statSync(p).isDirectory()) return fontes(p);
    return /\.(tsx|ts|css)$/.test(n) && !n.endsWith('.test.ts') ? [p] : [];
  });
}

describe('cores: só as da paleta', () => {
  it('detector: cor fora da paleta reprova, cor da paleta (com ou sem alfa) passa', () => {
    const p = paletaDoCss(css);
    expect(coresForaDaPaleta('a{color:#2563eb}', p)).toEqual(['#2563eb']);
    expect(coresForaDaPaleta(`a{color:${claro['marca']}}`, p)).toEqual([]);
    expect(coresForaDaPaleta('a{color:rgba(11, 93, 91, 0.1)}', p)).toEqual([]); // --marca com alfa
    expect(coresForaDaPaleta('a{color:#767676}', p)).toEqual([]); // cinza continua valendo
    expect(coresForaDaPaleta('a{color:blue}', p)).toEqual(['blue']);
  });

  it('detector: oklab que o navegador calcula (ex.: border-borda/40) vale se o RGB for da paleta', () => {
    const p = paletaDoCss(css);
    // --borda (#6b7676) com transparência, como o Chrome devolve no getComputedStyle.
    expect(coresForaDaPaleta('a{border-color:oklab(0.55662 -0.0126207 -0.00380215 / 0.6)}', p)).toEqual([]);
    // Azul fora da paleta, em oklab.
    expect(coresForaDaPaleta('a{color:oklab(0.546 -0.037 -0.213)}', p)).toEqual(['oklab(0.546 -0.037 -0.213)']);
  });

  it('a paleta tem os tokens da marca e de status, no claro e no escuro', () => {
    for (const nome of ['marca', 'marca-suave', 'fundo', 'superficie', 'texto', 'texto-suave', 'ok', 'atencao', 'erro', 'info']) {
      expect(claro[nome], `claro --${nome}`).toBeDefined();
      expect(escuro[nome], `escuro --${nome}`).toBeDefined();
    }
  });

  it('globals.css só declara cores da própria paleta', () => {
    expect(coresForaDaPaleta(css, paletaDoCss(css))).toEqual([]);
  });

  it('a paleta padrão do Tailwind foi apagada (bg-blue-500 não existe)', () => {
    expect(css).toMatch(/--color-\*:\s*initial/);
  });

  it('nenhum arquivo do app usa cor fora da paleta', () => {
    const paleta = /\b(?:bg|text|border|ring|outline|fill|stroke|from|to|via|shadow|decoration|accent|caret|placeholder)-(?:slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d{2,3}\b/;
    const p = paletaDoCss(css);
    for (const arquivo of fontes(raiz)) {
      const codigo = readFileSync(arquivo, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
      expect(paleta.test(codigo), `${arquivo} usa classe de paleta`).toBe(false);
      expect(coresForaDaPaleta(codigo, p), arquivo).toEqual([]);
    }
  });
});

describe('contraste do texto AAA (>= 7:1)', () => {
  const pares: [string, string][] = [
    ['texto', 'fundo'],
    ['texto', 'superficie'],
    ['texto-suave', 'fundo'],
    ['texto-suave', 'superficie'],
    // Colunas da sala de espera, botão "suave" e caixa do rascunho de IA.
    ['texto', 'superficie-2'],
    ['texto-suave', 'superficie-2'],
    ['texto-suave', 'marca-suave'],
    ['principal-texto', 'marca'],
  ];
  for (const [tema, t] of temas) {
    it.each(pares)(`${tema}: %s sobre %s`, (frente, fundo) => {
      expect(contraste(t[frente]!, t[fundo]!)).toBeGreaterThanOrEqual(7);
    });
  }
});

describe('selos e marca (>= 4,5:1)', () => {
  const pares: [string, string][] = [
    ['ok', 'superficie'],
    ['atencao', 'superficie'],
    ['erro', 'superficie'],
    ['info', 'superficie'],
    ['marca', 'superficie'],
    ['marca', 'marca-suave'],
    ['ok', 'fundo'],
    ['atencao', 'fundo'],
    ['erro', 'fundo'],
    ['info', 'fundo'],
  ];
  for (const [tema, t] of temas) {
    it.each(pares)(`${tema}: %s sobre %s`, (frente, fundo) => {
      expect(contraste(t[frente]!, t[fundo]!)).toBeGreaterThanOrEqual(4.5);
    });
  }
});

describe('componentes de interface (>= 3:1)', () => {
  for (const [tema, t] of temas) {
    it(`${tema}: borda de campo sobre o fundo e a superfície`, () => {
      expect(contraste(t['borda']!, t['fundo']!)).toBeGreaterThanOrEqual(3);
      expect(contraste(t['borda']!, t['superficie']!)).toBeGreaterThanOrEqual(3);
    });
  }
});
