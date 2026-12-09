#!/usr/bin/env node
/**
 * Reprova o build se o CSS FINAL (.next/static) tiver cor fora da paleta de app/globals.css (redesenho de
 * 12/2026; substitui o checar-cinza da ORDEM-001). Cinza puro e cor da paleta com transparência passam.
 * A lógica de leitura das cores fica em lib/cores.mjs e é testada no Vitest.
 */
import { fileURLToPath } from 'node:url';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { coresForaDaPaleta, paletaDoCss } from '../lib/cores.mjs';

const raiz = fileURLToPath(new URL('../.next/static', import.meta.url));
const paleta = paletaDoCss(readFileSync(fileURLToPath(new URL('../app/globals.css', import.meta.url)), 'utf8'));

function arquivosCss(dir) {
  const out = [];
  for (const nome of readdirSync(dir)) {
    const p = join(dir, nome);
    if (statSync(p).isDirectory()) out.push(...arquivosCss(p));
    else if (nome.endsWith('.css')) out.push(p);
  }
  return out;
}

let arquivos;
try {
  arquivos = arquivosCss(raiz);
} catch {
  console.error('checar-cores: não achei .next/static. Rode "next build" antes.');
  process.exit(1);
}
if (arquivos.length === 0) {
  console.error('checar-cores: nenhum CSS gerado. Algo mudou no build; confira antes de liberar.');
  process.exit(1);
}

let falhas = 0;
for (const arquivo of arquivos) {
  for (const cor of coresForaDaPaleta(readFileSync(arquivo, 'utf8'), paleta)) {
    falhas++;
    console.error(`checar-cores: cor fora da paleta em ${arquivo.replace(raiz, '.next/static')}: ${cor}`);
  }
}
if (falhas) {
  console.error(`checar-cores: ${falhas} cor(es) fora da paleta. Use só os tokens de app/globals.css.`);
  process.exit(1);
}
console.log(`checar-cores: ${arquivos.length} arquivo(s) CSS conferido(s), só cores da paleta.`);
