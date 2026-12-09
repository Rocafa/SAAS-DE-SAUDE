/**
 * Risco de falta de um paciente, com o motivo em uma linha. Regra simples e transparente (NÃO é IA):
 * olha as 5 últimas consultas concluídas (atendido ou faltou); 0 faltas = baixo, 1 = médio, 2+ = alto.
 */
import { paraIsoLocal } from './ajudante/datas';
import type { Agendamento, StatusAgendamento } from './api/tipos';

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

/** Janela do histórico usada no risco de falta, igual em todas as telas (Hoje e ficha do paciente). */
export const JANELA_HISTORICO_DIAS = 120;

/** Status das consultas do paciente nos últimos JANELA_HISTORICO_DIAS dias, da mais antiga para a mais nova. */
export function historicoParaRisco(ags: Agendamento[], pacienteId: string, hoje: Date): StatusAgendamento[] {
  const ate = paraIsoLocal(hoje);
  const desde = paraIsoLocal(new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - JANELA_HISTORICO_DIAS));
  return ags
    .filter((a) => a.pacienteId === pacienteId && a.data >= desde && a.data <= ate)
    .sort((x, y) => `${x.data} ${x.hora}`.localeCompare(`${y.data} ${y.hora}`))
    .map((a) => a.status);
}
