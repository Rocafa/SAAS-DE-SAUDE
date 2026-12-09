'use client';

import { Building2, ChevronRight, ClipboardList, Clock, CreditCard, ShieldCheck, Stethoscope, Users, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { SECOES } from '@/components/app/configuracoes';
import { Titulo } from '@/components/app/estrutura';

/** Ícone de cada seção (só visual: o título diz o que é). */
const ICONE: Record<string, LucideIcon> = {
  clinica: Building2,
  usuarios: Users,
  horarios: Clock,
  tipos: Stethoscope,
  modelos: ClipboardList,
  privacidade: ShieldCheck,
  plano: CreditCard,
};

export default function PaginaConfiguracoes() {
  return (
    <>
      <Titulo descricao="Ajustes da clínica. Para sair do sistema, veja “Plano e assinatura”: cancelar é aqui mesmo, sem ligação.">Configurações</Titulo>
      <ul className="grid gap-3 sm:grid-cols-2">
        {Object.entries(SECOES).map(([id, s]) => {
          const Icone = ICONE[id] ?? ChevronRight;
          return (
            <li key={id}>
              <Link href={`/configuracoes/${id}`} className="cartao-link group flex h-full min-h-20 items-center gap-4 p-4">
                <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-marca-suave text-marca">
                  <Icone className="size-6" />
                </span>
                <span className="flex flex-1 flex-col">
                  <span className="text-lg font-bold">{s.titulo}</span>
                  <span className="text-texto-suave">{s.descricao}</span>
                </span>
                <ChevronRight aria-hidden className="size-6 shrink-0 text-texto-suave transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
