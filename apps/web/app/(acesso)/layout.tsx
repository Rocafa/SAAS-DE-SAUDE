import { CalendarCheck2, Eye, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Marca } from '@/components/ui/marca';

const PONTOS = [
  { icone: CalendarCheck2, texto: 'Agenda, prontuário e financeiro no mesmo lugar.' },
  { icone: Eye, texto: 'O paciente vê quem acessou o prontuário dele.' },
  { icone: ShieldCheck, texto: 'LGPD desde o desenho: dado de saúde só com quem cuida.' },
];

/** Telas de acesso (sem login). Fluxo de mentira até a decisão de autenticação (D4). */
export default function LayoutAcesso({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <p className="border-b border-atencao/40 bg-superficie-2 px-4 py-2 text-center text-[0.95rem] font-bold">
        Aguarda a decisão de login (D4): este acesso é de demonstração. Qualquer e-mail entra; o código é 123456.
      </p>
      <div className="grid flex-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <aside aria-label="Sobre a plataforma" className="hidden flex-col justify-between gap-10 bg-marca p-12 text-principal-texto lg:flex dark:bg-marca-suave dark:text-texto">
          <Link href="/" className="w-fit no-underline">
            <Marca tamanho="grande" invertida />
          </Link>
          <div className="flex max-w-md flex-col gap-6">
            <p className="text-[1.9rem] font-bold leading-tight">A clínica inteira em uma tela, com o paciente no centro.</p>
            <ul className="flex flex-col gap-4">
              {PONTOS.map(({ icone: Icone, texto }) => (
                <li key={texto} className="flex items-start gap-3">
                  <Icone aria-hidden className="mt-0.5 size-6 shrink-0" />
                  <span>{texto}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-[0.95rem]">Ambiente de demonstração, com pacientes fictícios.</p>
        </aside>
        <main id="conteudo" className="flex flex-col items-center justify-center px-4 py-10">
          <Link href="/" className="mb-8 no-underline lg:hidden">
            <Marca />
          </Link>
          <div className="cartao w-full max-w-md p-6 sm:p-8">{children}</div>
        </main>
      </div>
    </div>
  );
}
