/**
 * "Seus dados são seus": a garantia de saída (docs/02-produto/garantias-ao-cliente.md, G1–G3) dita na
 * própria tela, com o atalho para a exportação total que já existe em Configurações › Privacidade.
 */
import { Download, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { Botao } from '@/components/ui/botao';
import { Cartao } from '@/components/ui/cartao';

export function SeusDados() {
  return (
    <Cartao
      titulo={
        <span className="flex items-center gap-2">
          <ShieldCheck aria-hidden className="size-5 text-marca" />
          Seus dados são seus
        </span>
      }
      className="border-marca"
    >
      <ul className="mb-4 flex list-disc flex-col gap-1 pl-5 text-[0.95rem]">
        <li>Exporte tudo quando quiser, sem custo: pacientes, agenda, prontuários e financeiro.</li>
        <li>Atrasou o pagamento? Você continua consultando e exportando o prontuário.</li>
        <li>Quer sair? Cancele pelo sistema, sem multa. Os dados ficam disponíveis por 90 dias, com aviso antes do fim.</li>
      </ul>
      <Botao asChild variante="contorno">
        <Link href="/configuracoes/privacidade">
          <Download aria-hidden />
          Levar todos os dados
        </Link>
      </Botao>
    </Cartao>
  );
}
