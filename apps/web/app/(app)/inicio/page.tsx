'use client';

import { CalendarPlus, ListChecks, Phone, Sparkles, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useConsulta, useDados } from '@/components/app/dados';
import { useAcao, useAviso } from '@/components/app/desfazer';
import { Titulo } from '@/components/app/estrutura';
import { SalaDeEspera } from '@/components/app/sala-espera';
import { Botao } from '@/components/ui/botao';
import { Cartao } from '@/components/ui/cartao';
import { Carregando, Erro, Vazio } from '@/components/ui/estados';
import { NumeroPainel } from '@/components/ui/numero-painel';
import { SeloStatus } from '@/components/ui/selo-status';
import { paraIsoLocal } from '@/lib/ajudante/datas';
import type { Agendamento, ItemEspera, Paciente, Profissional, Recibo, StatusAgendamento } from '@/lib/api/tipos';
import { nomeExibido } from '@/lib/api/tipos';
import { indexarPorId } from '@/lib/indexar';
import { montarSala, sugerirDaEspera } from '@/lib/sala-espera';
import { reais } from '@/lib/utils';

/**
 * Histórico usado no risco de falta: as consultas dos últimos 120 dias. SÓ na demonstração (parecer
 * LGPD R1): com a API real o navegador não recebe o histórico da clínica inteira; o risco virá
 * calculado pelo servidor, só para os pacientes do dia.
 */
const DIAS_HISTORICO = 120;
/** A tela Hoje se atualiza sozinha (sala de espera "ao vivo"). */
const ATUALIZAR_MS = 30_000;

interface DadosHoje {
  hoje: Agendamento[];
  historico: Agendamento[];
  pacientes: Map<string, Paciente>;
  profissionais: Map<string, Profissional>;
  pendencias: { id: string; texto: string; rota: string }[];
  recibos: Recibo[];
  espera: ItemEspera[];
}

function useAgora(): Date {
  const [agora, setAgora] = useState(() => new Date());
  useEffect(() => {
    // Aba escondida não atualiza (nada de buscar dados que ninguém está vendo).
    const t = setInterval(() => {
      if (!document.hidden) setAgora(new Date());
    }, ATUALIZAR_MS);
    return () => clearInterval(t);
  }, []);
  return agora;
}

export default function PaginaInicio() {
  const { api, atualizar, modo } = useDados();
  const demonstracao = modo === 'fake';
  const avisar = useAviso();
  const acao = useAcao();
  const agora = useAgora();
  const dia = paraIsoLocal(agora);
  const desde = demonstracao ? paraIsoLocal(new Date(agora.getTime() - DIAS_HISTORICO * 86_400_000)) : dia;

  const consulta = useConsulta<DadosHoje>(async (a) => {
    const [historico, pacientes, profissionais, pendencias, recibos, espera] = await Promise.all([
      a.listarAgendamentos({ de: desde, ate: dia }),
      a.listarPacientes(),
      a.listarProfissionais(),
      a.pendenciasDoDia(dia),
      a.listarRecibos(),
      a.listarEspera(),
    ]);
    return {
      hoje: historico.filter((x) => x.data === dia),
      historico,
      pacientes: indexarPorId(pacientes),
      profissionais: indexarPorId(profissionais),
      pendencias,
      recibos: recibos.filter((r) => r.data === dia),
      espera,
    };
    // `agora` muda a cada 30 s: só esta consulta busca de novo, em silêncio (não o app inteiro, como `atualizar()`).
  }, [dia, desde], agora.getTime());

  function mudarStatus(a: Agendamento, status: StatusAgendamento, texto: string) {
    return acao(async () => {
      const anterior = await api.alterarStatus(a.id, status);
      atualizar();
      avisar({
        texto,
        desfazer: async () => {
          await api.alterarStatus(a.id, anterior);
          atualizar();
        },
      });
    });
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <Titulo descricao={agora.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}>Hoje</Titulo>
        <Botao asChild tamanho="grande" className="w-full sm:w-auto">
          <Link href="/agenda/marcar" data-assist-id="inicio-marcar">
            <CalendarPlus aria-hidden />
            Marcar consulta
          </Link>
        </Botao>
      </div>

      {consulta.estado === 'carregando' && <Carregando texto="Carregando o dia…" />}
      {consulta.estado === 'erro' && <Erro mensagem={consulta.mensagem} tentarDeNovo={consulta.tentarDeNovo} />}
      {consulta.estado === 'pronto' && (
        <ConteudoHoje
          dados={consulta.dados}
          agora={agora}
          demonstracao={demonstracao}
          mudar={mudarStatus}
          oferecer={(nome) => avisar({ texto: `Vaga oferecida para ${nome} (demonstração: nada foi enviado).` })}
        />
      )}
    </>
  );
}

function ConteudoHoje({
  dados,
  agora,
  demonstracao,
  mudar,
  oferecer,
}: {
  dados: DadosHoje;
  agora: Date;
  demonstracao: boolean;
  mudar: (a: Agendamento, status: StatusAgendamento, texto: string) => void;
  oferecer: (nome: string) => void;
}) {
  const { hoje, historico, pacientes, profissionais, pendencias, recibos, espera } = dados;
  const nomeDoPaciente = (id: string) => {
    const p = pacientes.get(id);
    return p ? nomeExibido(p) : 'Paciente';
  };
  const nome = (a: Agendamento) => nomeDoPaciente(a.pacienteId);
  const profissional = (a: Agendamento) => profissionais.get(a.profissionalId)?.nome ?? '';

  if (hoje.length === 0) {
    return <Vazio titulo="Nenhuma consulta marcada para hoje" oQueFazer="Aperte “Marcar consulta” para colocar o primeiro paciente do dia." />;
  }

  const sala = montarSala(hoje, agora);
  const porPaciente = new Map<string, StatusAgendamento[]>();
  for (const a of [...historico].sort((x, y) => `${x.data} ${x.hora}`.localeCompare(`${y.data} ${y.hora}`))) {
    porPaciente.set(a.pacienteId, [...(porPaciente.get(a.pacienteId) ?? []), a.status]);
  }
  const faltaConfirmar = hoje.filter((a) => a.status === 'agendado');
  const faltas = hoje.filter((a) => a.status === 'faltou');
  const cancelada = hoje.find((a) => a.status === 'cancelado');
  // "Oferecer vaga" ainda não envia nada: só aparece na demonstração (parecer LGPD; envio real exige
  // consentimento de canal registrado).
  const sugestao = demonstracao && cancelada ? sugerirDaEspera(espera) : null;
  const recebido = recibos.reduce((s, r) => s + r.valor, 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <NumeroPainel rotulo="Consultas hoje" valor={hoje.filter((a) => a.status !== 'cancelado').length} href="/agenda" />
        <NumeroPainel rotulo="Chegaram" valor={sala.chegou.length + sala.em_atendimento.length + sala.concluido.length} href="#quem-chegou" />
        <NumeroPainel rotulo="Faltas" valor={faltas.length} href="#faltas" />
        <NumeroPainel rotulo="Recebido hoje" valor={reais(recebido)} href="/financeiro" />
      </div>

      {cancelada && sugestao && (
        <Cartao
          titulo={
            <span className="flex items-center gap-2">
              <Sparkles aria-hidden className="size-5 text-marca" />
              Vaga livre às {cancelada.hora}
            </span>
          }
          acao={<span className="rounded-full border border-marca px-2 text-[0.8rem] font-bold text-marca">Demonstração</span>}
          className="border-marca"
        >
          <p className="mb-3 text-texto-suave">
            A consulta das {cancelada.hora} foi cancelada. Quem espera há mais tempo na lista de espera: {nomeDoPaciente(sugestao.pacienteId)} (prefere {sugestao.preferencia}).
          </p>
          <Botao onClick={() => oferecer(nomeDoPaciente(sugestao.pacienteId))}>Oferecer vaga para {nomeDoPaciente(sugestao.pacienteId)}</Botao>
        </Cartao>
      )}

      <SalaDeEspera
        sala={sala}
        nome={nome}
        profissional={profissional}
        historico={demonstracao ? (id) => porPaciente.get(id) ?? [] : undefined}
        acoes={{ mudar }}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <section data-assist-id="inicio-falta-confirmar" id="falta-confirmar">
          <Cartao
            titulo={
              <span className="flex items-center gap-2">
                <Phone aria-hidden className="size-5" />
                Falta confirmar ({faltaConfirmar.length})
              </span>
            }
          >
            {faltaConfirmar.length === 0 ? (
              <p className="text-texto-suave">Todos confirmaram.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {faltaConfirmar.map((a) => (
                  <li key={a.id} className="flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <span className="font-bold tabular-nums">{a.hora}</span> {nome(a)}
                    </span>
                    <Botao variante="suave" tamanho="pequeno" onClick={() => mudar(a, 'confirmado', `Presença de ${nome(a)} confirmada.`)}>
                      Confirmou
                    </Botao>
                  </li>
                ))}
              </ul>
            )}
          </Cartao>
        </section>

        <section data-assist-id="inicio-faltas" id="faltas">
          <Cartao
            titulo={
              <span className="flex items-center gap-2">
                <XCircle aria-hidden className="size-5" />
                Faltaram hoje ({faltas.length})
              </span>
            }
          >
            {faltas.length === 0 ? (
              <p className="text-texto-suave">Nenhuma falta hoje.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {faltas.map((a) => (
                  <li key={a.id} className="flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <span className="font-bold tabular-nums">{a.hora}</span> {nome(a)}
                    </span>
                    <SeloStatus status={a.status} />
                  </li>
                ))}
              </ul>
            )}
          </Cartao>
        </section>

        <Cartao
          titulo={
            <span className="flex items-center gap-2">
              <ListChecks aria-hidden className="size-5" />
              Pendências do dia
            </span>
          }
        >
          {pendencias.length === 0 ? (
            <p className="text-texto-suave">Tudo em dia.</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {pendencias.map((p) => (
                <li key={p.id}>
                  <Link href={p.rota} className="flex min-h-12 items-center rounded-xl border border-borda/40 px-3 font-bold hover:border-marca">
                    {p.texto}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Cartao>
      </div>
    </div>
  );
}
