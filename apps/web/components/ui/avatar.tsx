/** Círculo com as iniciais do nome. Só visual (aria-hidden): o nome sempre aparece escrito ao lado. */
import { cn } from '@/lib/utils';

const LIGACOES = new Set(['de', 'da', 'do', 'das', 'dos', 'e']);

export function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter((p) => p && !LIGACOES.has(p.toLowerCase()));
  if (partes.length === 0) return '';
  const primeira = partes[0]!.charAt(0);
  const ultima = partes.length > 1 ? partes[partes.length - 1]!.charAt(0) : '';
  return (primeira + ultima).toUpperCase();
}

export function Avatar({ nome, className }: { nome: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn('flex size-11 shrink-0 items-center justify-center rounded-full bg-marca-suave text-[0.95rem] font-bold text-marca', className)}
    >
      {iniciais(nome)}
    </span>
  );
}
