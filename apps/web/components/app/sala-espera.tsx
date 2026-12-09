'use client';

/**
 * Sala de espera ao vivo (tela Hoje): 4 colunas, cada cartão com hora, paciente, profissional, status,
 * espera e a próxima ação. Os `data-assist-id` são os mesmos que o Ajudante já usava na tela Hoje.
 */
import { CheckCircle2, DoorOpen, Play, UserCheck } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Botao } from '@/components/ui/botao';
import { SeloStatus } from '@/components/ui/selo-status';
import type { Agendamento, StatusAgendamento } from '@/lib/api/tipos';
import type { ColunaSala, ItemSala } from '@/lib/sala-espera';
import { cn } from '@/lib/utils';
import { RiscoFalta } from './risco-falta';

const COLUNAS: { id: ColunaSala; titulo: string; vazio: string; assist?: string }[] = [
  { id: 'a_caminho', titulo: 'A caminho', vazio: 'Ninguém mais para hoje.' },
  { id: 'chegou', titulo: 'Chegou', vazio: 'Sala de espera vazia.', assist: 'inicio-chegaram' },
  { id: 'em_atendimento', titulo: 'Em atendimento', vazio: 'Ninguém em atendimento agora.' },
  { id: 'concluido', titulo: 'Concluído', vazio: 'Nenhum atendimento concluído ainda.' },
];

export interface AcoesSala {
  mudar: (a: Agendamento, status: StatusAgendamento, texto: string) => void;
}

export function SalaDeEspera({
  sala,
  nome,
  profissional,
  historico,
  acoes,
}: {
  sala: Record<ColunaSala, ItemSala[]>;
  nome: (a: Agendamento) => string;
  profissional: (a: Agendamento) => string;
  /** Sem histórico (API real, por enquanto), o selo de risco de falta não aparece. */
  historico?: (pacienteId: string) => StatusAgendamento[];
  acoes: AcoesSala;
}) {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {COLUNAS.map((c) => (
        <section
          key={c.id}
          aria-labelledby={`t-sala-${c.id}`}
          data-assist-id={c.assist}
          id={c.id === 'chegou' ? 'quem-chegou' : undefined}
          className="flex flex-col gap-2 rounded-xl bg-superficie-2 p-3"
        >
          <h2 id={`t-sala-${c.id}`} className="flex items-center justify-between px-1 text-[1rem] font-bold">
            {c.titulo}
            <span className="rounded-full bg-superficie px-2 text-[0.85rem] tabular-nums">{sala[c.id].length}</span>
          </h2>
          {sala[c.id].length === 0 ? (
            <p className="px-1 py-2 text-[0.9rem] text-texto-suave">{c.vazio}</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {sala[c.id].map((i) => (
                <Cartao key={i.ag.id} item={i} coluna={c.id} nome={nome(i.ag)} profissional={profissional(i.ag)}>
                  {c.id === 'a_caminho' && historico && <RiscoFalta historico={historico(i.ag.pacienteId)} />}
                  <ProximaAcao item={i} coluna={c.id} nome={nome(i.ag)} acoes={acoes} />
                </Cartao>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}

function Cartao({ item, coluna, nome, profissional, children }: { item: ItemSala; coluna: ColunaSala; nome: string; profissional: string; children: ReactNode }) {
  const { ag, esperaMin, atencao } = item;
  const espera =
    coluna === 'chegou' ? `Esperando há ${esperaMin} min` : coluna === 'a_caminho' && esperaMin > 0 ? `Atrasado ${esperaMin} min` : null;
  return (
    <li className={cn('flex flex-col gap-2 rounded-xl border bg-superficie p-3 shadow-[var(--sombra-cartao)]', atencao ? 'border-atencao' : 'border-borda/40')}>
      <div className="flex items-start justify-between gap-2">
        <span className="text-[1.05rem] font-bold tabular-nums">{ag.hora}</span>
        <SeloStatus status={ag.status} />
      </div>
      <div className="flex flex-col leading-tight">
        <Link href={`/pacientes/${ag.pacienteId}`} className="inline-flex min-h-12 items-center font-bold">
          {nome}
        </Link>
        <span className="text-[0.9rem] text-texto-suave">
          {profissional}
          {ag.encaixe ? ' · encaixe' : ''}
        </span>
      </div>
      {espera && <span className={cn('text-[0.85rem] font-bold', atencao ? 'text-atencao' : 'text-texto-suave')}>{espera}</span>}
      {children}
    </li>
  );
}

function ProximaAcao({ item, coluna, nome, acoes }: { item: ItemSala; coluna: ColunaSala; nome: string; acoes: AcoesSala }) {
  const a = item.ag;
  if (coluna === 'a_caminho') {
    return (
      <div className="flex flex-wrap gap-2">
        <Botao variante="contorno" tamanho="pequeno" data-assist-id="chegada" data-assist-chave={a.id} onClick={() => acoes.mudar(a, 'chegou', `${nome} chegou.`)}>
          <UserCheck aria-hidden />
          Chegou
        </Botao>
        {a.status === 'agendado' && (
          <Botao variante="suave" tamanho="pequeno" onClick={() => acoes.mudar(a, 'confirmado', `Presença de ${nome} confirmada.`)}>
            <CheckCircle2 aria-hidden />
            Confirmou
          </Botao>
        )}
      </div>
    );
  }
  if (coluna === 'chegou') {
    return (
      <Botao variante="principal" tamanho="pequeno" onClick={() => acoes.mudar(a, 'em_atendimento', `${nome} foi chamado.`)}>
        <Play aria-hidden />
        Chamar
      </Botao>
    );
  }
  if (coluna === 'em_atendimento') {
    return (
      <Botao variante="contorno" tamanho="pequeno" onClick={() => acoes.mudar(a, 'atendido', `Atendimento de ${nome} concluído.`)}>
        <DoorOpen aria-hidden />
        Concluir
      </Botao>
    );
  }
  return null;
}
