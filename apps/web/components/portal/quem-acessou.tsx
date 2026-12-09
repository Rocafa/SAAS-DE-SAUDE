/**
 * "Quem acessou seu prontuário": transparência para o paciente. Mostra quando, a FUNÇÃO e o motivo —
 * nunca o nome de quem acessou. Por enquanto, só na demonstração (dados fictícios).
 */
import { Eye } from 'lucide-react';
import { Cartao } from '@/components/ui/cartao';
import type { AcessoProntuario } from '@/lib/api/portal';

function quando(iso: string): string {
  const d = new Date(iso);
  return `${d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' })} às ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
}

export function QuemAcessou({ acessos }: { acessos: AcessoProntuario[] }) {
  return (
    <Cartao
      titulo={
        <span className="flex items-center gap-2">
          <Eye aria-hidden className="size-5 text-marca" />
          Quem acessou seu prontuário
        </span>
      }
      acao={<span className="rounded-full border border-marca px-2 text-[0.8rem] font-bold text-marca">Demonstração</span>}
    >
      <p className="mb-3 text-[0.95rem] text-texto-suave">Últimos 90 dias. Mostramos a função de quem abriu e o motivo; o nome fica protegido.</p>
      {acessos.length === 0 ? (
        <p className="font-bold">Ninguém acessou seu prontuário nos últimos 90 dias.</p>
      ) : (
        <ol className="flex flex-col divide-y divide-borda/40">
          {acessos.map((a, i) => (
            <li key={`${a.quando}-${i}`} className="flex flex-col py-2">
              <span className="font-bold">{a.funcao}</span>
              <span className="text-[0.95rem] text-texto-suave">
                {quando(a.quando)} · {a.motivo}
              </span>
            </li>
          ))}
        </ol>
      )}
    </Cartao>
  );
}
