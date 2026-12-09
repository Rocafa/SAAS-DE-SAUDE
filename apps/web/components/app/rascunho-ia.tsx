/**
 * Rascunho de IA da evolução: SEMPRE marcado como rascunho e NUNCA assinável sem a revisão humana
 * ("Revisei o rascunho"). Res. CFM 2.454/2026 exige a revisão; o paciente pode recusar o uso de IA.
 * Na demonstração o texto é fixo e fictício (nenhum dado sai do aparelho).
 */
import { Sparkles } from 'lucide-react';
import type { RascunhoIA as Rascunho } from '@/lib/api/tipos';
import { cn } from '@/lib/utils';

/** Pode assinar se há algum campo preenchido e, se a IA escreveu, se o profissional revisou. */
export function podeAssinar(campos: Record<string, string>, usouIA: boolean, revisado: boolean): boolean {
  const temTexto = Object.values(campos).some((v) => v.trim() !== '');
  return temTexto && (!usouIA || revisado);
}

/** Põe o rascunho no campo sem apagar o que o profissional já escreveu (entra depois, em outro parágrafo). */
export function juntarRascunho(atual: string, rascunho: string): string {
  return atual.trim() ? `${atual.trimEnd()}\n\n${rascunho}` : rascunho;
}

export function RascunhoIA({
  rascunho,
  revisado,
  onRevisado,
}: {
  rascunho: Rascunho;
  revisado: boolean;
  onRevisado: (v: boolean) => void;
}) {
  return (
    <section
      aria-label="Rascunho da IA"
      className={cn('flex flex-col gap-3 rounded-xl border-2 bg-superficie p-4', revisado ? 'border-ok' : 'border-atencao')}
    >
      <p className="flex flex-wrap items-center gap-2 font-bold">
        <Sparkles aria-hidden className="size-5 text-marca" />
        Rascunho da IA — revise antes de assinar
        <span className="rounded-full border border-marca px-2 text-[0.8rem] text-marca">IA com revisão humana — Res. CFM 2.454/2026</span>
      </p>
      <p className="text-[0.95rem] text-texto-suave">
        A IA só sugere. Você confere, corrige e assina. Antes de usar, avise: o paciente pode recusar o uso de IA no atendimento.
        {rascunho.origem === 'demonstracao' ? ' Nesta demonstração o texto é fixo e fictício.' : ''}
      </p>
      <label className="flex min-h-12 cursor-pointer items-center gap-3 font-bold">
        <input type="checkbox" checked={revisado} onChange={(e) => onRevisado(e.target.checked)} className="size-6 accent-[var(--marca)]" />
        Revisei o rascunho
      </label>
    </section>
  );
}
