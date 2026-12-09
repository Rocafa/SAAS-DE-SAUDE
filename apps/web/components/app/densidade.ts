'use client';

/**
 * Densidade da interface, por pessoa (guardada neste navegador): "confortável" (padrão) ou "compacto"
 * (recepção, muita coisa na tela). O compacto aperta o espaço dos cartões, NUNCA o alvo mínimo de 48 px.
 */
import { useCallback, useEffect, useState } from 'react';

export type Densidade = 'confortavel' | 'compacto';

const CHAVE = 'densidade';

export function lerDensidade(valor: string | null): Densidade {
  return valor === 'compacto' ? 'compacto' : 'confortavel';
}

export function useDensidade(): [Densidade, (d: Densidade) => void] {
  const [densidade, setDensidade] = useState<Densidade>('confortavel');

  useEffect(() => {
    const d = lerDensidade(window.localStorage.getItem(CHAVE));
    setDensidade(d);
    document.documentElement.dataset.densidade = d;
  }, []);

  const mudar = useCallback((d: Densidade) => {
    setDensidade(d);
    window.localStorage.setItem(CHAVE, d);
    document.documentElement.dataset.densidade = d;
  }, []);

  return [densidade, mudar];
}
