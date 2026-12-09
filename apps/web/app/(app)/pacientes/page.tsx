'use client';

/** Lista de pacientes: busca, cadastro e inativos (escondidos por padrão). */
import { ChevronRight, Search, UserPlus } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { AvisoTruncado } from '@/components/app/aviso-truncado';
import { useConsulta, useDados } from '@/components/app/dados';
import { Titulo } from '@/components/app/estrutura';
import { useAtrasado } from '@/components/app/use-atrasado';
import { Botao } from '@/components/ui/botao';
import { Avatar } from '@/components/ui/avatar';
import { Carregando, Erro, Vazio } from '@/components/ui/estados';
import { idade } from '@/lib/agenda';
import { acharPacientes } from '@/lib/ajudante/busca';
import { nomeExibido } from '@/lib/api/tipos';
import { ATRASO_BUSCA_MS, TERMO_MINIMO } from '@/lib/selecao-paciente';

export default function PaginaPacientes() {
  const { api } = useDados();
  const [busca, setBusca] = useState('');
  const [verInativos, setVerInativos] = useState(false);
  const [hoje] = useState(() => new Date());
  // Modo http: a busca vai ao servidor, que a registra na auditoria (sem o termo). Fake: local.
  const termo = useAtrasado(busca.trim(), ATRASO_BUSCA_MS);
  const noServidor = Boolean(api.buscarPacientes) && termo.length >= TERMO_MINIMO;
  const consulta = useConsulta(
    (a) => (noServidor && a.buscarPacientes ? a.buscarPacientes(termo) : a.listarPacientes()),
    [noServidor ? termo : ''],
  );
  const lista = useMemo(() => {
    if (consulta.estado !== 'pronto') return [];
    const todos = consulta.dados.filter((p) => verInativos || p.ativo);
    if (noServidor) return todos;
    return busca.trim() ? acharPacientes(busca, todos).map((x) => x.paciente) : [...todos].sort((a, b) => nomeExibido(a).localeCompare(nomeExibido(b)));
  }, [consulta, busca, verInativos, noServidor]);

  return (
    <>
      <Titulo
        descricao="Procure pelo nome, nome social, telefone ou final do CPF."
        acao={
          <Botao asChild>
            <Link href="/pacientes/novo">
              <UserPlus aria-hidden />
              Cadastrar paciente
            </Link>
          </Botao>
        }
      >
        Pacientes
      </Titulo>
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-6">
      <div className="relative w-full max-w-xl">
        <label htmlFor="busca-pacientes" className="sr-only">
          Procurar paciente
        </label>
        <Search aria-hidden className="pointer-events-none absolute left-4 top-1/2 size-6 -translate-y-1/2 text-texto-suave" />
        <input
          id="busca-pacientes"
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Procurar paciente"
          autoComplete="off"
          className="min-h-14 w-full campo pl-12 pr-4 text-lg"
        />
      </div>
      <label className="flex min-h-12 shrink-0 items-center gap-3">
        <input type="checkbox" checked={verInativos} onChange={(e) => setVerInativos(e.target.checked)} className="size-6 accent-[var(--marca)]" />
        Mostrar também os inativos
      </label>
      </div>
      {consulta.estado === 'carregando' && <Carregando />}
      {consulta.estado === 'erro' && <Erro mensagem={consulta.mensagem} tentarDeNovo={consulta.tentarDeNovo} />}
      {consulta.estado === 'pronto' && <AvisoTruncado truncado={consulta.dados.truncado} />}
      {consulta.estado === 'pronto' &&
        (lista.length === 0 ? (
          <Vazio
            titulo={busca ? `Ninguém encontrado com “${busca}”` : 'Nenhum paciente cadastrado ainda'}
            oQueFazer={busca ? 'Confira a escrita ou procure pelo telefone.' : 'Cadastre o primeiro paciente ou traga os dados do sistema antigo.'}
          />
        ) : (
          <>
          <p className="mb-3 text-[0.95rem] text-texto-suave" aria-live="polite">
            {lista.length === 1 ? '1 paciente' : `${lista.length} pacientes`}
          </p>
          <ul className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
            {lista.map((p) => (
              <li key={p.id}>
                <Link
                  href={`/pacientes/${p.id}`}
                  className="group flex min-h-16 items-center gap-3 cartao-link p-3"
                >
                  <Avatar nome={nomeExibido(p)} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-lg font-bold">{nomeExibido(p)}</span>
                    <span className="text-[0.95rem] text-texto-suave">
                      {idade(p.nascimento, hoje)} anos · <span className="whitespace-nowrap">{p.telefone}</span>
                    </span>
                  </span>
                  {!p.ativo && <span className="rounded-full bg-superficie-2 px-2.5 text-[0.9rem] font-bold">Inativo</span>}
                  <ChevronRight aria-hidden className="size-5 shrink-0 text-texto-suave transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
          </>
        ))}
    </>
  );
}
