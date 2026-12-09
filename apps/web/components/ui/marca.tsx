/** Marca da plataforma: símbolo + nome. O símbolo é decorativo; o nome é o texto. */
import { HeartPulse } from 'lucide-react';
import { cn } from '@/lib/utils';

/** `invertida`: para fundo na cor da marca (o símbolo fica claro). */
export function Marca({
  className,
  tamanho = 'normal',
  invertida = false,
}: {
  className?: string;
  tamanho?: 'normal' | 'grande';
  invertida?: boolean;
}) {
  const grande = tamanho === 'grande';
  return (
    <span className={cn('inline-flex items-center gap-3 font-bold', className)}>
      <span aria-hidden className={cn('grid shrink-0 place-items-center rounded-xl', invertida ? 'bg-principal-texto text-marca' : 'bg-marca text-principal-texto', grande ? 'size-12' : 'size-10')}>
        <HeartPulse className={grande ? 'size-7' : 'size-6'} />
      </span>
      <span className={cn('whitespace-nowrap', grande ? 'text-[1.4rem]' : 'text-[1.1rem]')}>Plataforma Saúde</span>
    </span>
  );
}
