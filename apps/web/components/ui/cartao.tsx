/** Cartão do design system: superfície, borda fina, raio de 12 px e sombra leve (nenhuma no escuro). */
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function Cartao({
  titulo,
  acao,
  children,
  className,
}: {
  titulo?: ReactNode;
  acao?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn('rounded-xl border border-borda/40 bg-superficie p-[var(--espaco-cartao)] shadow-[var(--sombra-cartao)]', className)}>
      {(titulo || acao) && (
        <header className="mb-3 flex items-center justify-between gap-3">
          {titulo && <h2 className="text-[1.125rem] font-bold leading-tight">{titulo}</h2>}
          {acao}
        </header>
      )}
      {children}
    </section>
  );
}
