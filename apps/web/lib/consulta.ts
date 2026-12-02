/**
 * Consulta com estados de tela, NEUTRA: não conhece o contrato da clínica nem o do portal.
 *
 * Os dois lados usavam cópias quase idênticas (`useConsulta` em `components/app/dados.tsx` e
 * `useConsultaPortal` em `components/portal/dados-portal.tsx`), e as cópias já tinham divergido (#99).
 * A cópia era proposital por causa da R-47a (o portal não importa nada do lado da clínica). Este módulo
 * resolve as duas coisas: fica em `lib/`, recebe a API por parâmetro e não importa nenhum contrato, então
 * cada lado continua sem enxergar o outro.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

export type EstadoConsulta<T> =
  | { estado: 'carregando' }
  | { estado: 'erro'; mensagem: string; tentarDeNovo: () => void }
  | { estado: 'pronto'; dados: T };

/**
 * O que fica na tela enquanto a nova resposta não chega. Recarga da MESMA pergunta (atualização em
 * segundo plano) mantém o dado que já está lá, para a tela não piscar. Pergunta DIFERENTE (a pessoa
 * trocou o filtro, o intervalo, o termo de busca) volta a "carregando": senão a tela mostra a
 * resposta da pergunta antiga com a cara de resposta da nova. Erro e "Tentar de novo" também voltam a
 * "carregando", para a tela dizer que a tentativa começou.
 */
export function aoRecarregar<T>(atual: EstadoConsulta<T>, mesmaPergunta: boolean): EstadoConsulta<T> {
  return atual.estado === 'pronto' && mesmaPergunta ? atual : { estado: 'carregando' };
}

/** O que identifica uma pergunta: os filtros (deps) e QUEM pergunta (a instância da API). */
export interface ChavePergunta {
  pergunta: string;
  api: unknown;
}

/**
 * "Mesma pergunta" exige os mesmos filtros E a mesma API. Trocar de sessão, de clínica ou de papel troca a
 * instância da API: a resposta anterior é de outra pessoa ou de outra clínica e não pode ficar na tela
 * enquanto a nova não chega (R9 do parecer do #103, issue #148). Só `versao` (atualizar em segundo plano)
 * continua sendo a mesma pergunta.
 */
export function ehMesmaPergunta(anterior: ChavePergunta, atual: ChavePergunta): boolean {
  return anterior.pergunta === atual.pergunta && anterior.api === atual.api;
}

export interface OpcoesConsulta<A, T> {
  /** A API do lado que pergunta (clínica ou portal). Trocar a instância conta como pergunta nova. */
  api: A;
  /** Muda a cada `atualizar()`: recarrega sem voltar a "carregando". */
  versao: number;
  carregar: (api: A) => Promise<T>;
  /** Filtros da pergunta. Mudar qualquer um volta a "carregando". */
  deps?: unknown[];
  /** Texto do erro para a tela, com a regra de mensagens de cada lado. */
  mensagemDoErro: (e: unknown) => string;
}

/** Carrega dados com os estados de tela (carregando, erro com "Tentar de novo", pronto). */
export function useConsultaGenerica<A, T>({ api, versao, carregar, deps = [], mensagemDoErro }: OpcoesConsulta<A, T>): EstadoConsulta<T> {
  const [tentativa, setTentativa] = useState(0);
  const [estado, setEstado] = useState<EstadoConsulta<T>>({ estado: 'carregando' });
  const pergunta = JSON.stringify(deps);
  const chaveAnterior = useRef<ChavePergunta>({ pergunta, api });
  const funcoes = useRef({ carregar, mensagemDoErro });
  // Atualiza o ref DEPOIS do render (escrever em ref durante o render é impuro e quebra em render
  // concorrente). Sem deps: roda a cada commit, antes do efeito abaixo, que lê sempre as funções mais novas.
  useLayoutEffect(() => {
    funcoes.current = { carregar, mensagemDoErro };
  });
  useEffect(() => {
    let vivo = true;
    const chave: ChavePergunta = { pergunta, api };
    const mesmaPergunta = ehMesmaPergunta(chaveAnterior.current, chave);
    chaveAnterior.current = chave;
    setEstado((e) => aoRecarregar(e, mesmaPergunta));
    funcoes.current
      .carregar(api)
      .then((dados) => vivo && setEstado({ estado: 'pronto', dados }))
      .catch((e: unknown) =>
        vivo &&
        setEstado({
          estado: 'erro',
          mensagem: funcoes.current.mensagemDoErro(e),
          tentarDeNovo: () => setTentativa((t) => t + 1),
        }),
      );
    return () => {
      vivo = false;
    };
    // As funções vêm do ref e mudam a cada render, por isso ficam fora das deps: recarrega quando a
    // pergunta, a API ou os dados mudam, ou ao tentar de novo.
  }, [api, versao, tentativa, pergunta]);
  return estado;
}

/** Está com internet? Atualiza com os eventos `online`/`offline` do navegador. */
export function useOnline(): boolean {
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const atualizar = () => setOnline(navigator.onLine);
    atualizar();
    window.addEventListener('online', atualizar);
    window.addEventListener('offline', atualizar);
    return () => {
      window.removeEventListener('online', atualizar);
      window.removeEventListener('offline', atualizar);
    };
  }, []);
  return online;
}
