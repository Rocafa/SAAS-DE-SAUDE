'use client';

/**
 * Barra superior da área logada: abre o Ajudante (mesmo efeito do Ctrl+K, pelo evento `ajudante:abrir`),
 * mostra a faixa de demonstração e a data e hora.
 */
import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDados } from './dados';

export const EVENTO_ABRIR_AJUDANTE = 'ajudante:abrir';

function useAgora(): Date | null {
  const [agora, setAgora] = useState<Date | null>(null);
  useEffect(() => {
    setAgora(new Date());
    const t = setInterval(() => setAgora(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);
  return agora;
}

export function BarraSuperior() {
  const { modo } = useDados();
  const agora = useAgora();
  return (
    <div className="sticky top-0 z-20 border-b border-borda/40 bg-fundo/95 backdrop-blur">
      {modo === 'fake' && (
        <p className="bg-marca-suave px-4 py-1.5 text-center text-[0.9rem] font-bold text-marca">
          Demonstração com pacientes fictícios. Nenhum dado é real nem é gravado de verdade.
        </p>
      )}
      <div className="mx-auto flex w-full max-w-6xl items-center gap-3 px-4 py-2.5 md:px-8">
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event(EVENTO_ABRIR_AJUDANTE))}
          className="flex min-h-12 flex-1 items-center gap-3 rounded-xl border border-borda/60 bg-superficie px-4 text-left text-texto-suave hover:border-marca md:max-w-md"
        >
          <Search aria-hidden className="size-5 shrink-0" />
          <span className="flex-1">Buscar ou fazer…</span>
          <kbd className="hidden rounded-md border border-borda/60 px-1.5 text-[0.8rem] font-bold sm:inline">Ctrl K</kbd>
        </button>
        {agora && (
          <p className="ml-auto hidden text-right text-[0.9rem] leading-tight text-texto-suave md:block">
            <span className="block font-bold text-texto first-letter:uppercase">
              {agora.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </span>
            {agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
          </p>
        )}
      </div>
    </div>
  );
}
