'use client';

/**
 * Tempo desde que a tela abriu (só visual; não é gravado). `role="timer"` e o texto por extenso em
 * `sr-only` fazem o leitor de tela ler "Tempo de atendimento: 2 minutos e 5 segundos" quando focado.
 */
import { Timer } from 'lucide-react';
import { useEffect, useState } from 'react';

export function formatarDuracao(segundos: number): { curto: string; falado: string } {
  const m = Math.floor(segundos / 60);
  const s = segundos % 60;
  return {
    curto: `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`,
    falado: `${m} minutos e ${s} segundos`,
  };
}

export function Cronometro() {
  const [inicio] = useState(() => Date.now());
  const [agora, setAgora] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const { curto, falado } = formatarDuracao(Math.floor((agora - inicio) / 1000));
  return (
    <span role="timer" className="inline-flex items-center gap-2 rounded-full bg-superficie-2 px-3 py-1 font-bold tabular-nums">
      <Timer aria-hidden className="size-5 text-marca" />
      <span aria-hidden>{curto}</span>
      <span className="sr-only">Tempo de atendimento: {falado}</span>
    </span>
  );
}
