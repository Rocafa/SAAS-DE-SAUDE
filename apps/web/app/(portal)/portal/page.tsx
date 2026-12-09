'use client';

/**
 * Portal: próximas consultas. Os botões seguem `podeConfirmar`/`podeCancelar` do SERVIDOR (P5), nunca o
 * status calculado aqui. Confirmar tem "Desfazer" (desfaz só a confirmação); cancelar não tem, porque o
 * servidor não "descancela": para remarcar, fale com a clínica.
 */
import { CheckCircle2, MessageCircle, XCircle } from 'lucide-react';
import { useState } from 'react';
import { useAviso } from '@/components/app/desfazer';
import { useConsultaPortal, usePortal } from '@/components/portal/dados-portal';
import { Botao } from '@/components/ui/botao';
import { Carregando, Erro, Vazio } from '@/components/ui/estados';
import { SeloStatus } from '@/components/ui/selo-status';
import { formatarDia } from '@/lib/ajudante/datas';
import { mensagemParaTela, type ConsultaPortal } from '@/lib/api/portal';
import { cn } from '@/lib/utils';

export default function PortalConsultas() {
  const { api, atualizar, vinculo } = usePortal();
  const avisar = useAviso();
  const [cancelando, setCancelando] = useState<string | null>(null);
  const [erro, setErro] = useState('');
  const consulta = useConsultaPortal((a) => a.consultas());
  if (consulta.estado === 'carregando') return <Carregando />;
  if (consulta.estado === 'erro') return <Erro mensagem={consulta.mensagem} tentarDeNovo={consulta.tentarDeNovo} />;
  const ags = consulta.dados;
  const responsavel = vinculo.agindoComo === 'responsavel_legal';

  async function confirmar(c: ConsultaPortal) {
    try {
      await api.confirmarConsulta(c.id);
      setErro('');
      atualizar();
      avisar({
        texto: 'Presença confirmada. Até lá!',
        desfazer: async () => {
          try {
            await api.desfazerConfirmacao(c.id);
          } catch (e) {
            setErro(mensagemParaTela(e, 'Não deu para desfazer.'));
          }
          atualizar();
        },
      });
    } catch (e) {
      setErro(mensagemParaTela(e, 'Não deu certo. Tente de novo.'));
      atualizar();
    }
  }

  async function cancelar(c: ConsultaPortal) {
    try {
      await api.cancelarConsulta(c.id);
      setCancelando(null);
      setErro('');
      atualizar();
      avisar({ texto: 'Pronto, a clínica foi avisada. Para marcar outro dia, fale com a clínica.' });
    } catch (e) {
      setCancelando(null);
      setErro(mensagemParaTela(e, 'Não deu certo. Tente de novo.'));
      atualizar();
    }
  }

  return (
    <>
      <h1 className="mb-1 text-[1.75rem] font-bold">{responsavel ? 'Olá' : `Olá, ${vinculo.primeiroNome}`}</h1>
      <p className="mb-6 text-texto-suave">{responsavel ? `Próximas consultas de ${vinculo.primeiroNome}.` : 'Suas próximas consultas.'}</p>
      {erro && (
        <p role="alert" className="mb-4 font-bold">
          ⚠ {erro}
        </p>
      )}
      {ags.length === 0 ? (
        <Vazio titulo="Nenhuma consulta marcada" oQueFazer="Para marcar, fale com a clínica pelo WhatsApp ou pelo telefone." />
      ) : (
        <ul className="flex flex-col gap-3">
          {ags.map((c, i) => (
            <li
              key={c.id}
              className={cn(
                'flex flex-col gap-3 rounded-xl bg-superficie p-4 shadow-[var(--sombra-cartao)]',
                i === 0 ? 'border-2 border-marca' : 'border border-borda/40',
              )}
            >
              {i === 0 && <p className="text-[0.9rem] font-bold text-marca">Próxima consulta</p>}
              <div className="flex flex-wrap items-start justify-between gap-2">
                <p className={cn('font-bold leading-tight', i === 0 ? 'text-[1.75rem] first-letter:uppercase' : 'text-xl')}>
                  {formatarDia(c.data, new Date())} às {c.hora}
                </p>
                <SeloStatus status={c.status} />
              </div>
              <p className="text-texto-suave">{c.profissional}</p>
              {cancelando === c.id ? (
                <div role="alertdialog" aria-label="Confirmar" className="flex flex-col gap-2 rounded-xl border-2 border-erro p-3">
                  <p className="font-bold">Avisar a clínica que {responsavel ? `${vinculo.primeiroNome} não vai` : 'você não vai'}?</p>
                  <p>O horário fica livre para outra pessoa e não dá para desfazer por aqui. Para marcar outro dia, fale com a clínica.</p>
                  <div className="flex flex-wrap gap-2">
                    <Botao variante="perigo" onClick={() => cancelar(c)}>
                      Sim, não vou
                    </Botao>
                    <Botao variante="suave" onClick={() => setCancelando(null)}>
                      Voltar
                    </Botao>
                  </div>
                </div>
              ) : (
                (c.podeConfirmar || c.podeCancelar) && (
                  <div className="flex flex-col gap-2 sm:flex-row">
                    {c.podeConfirmar && (
                      <Botao tamanho="grande" onClick={() => confirmar(c)}>
                        <CheckCircle2 aria-hidden />
                        Confirmar presença
                      </Botao>
                    )}
                    {c.podeCancelar && (
                      <Botao variante="contorno" tamanho="grande" onClick={() => setCancelando(c.id)}>
                        <XCircle aria-hidden />
                        Não vou conseguir ir
                      </Botao>
                    )}
                  </div>
                )
              )}
              {c.status === 'cancelado' && <p className="text-texto-suave">Para remarcar, fale com a clínica.</p>}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-6 flex items-start gap-2 rounded-xl border border-info bg-superficie p-3">
        <MessageCircle aria-hidden className="mt-0.5 size-6 shrink-0 text-info" />
        Para marcar ou trocar o horário, fale com a clínica pelo WhatsApp ou pelo telefone.
      </p>
    </>
  );
}
