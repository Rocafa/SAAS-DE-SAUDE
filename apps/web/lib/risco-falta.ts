/**
 * Risco de falta de um paciente, com o motivo em uma linha. Regra simples e transparente (NÃO é IA):
 * olha as 5 últimas consultas concluídas (atendido ou faltou); 0 faltas = baixo, 1 = médio, 2+ = alto.
 */
import type { StatusAgendamento } from './api/tipos';

export type NivelRisco = 'baixo' | 'medio' | 'alto';

const JANELA = 5;

/** `historico` em ordem cronológica (a mais antiga primeiro). */
export function riscoDeFalta(historico: StatusAgendamento[]): { nivel: NivelRisco; motivo: string } {
  const concluidas = historico.filter((s) => s === 'atendido' || s === 'faltou').slice(-JANELA);
  if (concluidas.length === 0) return { nivel: 'baixo', motivo: 'Sem histórico de consultas' };
  const faltas = concluidas.filter((s) => s === 'faltou').length;
  const nivel: NivelRisco = faltas >= 2 ? 'alto' : faltas === 1 ? 'medio' : 'baixo';
  return { nivel, motivo: `Faltou ${faltas} das últimas ${concluidas.length}` };
}
