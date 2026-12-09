/**
 * "Recentes" do Ajudante: só na memória desta aba, nunca em armazenamento do navegador (trava de
 * privacidade em lib/privacidade.test.ts). `limparRecentes()` roda em `limpar()` (sair, 401, troca de
 * sessão ou de clínica), para o próximo usuário de um computador compartilhado não ver nomes.
 */
export interface Recente {
  titulo: string;
  rota?: string;
}

const MAX_RECENTES = 5;
let recentesDaAba: Recente[] = [];

export function lerRecentes(): Recente[] {
  return recentesDaAba;
}

export function guardarRecente(r: Recente) {
  recentesDaAba = [r, ...recentesDaAba.filter((x) => x.titulo !== r.titulo)].slice(0, MAX_RECENTES);
}

export function limparRecentes() {
  recentesDaAba = [];
}
