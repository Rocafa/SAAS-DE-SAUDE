/**
 * Como cada status de consulta aparece: tom de cor + ícone + texto. A cor nunca é o único sinal
 * (quem não distingue cor lê o texto e vê o ícone).
 */
import { Ban, CircleCheck, CircleDashed, CircleX, DoorOpen, Stethoscope, type LucideIcon } from 'lucide-react';
import type { StatusAgendamento } from './api/tipos';

export type Tom = 'ok' | 'atencao' | 'erro' | 'info' | 'neutro';

const APARENCIA: Record<StatusAgendamento, { tom: Tom; rotulo: string; icone: LucideIcon }> = {
  agendado: { tom: 'atencao', rotulo: 'Falta confirmar', icone: CircleDashed },
  confirmado: { tom: 'ok', rotulo: 'Confirmado', icone: CircleCheck },
  chegou: { tom: 'info', rotulo: 'Chegou', icone: DoorOpen },
  em_atendimento: { tom: 'info', rotulo: 'Em atendimento', icone: Stethoscope },
  atendido: { tom: 'ok', rotulo: 'Atendido', icone: CircleCheck },
  faltou: { tom: 'erro', rotulo: 'Faltou', icone: CircleX },
  cancelado: { tom: 'neutro', rotulo: 'Cancelado', icone: Ban },
};

export function aparenciaDoStatus(s: StatusAgendamento): { tom: Tom; rotulo: string; icone: LucideIcon } {
  return APARENCIA[s];
}

/** Classes de texto e borda de cada tom (o Tailwind precisa ver as classes inteiras no código). */
export const CLASSES_DO_TOM: Record<Tom, { texto: string; borda: string; faixa: string }> = {
  ok: { texto: 'text-ok', borda: 'border-ok', faixa: 'border-l-ok' },
  atencao: { texto: 'text-atencao', borda: 'border-atencao', faixa: 'border-l-atencao' },
  erro: { texto: 'text-erro', borda: 'border-erro', faixa: 'border-l-erro' },
  info: { texto: 'text-info', borda: 'border-info', faixa: 'border-l-info' },
  neutro: { texto: 'text-texto-suave', borda: 'border-borda', faixa: 'border-l-borda' },
};
