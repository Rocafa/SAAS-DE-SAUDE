'use client';

/**
 * Estrutura da área logada: no computador, menu lateral fixo (240 px) com 6 itens, nome da clínica,
 * usuário e densidade, e barra superior com o Ajudante. No celular, barra inferior com 4 itens + "Mais".
 * Ícone sempre acompanhado de texto, nada escondido em hover.
 */
import { CalendarDays, HeartPulse, Home, Menu, Rows3, Stethoscope, Users, Wallet } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { SemInternet } from '@/components/ui/estados';
import type { Alvo } from '@/lib/ajudante/catalogo';
import { cn } from '@/lib/utils';
import { BarraSuperior } from './barra-superior';
import { useDados, useOnline } from './dados';
import { useDensidade } from './densidade';

interface ItemMenu {
  rotulo: string;
  rota: string;
  icone: typeof Home;
  alvo: Alvo;
  celular: boolean;
}

const MENU: ItemMenu[] = [
  { rotulo: 'Hoje', rota: '/inicio', icone: Home, alvo: 'menu-inicio', celular: true },
  { rotulo: 'Agenda', rota: '/agenda', icone: CalendarDays, alvo: 'menu-agenda', celular: true },
  { rotulo: 'Pacientes', rota: '/pacientes', icone: Users, alvo: 'menu-pacientes', celular: true },
  { rotulo: 'Atendimento', rota: '/atendimento', icone: Stethoscope, alvo: 'menu-atendimento', celular: true },
  { rotulo: 'Financeiro', rota: '/financeiro', icone: Wallet, alvo: 'menu-financeiro', celular: false },
  { rotulo: 'Mais', rota: '/mais', icone: Menu, alvo: 'menu-mais', celular: true },
];

function ativo(pathname: string, rota: string) {
  return pathname === rota || pathname.startsWith(`${rota}/`);
}

/**
 * Modo foco (atendimento): esconde o menu lateral e a barra inferior. A tela que quer foco liga com
 * `useModoFoco(true)`; ao sair da tela ele desliga sozinho.
 */
/** Espaço sob o conteúdo para a barra inferior do celular; no modo foco a barra some, e o espaço também. */
export function espacoInferior(foco: boolean): string {
  return foco ? 'flex min-h-dvh flex-col pb-8 md:pb-28' : 'flex min-h-dvh flex-col pb-52 md:pb-28';
}

const ContextoFoco = createContext<{ foco: boolean; setFoco: (v: boolean) => void }>({ foco: false, setFoco: () => {} });

export function useModoFoco(ligarAoAbrir: boolean) {
  const ctx = useContext(ContextoFoco);
  const { setFoco } = ctx;
  useEffect(() => {
    if (!ligarAoAbrir) return;
    setFoco(true);
    return () => setFoco(false);
  }, [ligarAoAbrir, setFoco]);
  return ctx;
}

export function Estrutura({ children }: { children: ReactNode }) {
  const [foco, setFoco] = useState(false);
  return (
    <ContextoFoco.Provider value={{ foco, setFoco }}>
      <EstruturaInterna foco={foco}>{children}</EstruturaInterna>
    </ContextoFoco.Provider>
  );
}

function EstruturaInterna({ children, foco }: { children: ReactNode; foco: boolean }) {
  const pathname = usePathname();
  const online = useOnline();
  const { usuario } = useDados();
  const [densidade, mudarDensidade] = useDensidade();

  return (
    // Grade de 2 colunas no computador: a coluna do menu acompanha a altura da página inteira e o menu fica
    // preso no topo (sticky) ao rolar.
    <div className={cn('min-h-dvh', !foco && 'md:grid md:grid-cols-[15rem_minmax(0,1fr)]')}>
      <a
        href='#conteudo'
        className='sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[80] focus:rounded-md focus:bg-fundo focus:p-3 focus:font-bold'
      >
        Pular para o conteúdo
      </a>

      <div className={cn('hidden border-r border-borda/40 bg-superficie', !foco && 'md:block')}>
      <nav aria-label='Menu principal' className='sticky top-0 z-30 flex h-dvh flex-col gap-1 overflow-y-auto p-3'>
        <div className='mb-3 flex items-center gap-3 px-2 pb-3 pt-2'>
          <span aria-hidden className='grid size-10 shrink-0 place-items-center rounded-xl bg-marca text-principal-texto'>
            <HeartPulse className='size-6' />
          </span>
          <p className='text-[1rem] font-bold leading-tight'>{usuario?.clinica ?? 'Clínica'}</p>
        </div>
        {MENU.map((m) => {
          const Icone = m.icone;
          const eh = ativo(pathname, m.rota);
          return (
            <Link
              key={m.rota}
              href={m.rota}
              data-assist-id={m.alvo}
              aria-current={eh ? 'page' : undefined}
              className={cn(
                'relative flex min-h-12 items-center gap-3 rounded-xl px-3 text-[1.05rem] no-underline',
                eh ? 'bg-marca-suave font-bold text-marca before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-full before:bg-marca' : 'text-texto hover:bg-superficie-2',
              )}
            >
              <Icone aria-hidden className='size-5' strokeWidth={eh ? 2.5 : 1.75} />
              {m.rotulo}
            </Link>
          );
        })}
        <div className='mt-auto border-t border-borda/40 px-2 pt-3'>
          <p className='text-[0.95rem] font-bold leading-tight'>{usuario?.nome ?? ' '}</p>
          <button
            type='button'
            aria-pressed={densidade === 'compacto'}
            onClick={() => mudarDensidade(densidade === 'compacto' ? 'confortavel' : 'compacto')}
            className='mt-2 flex min-h-12 w-full items-center gap-2 rounded-xl px-2 text-left text-[0.9rem] text-texto-suave hover:bg-superficie-2'
          >
            <Rows3 aria-hidden className='size-5' />
            {densidade === 'compacto' ? 'Tela compacta: ligada' : 'Tela compacta: desligada'}
          </button>
        </div>
      </nav>
      </div>

      <div className={espacoInferior(foco)}>
        {!online && <SemInternet />}
        <BarraSuperior />
        <main id='conteudo' tabIndex={-1} className={cn('mx-auto w-full flex-1 px-4 py-6 md:px-8', foco ? 'max-w-7xl' : 'max-w-6xl')}>
          {children}
        </main>
      </div>

      <nav
        aria-label='Menu principal'
        className={cn('fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-borda/40 bg-superficie md:hidden', foco && 'hidden')}
      >
        {MENU.filter((m) => m.celular).map((m) => {
          const Icone = m.icone;
          const eh = ativo(pathname, m.rota);
          return (
            <Link
              key={m.rota}
              href={m.rota}
              data-assist-id={m.alvo}
              aria-current={eh ? 'page' : undefined}
              className={cn(
                'flex min-h-16 flex-col items-center justify-center gap-0.5 border-t-[3px] text-[0.8rem] leading-tight no-underline',
                eh ? 'border-marca font-bold text-marca' : 'border-transparent text-texto-suave',
              )}
            >
              <Icone aria-hidden className='size-6' strokeWidth={eh ? 2.5 : 1.75} />
              {m.rotulo}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

/** Título da tela; `acao` (ex.: o botão principal) fica à direita no computador e embaixo no celular. */
export function Titulo({ children, descricao, acao }: { children: ReactNode; descricao?: ReactNode; acao?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[1.75rem] font-bold leading-tight md:text-[2rem]">{children}</h1>
        {descricao && <p className="mt-1 text-texto-suave">{descricao}</p>}
      </div>
      {acao && <div className="flex shrink-0 flex-wrap gap-3">{acao}</div>}
    </header>
  );
}
