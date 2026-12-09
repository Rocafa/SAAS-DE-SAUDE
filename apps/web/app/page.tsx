/**
 * Página pública. Só descreve o que o produto já faz (ou mostra em demonstração): sem números de
 * mercado, depoimentos ou selos inventados (regra 6 do AGENTS.md).
 */
import {
  ArrowRight,
  CalendarCheck2,
  ClipboardList,
  Download,
  Eye,
  HeartPulse,
  Keyboard,
  LogIn,
  ShieldCheck,
  Sparkles,
  Timer,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import Link from 'next/link';
import { Botao } from '@/components/ui/botao';
import { Marca } from '@/components/ui/marca';

const RECURSOS: { icone: LucideIcon; titulo: string; texto: string }[] = [
  { icone: CalendarCheck2, titulo: 'Agenda', texto: 'Dia, semana e por profissional, com encaixe e lista de espera.' },
  { icone: ClipboardList, titulo: 'Prontuário', texto: 'Modelos por especialidade, assinatura e adendo — nada some depois de assinado.' },
  { icone: Wallet, titulo: 'Financeiro', texto: 'Recebido do dia por forma de pagamento, recibos e o que falta receber.' },
  { icone: HeartPulse, titulo: 'Portal do paciente', texto: 'Consultas, documentos e os direitos da LGPD na mão do paciente.' },
];

const DIFERENCIAIS: { icone: LucideIcon; titulo: string; texto: string }[] = [
  {
    icone: Timer,
    titulo: 'Hoje ao vivo',
    texto: 'Sala de espera em colunas — a caminho, chegou, em atendimento — com quem espera há mais tempo em destaque.',
  },
  {
    icone: Eye,
    titulo: '“Quem acessou seu prontuário”',
    texto: 'O paciente vê quando e por qual função o prontuário foi aberto. Transparência que vira confiança.',
  },
  {
    icone: Sparkles,
    titulo: 'IA com revisão humana',
    texto: 'Rascunho da evolução que só pode ser assinado depois de “Revisei o rascunho”. Em demonstração.',
  },
  {
    icone: Download,
    titulo: 'Seus dados são seus',
    texto: 'Exportação completa a qualquer hora e cancelamento na própria tela, sem ligação.',
  },
  {
    icone: Keyboard,
    titulo: 'Ajudante (Ctrl K)',
    texto: 'Busque um paciente ou peça uma ação digitando. A busca acontece no aparelho.',
  },
  {
    icone: ShieldCheck,
    titulo: 'Feito para ler fácil',
    texto: 'Letra de 18 px, fonte para baixa visão, contraste alto e tudo usável pelo teclado.',
  },
];

/** Miniatura decorativa da tela Hoje (pacientes fictícios). O texto real está na página ao redor. */
function MiniaturaHoje() {
  const colunas = [
    { titulo: 'A caminho', itens: [['10:00', 'Carlos R.'], ['10:30', 'Helena M.']] },
    { titulo: 'Chegou', itens: [['09:00', 'Ana S.']] },
    { titulo: 'Em atendimento', itens: [['08:30', 'Bruno D.']] },
  ];
  return (
    <div aria-hidden className="cartao w-full max-w-xl overflow-hidden p-0 shadow-lg">
      <div className="flex items-center gap-2 border-b border-borda/40 bg-superficie-2 px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-borda/60" />
        <span className="size-2.5 rounded-full bg-borda/60" />
        <span className="size-2.5 rounded-full bg-borda/60" />
        <span className="ml-3 text-[0.8rem] font-bold text-texto-suave">Hoje · sala de espera</span>
      </div>
      <div className="grid grid-cols-2 gap-3 p-4 sm:grid-cols-4">
        {[
          ['Consultas', '10'],
          ['Chegaram', '4'],
          ['Faltas', '1'],
          ['Recebido', 'R$ 150'],
        ].map(([r, v]) => (
          <div key={r} className="rounded-lg bg-superficie-2 px-3 py-2">
            <p className="text-[0.75rem] text-texto-suave">{r}</p>
            <p className="text-[1.15rem] font-bold tabular-nums">{v}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3 px-4 pb-4">
        {colunas.map((c) => (
          <div key={c.titulo} className="rounded-lg bg-superficie-2 p-2">
            <p className="mb-2 text-[0.75rem] font-bold">{c.titulo}</p>
            {c.itens.map(([h, n]) => (
              <div key={n} className="mb-2 rounded-md border-l-4 border-marca bg-superficie px-2 py-1.5 last:mb-0">
                <p className="text-[0.7rem] tabular-nums text-texto-suave">{h}</p>
                <p className="text-[0.8rem] font-bold">{n}</p>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-borda/40 bg-superficie">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-8">
          <Marca />
          <Botao asChild variante="contorno" tamanho="pequeno">
            <Link href="/entrar">
              <LogIn aria-hidden />
              Entrar
            </Link>
          </Botao>
        </div>
      </header>

      <main id="conteudo" className="flex-1">
        <section className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-14 md:grid-cols-[1.05fr_1fr] md:px-8 md:py-20">
          <div className="flex flex-col gap-6">
            <p className="w-fit rounded-full bg-marca-suave px-3 py-1 text-[0.9rem] font-bold text-marca">
              Para clínicas e consultórios de saúde
            </p>
            <h1 className="text-[2.1rem] font-bold leading-[1.15] md:text-[2.75rem]">
              Plataforma Saúde: a clínica inteira em uma tela, com o paciente no centro.
            </h1>
            <p className="text-[1.15rem] text-texto-suave">
              Agenda, prontuário, financeiro e portal do paciente — com LGPD desde o desenho e feito para ser fácil de ler
              e de usar, na recepção e no consultório.
            </p>
            <div className="flex flex-wrap gap-3">
              <Botao asChild tamanho="grande">
                <Link href="/inicio">
                  Abrir a demonstração
                  <ArrowRight aria-hidden />
                </Link>
              </Botao>
              <Botao asChild tamanho="grande" variante="contorno">
                <Link href="/portal">Ver o portal do paciente</Link>
              </Botao>
            </div>
            <p className="text-[0.95rem] text-texto-suave">Ambiente de demonstração, com pacientes fictícios. Nada do que você fizer é gravado.</p>
          </div>
          <div className="flex justify-center md:justify-end">
            <MiniaturaHoje />
          </div>
        </section>

        <section aria-labelledby="t-recursos" className="border-y border-borda/40 bg-superficie">
          <div className="mx-auto w-full max-w-6xl px-4 py-14 md:px-8">
            <h2 id="t-recursos" className="mb-2 text-[1.6rem]">
              O essencial, bem feito
            </h2>
            <p className="mb-8 max-w-2xl text-texto-suave">Tudo o que a clínica usa todo dia, no mesmo lugar e com a mesma cara.</p>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {RECURSOS.map(({ icone: Icone, titulo, texto }) => (
                <li key={titulo} className="flex flex-col gap-3">
                  <span aria-hidden className="grid size-12 place-items-center rounded-xl bg-marca-suave text-marca">
                    <Icone className="size-6" />
                  </span>
                  <h3>{titulo}</h3>
                  <p className="text-texto-suave">{texto}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="t-diferenciais" className="mx-auto w-full max-w-6xl px-4 py-14 md:px-8">
          <h2 id="t-diferenciais" className="mb-2 text-[1.6rem]">
            O que você não encontra em outro lugar
          </h2>
          <p className="mb-8 max-w-2xl text-texto-suave">Pensado a partir da rotina real da recepção, do profissional e do paciente.</p>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {DIFERENCIAIS.map(({ icone: Icone, titulo, texto }) => (
              <li key={titulo} className="cartao flex flex-col gap-3 p-5">
                <span aria-hidden className="grid size-11 place-items-center rounded-xl bg-marca text-principal-texto">
                  <Icone className="size-6" />
                </span>
                <h3>{titulo}</h3>
                <p className="text-texto-suave">{texto}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 pb-16 md:px-8">
          <div className="flex flex-col items-start gap-5 rounded-2xl bg-marca p-8 text-principal-texto md:flex-row dark:bg-marca-suave dark:text-texto md:items-center md:justify-between md:p-10">
            <div>
              <h2 className="text-[1.6rem]">Veja funcionando agora</h2>
              <p className="mt-1">Sem cadastro: abra a demonstração e use como se fosse a sua clínica.</p>
            </div>
            <Link
              href="/inicio"
              className="inline-flex min-h-14 items-center gap-2 rounded-xl bg-superficie px-6 text-lg font-bold text-texto no-underline"
            >
              Abrir a demonstração
              <ArrowRight aria-hidden className="size-6" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-borda/40 bg-superficie">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-2 px-4 py-6 text-[0.95rem] text-texto-suave md:flex-row md:justify-between md:px-8">
          <p>Plataforma Saúde — gestão para clínicas e consultórios.</p>
          <p>LGPD desde o desenho: dado de saúde só com quem cuida do paciente.</p>
        </div>
      </footer>
    </div>
  );
}
