'use client';

/**
 * Financeiro: recebido hoje, contas a receber (com "Receber"), pacotes e saldo, atalho para recibos.
 * Pix automático é placeholder (decisão D5): por enquanto o Pix é registrado à mão.
 */
import { Banknote, CreditCard, HandCoins, Package, QrCode, Receipt } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { useConsulta, useDados } from '@/components/app/dados';
import { useAviso } from '@/components/app/desfazer';
import { Titulo } from '@/components/app/estrutura';
import { Botao } from '@/components/ui/botao';
import { Cartao } from '@/components/ui/cartao';
import { Carregando, Erro, Vazio } from '@/components/ui/estados';
import { NumeroPainel } from '@/components/ui/numero-painel';
import { formatarDia, paraIsoLocal } from '@/lib/ajudante/datas';
import { nomeExibido, type Agendamento } from '@/lib/api/tipos';
import { NOME_FORMA, aReceber, totalPorForma, type Forma } from '@/lib/financeiro';
import { reais } from '@/lib/utils';
import { indexarPorId } from '@/lib/indexar';

const ICONE_FORMA: Record<Forma, typeof Banknote> = { dinheiro: Banknote, cartao: CreditCard, pix: QrCode };

export default function PaginaFinanceiro() {
  const { api, atualizar } = useDados();
  const avisar = useAviso();
  const hoje = paraIsoLocal(new Date());
  const [recebendo, setRecebendo] = useState<string | null>(null);
  const consulta = useConsulta(async (a) => {
    const [ags, recibos, pacientes, pacotes, tipos] = await Promise.all([
      a.listarAgendamentos({ ate: hoje }),
      a.listarRecibos(),
      a.listarPacientes(),
      a.listarPacotes(),
      a.listarTiposAtendimento(),
    ]);
    return { ags, recibos, pacientes: indexarPorId(pacientes), pacotes, tipos: indexarPorId(tipos) };
  }, [hoje]);

  if (consulta.estado === 'carregando') return <Carregando />;
  if (consulta.estado === 'erro') return <Erro mensagem={consulta.mensagem} tentarDeNovo={consulta.tentarDeNovo} />;
  const { ags, recibos, pacientes, pacotes, tipos } = consulta.dados;
  const deHoje = recibos.filter((r) => r.data === hoje);
  const totais = totalPorForma(deHoje);
  const pendentes = aReceber(ags, recibos);
  const nome = (id: string) => {
    const p = pacientes.get(id);
    return p ? nomeExibido(p) : 'Paciente';
  };

  async function receber(a: Agendamento, forma: Forma) {
    const r = await api.registrarPagamento(a.id, forma);
    setRecebendo(null);
    atualizar();
    avisar({
      texto: `Recebido ${reais(r.valor)} de ${nome(a.pacienteId)} (${NOME_FORMA[forma]}).`,
      desfazer: async () => {
        await api.removerRecibo(r.id);
        atualizar();
      },
    });
  }

  const recentes = [...recibos].sort((x, y) => y.data.localeCompare(x.data)).slice(0, 6);

  return (
    <>
      <Titulo descricao="O que entrou hoje e o que ainda falta receber.">Financeiro</Titulo>

      <section aria-labelledby="t-hoje" className="mb-8">
        <h2 id="t-hoje" className="mb-3 flex items-center gap-2 text-xl font-bold">
          <HandCoins aria-hidden className="size-6" />
          Recebido hoje
        </h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <NumeroPainel rotulo="Total" valor={<span data-testid="total-hoje">{reais(totais.total)}</span>} detalhe={`${deHoje.length} pagamento(s)`} />
          {(['dinheiro', 'cartao', 'pix'] as const).map((f) => {
            const Icone = ICONE_FORMA[f];
            return (
              <NumeroPainel
                key={f}
                rotulo={NOME_FORMA[f]}
                valor={reais(totais[f])}
                detalhe={
                  <span className="inline-flex items-center gap-1">
                    <Icone aria-hidden className="size-4" />
                    {deHoje.filter((r) => r.forma === f).length} pagamento(s)
                  </span>
                }
              />
            );
          })}
        </div>
        <Cartao className="mt-3 border-info">
          <p className="flex items-start gap-2">
            <QrCode aria-hidden className="mt-0.5 size-6 shrink-0 text-info" />
            Pix com QR Code e baixa automática: em breve. Por enquanto, quando o paciente pagar por Pix, registre aqui como “Pix”.
          </p>
        </Cartao>
      </section>

      <div className="mb-8 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section aria-labelledby="t-receber">
          <h2 id="t-receber" className="mb-3 flex items-center gap-2 text-xl font-bold">
            <Banknote aria-hidden className="size-6" />
            A receber ({pendentes.length})
          </h2>
          {pendentes.length === 0 ? (
            <Vazio titulo="Nada a receber" oQueFazer="Todos os atendimentos feitos já estão pagos." />
          ) : (
            <ul className="flex flex-col divide-y divide-borda/40 rounded-xl border border-borda/40 bg-superficie shadow-[var(--sombra-cartao)]">
              {pendentes.map((a) => (
                <li key={a.id} className="flex flex-col gap-3 p-3">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="flex min-w-40 flex-1 flex-col leading-tight">
                      <span className="text-lg font-bold">{nome(a.pacienteId)}</span>
                      <span className="text-[0.95rem] text-texto-suave">
                        {formatarDia(a.data, new Date())} · {tipos.get(a.tipoId)?.nome}
                      </span>
                    </span>
                    <span className="min-w-28 text-right text-lg font-bold tabular-nums">{reais(tipos.get(a.tipoId)?.valor ?? 0)}</span>
                    {recebendo !== a.id && (
                      <Botao tamanho="pequeno" onClick={() => setRecebendo(a.id)}>
                        <HandCoins aria-hidden />
                        Receber
                      </Botao>
                    )}
                  </div>
                  {recebendo === a.id && (
                    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={`Como ${nome(a.pacienteId)} pagou`}>
                      <span className="font-bold">Como pagou?</span>
                      {(['dinheiro', 'cartao', 'pix'] as const).map((f) => {
                        const Icone = ICONE_FORMA[f];
                        return (
                          <Botao key={f} variante="contorno" tamanho="pequeno" onClick={() => receber(a, f)}>
                            <Icone aria-hidden />
                            {NOME_FORMA[f]}
                          </Botao>
                        );
                      })}
                      <Botao variante="suave" tamanho="pequeno" onClick={() => setRecebendo(null)}>
                        Voltar
                      </Botao>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside aria-label="Recibos recentes">
          <Cartao
            titulo={
              <span className="flex items-center gap-2">
                <Receipt aria-hidden className="size-5" />
                Recibos recentes
              </span>
            }
          >
            {recentes.length === 0 ? (
              <p className="text-texto-suave">Nenhum recibo ainda.</p>
            ) : (
              <ul className="flex flex-col divide-y divide-borda/40">
                {recentes.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-3 py-2">
                    <span className="flex flex-col leading-tight">
                      <span className="font-bold">{nome(r.pacienteId)}</span>
                      <span className="text-[0.85rem] text-texto-suave">
                        {formatarDia(r.data, new Date())} · {NOME_FORMA[r.forma]}
                      </span>
                    </span>
                    <span className="font-bold tabular-nums">{reais(r.valor)}</span>
                  </li>
                ))}
              </ul>
            )}
            <Botao asChild variante="contorno" className="mt-3 w-full">
              <Link href="/financeiro/recibos">
                <Receipt aria-hidden />
                Ver todos os recibos
              </Link>
            </Botao>
          </Cartao>
        </aside>
      </div>

      <section aria-labelledby="t-pacotes" className="mb-8" id="pacotes">
        <h2 id="t-pacotes" className="mb-3 flex items-center gap-2 text-xl font-bold">
          <Package aria-hidden className="size-6" />
          Pacotes e saldo de sessões
        </h2>
        {pacotes.length === 0 ? (
          <Vazio titulo="Nenhum pacote" oQueFazer="Pacotes são criados ao marcar sessões recorrentes (Agenda › Marcar › Mais opções)." />
        ) : (
          <ul className="grid gap-2 md:grid-cols-2">
            {pacotes.map((k) => (
              <li key={k.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-borda/40 bg-superficie p-3">
                <span className="flex-1">
                  <Link href={`/pacientes/${k.pacienteId}`} className="font-bold">
                    {nome(k.pacienteId)}
                  </Link>{' '}
                  · {k.nome}
                </span>
                <span>
                  Saldo: <strong className="tabular-nums">{k.total - k.usadas}</strong> de {k.total}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
