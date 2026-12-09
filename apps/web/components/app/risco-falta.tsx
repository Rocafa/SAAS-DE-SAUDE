/** Selo do risco de falta, com o motivo escrito (regra explicada, sem IA). */
import { ShieldCheck, TriangleAlert } from 'lucide-react';
import type { StatusAgendamento } from '@/lib/api/tipos';
import { riscoDeFalta } from '@/lib/risco-falta';
import { cn } from '@/lib/utils';

const ROTULO = { baixo: 'Risco baixo', medio: 'Risco médio', alto: 'Risco alto' } as const;
const COR = { baixo: 'text-texto-suave', medio: 'text-atencao', alto: 'text-erro' } as const;

export function RiscoFalta({ historico, className }: { historico: StatusAgendamento[]; className?: string }) {
  const { nivel, motivo } = riscoDeFalta(historico);
  const Icone = nivel === 'baixo' ? ShieldCheck : TriangleAlert;
  return (
    <span
      title={`Risco de falta: ${motivo}`}
      className={cn('flex flex-wrap items-center gap-x-1.5 text-[0.85rem] font-bold leading-tight', COR[nivel], className)}
    >
      <Icone aria-hidden className="size-4 shrink-0" />
      <span className="whitespace-nowrap">
        {ROTULO[nivel]}
        <span className="sr-only"> de falta</span>
      </span>
      <span className="font-normal text-texto-suave">{motivo}</span>
    </span>
  );
}
