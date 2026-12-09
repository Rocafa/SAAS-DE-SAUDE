/** Selo de status da consulta: ícone + texto + cor do tom, com borda. */
import type { StatusAgendamento } from '@/lib/api/tipos';
import { aparenciaDoStatus, CLASSES_DO_TOM } from '@/lib/status';
import { cn } from '@/lib/utils';

export function SeloStatus({ status, className }: { status: StatusAgendamento; className?: string }) {
  const { tom, rotulo, icone: Icone } = aparenciaDoStatus(status);
  const c = CLASSES_DO_TOM[tom];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border bg-superficie px-2.5 py-0.5 text-[0.85rem] font-bold leading-tight',
        c.texto,
        c.borda,
        className,
      )}
    >
      <Icone aria-hidden className="size-4 shrink-0" strokeWidth={2.25} />
      {rotulo}
    </span>
  );
}
