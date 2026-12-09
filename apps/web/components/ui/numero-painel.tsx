/** Número grande de painel (32 px; 25 px no celular para "R$ 1.234,00" caber), algarismos tabulares. Com `href`, o cartão inteiro vira link. */
import Link from 'next/link';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function NumeroPainel({
  rotulo,
  valor,
  detalhe,
  href,
}: {
  rotulo: string;
  valor: ReactNode;
  detalhe?: ReactNode;
  href?: string;
}) {
  const corpo = (
    <>
      <span className="block text-[0.95rem] font-bold text-texto-suave">{rotulo}</span>
      <span className="mt-1 block text-[1.4rem] font-bold leading-none tabular-nums sm:text-[1.78rem]">{valor}</span>
      {detalhe && <span className="mt-1.5 block text-[0.85rem] text-texto-suave">{detalhe}</span>}
    </>
  );
  const classe = 'block min-h-12 rounded-xl border border-borda/40 bg-superficie p-[var(--espaco-cartao)] shadow-[var(--sombra-cartao)]';
  return href ? (
    <Link href={href} className={cn(classe, 'no-underline hover:border-marca')}>
      {corpo}
    </Link>
  ) : (
    <div className={classe}>{corpo}</div>
  );
}
