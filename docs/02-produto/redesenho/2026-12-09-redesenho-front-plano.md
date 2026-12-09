# Redesenho do front (protótipo): plano de implementação

> **Para agentes:** sub-skill obrigatória: superpowers:subagent-driven-development (recomendada) ou superpowers:executing-plans, tarefa por tarefa. Os passos usam caixas `- [ ]`.

**Objetivo:** trocar o design system em cinza por uma paleta de saúde com contraste conferido por teste, redesenhar 6 telas-chave e a estrutura, e mostrar os 4 diferenciais, tudo com o adaptador falso.

**Arquitetura:**
- A cor vive **só** nos tokens de `apps/web/app/globals.css`. As travas passam de "só cinza" para "só cores da paleta" e contraste mínimo.
- Componentes pequenos e de propósito único em `components/ui/` e `components/app/`.
- Regras de negócio novas (risco de falta, sala de espera) como funções puras em `lib/`, testadas no Vitest.
- Os diferenciais que precisam de dado novo entram como **métodos opcionais** do cliente da API, implementados só no adaptador falso.

**Stack:** Next 16, React 19, Tailwind 4 (tokens via `@theme inline`), `lucide-react`, Radix Dialog, Vitest (ambiente `node`, componentes testados com `renderToStaticMarkup`) e Playwright com `@axe-core/playwright`.

**Especificação:** [`2026-12-09-redesenho-front-spec.md`](2026-12-09-redesenho-front-spec.md).

## Restrições globais

- Fonte **Atkinson Hyperlegible**, letra base de **18 px** (`font-size: 112.5%`), alvos de pelo menos **48 px**.
- Texto (`--texto` e `--texto-suave`) com contraste **≥ 7:1** sobre `--fundo` e `--superficie`, no claro e no escuro. Selos de status com **≥ 4,5:1**. Bordas de campo com **≥ 3:1**.
- **A cor nunca é o único sinal:** todo status leva ícone e texto.
- A paleta padrão do Tailwind continua apagada (`--color-*: initial`). Nenhuma classe `bg-blue-500` e afins.
- Os valores iniciais dos tokens são os da §4.1 da especificação. Se algum valor não passar no teste de contraste, ajuste **o valor**, nunca o limite.
- **Sem backend novo.** Os métodos novos são opcionais, e só o adaptador falso (`lib/api/fake.ts` e `lib/api/portal-fake.ts`) os implementa. O que depende de dado novo aparece com o selo "Demonstração".
- O "Quem acessou" mostra a **função** do profissional, **nunca o nome** (pendente de parecer do Guardião).
- O rascunho de IA **não pode ser assinado** sem a marcação "Revisei o rascunho".
- O Ajudante continua 100% no navegador: nada do que se digita sai da máquina.
- **Não mexer** em `packages/shared` nem na API. A correção do modo de desenvolvimento é a do #217, que **não** é copiada aqui. Para ver as telas, use `pnpm --filter "@plataforma/web..." build` e depois `pnpm --filter @plataforma/web start`.
- Commits em Conventional Commits, em português, na branch `front/redesenho-prototipo`. Nenhum PR para a `main` durante a Fase 0.

## Foco da revisão

Entradas que a especificação implica e que nenhuma tarefa testaria sozinha. Cada uma ganhou um teste na tarefa dona:

1. **Modo escuro:** cada token de status tem par escuro e passa no contraste (tarefa 1).
2. **Cor com transparência** (`bg-marca/10` vira `color-mix` no CSS final e `rgba(...)` calculado): tem de passar nas travas se a cor-base estiver na paleta (tarefas 1 e 13).
3. **Paciente sem histórico** (primeira consulta) no risco de falta: "sem histórico", nunca divisão por zero (tarefa 4).
4. **Consulta atrasada que ainda não chegou** (hora já passou e o status continua `agendado`): fica em "A caminho", com a atenção ligada (tarefa 5).
5. **Densidade "compacto" no celular de 375 px:** nenhum alvo abaixo de 48 px (tarefa 3).

---

### Tarefa 1: tokens da paleta e travas de cor

**Arquivos:**
- Modificar: `apps/web/app/globals.css`, que recebe os tokens da §4.1: `--marca`, `--marca-suave`, `--fundo`, `--superficie`, `--texto`, `--texto-suave`, `--ok`, `--atencao`, `--erro` e `--info`, nos blocos claro e escuro. Mantém `--superficie-2`, `--borda`, `--borda-forte`, `--principal` (= `--marca`), `--principal-texto`, `--foco` e `--foco-halo`, e expõe cada um em `@theme inline` como `--color-<nome>`. Troca o comentário do topo.
- Modificar: `apps/web/lib/cores.mjs` e `apps/web/lib/cores.d.mts`.
- Criar: `apps/web/scripts/checar-cores.mjs`. Apagar: `apps/web/scripts/checar-cinza.mjs`.
- Modificar: `apps/web/package.json`, com o build passando a `next build && node scripts/checar-cores.mjs`.
- Teste: `apps/web/lib/design.test.ts`.

**Interfaces:**
- Produz:
  - `paletaDoCss(css: string): Set<string>`: todos os hexadecimais de 6 dígitos declarados como `--nome: #xxxxxx` em `:root` e no bloco escuro, em minúsculas, mais `#000000` e `#ffffff`;
  - `coresForaDaPaleta(css: string, paleta: Set<string>): string[]`: o mesmo varredor de `coresNaoCinza`, mas aprova a cor quando o RGB (sem o alfa) está na paleta ou é cinza puro. `color-mix(...)` e `var(...)` são ignorados, como hoje;
  - `contraste` continua igual.
- Os nomes `--color-marca`, `--color-ok` e os demais viram as classes `bg-marca`, `text-ok` e assim por diante, usadas nas tarefas seguintes.

- [ ] **Passo 1: escrever os testes que falham** em `design.test.ts`. Substitua o bloco "só preto, branco e cinza" por:
  ```ts
  it('detector: cor fora da paleta reprova, cor da paleta (com ou sem alfa) passa', () => {
    const p = paletaDoCss(css);
    expect(coresForaDaPaleta('a{color:#2563eb}', p)).toEqual(['#2563eb']);
    expect(coresForaDaPaleta(`a{color:${claro['marca']}}`, p)).toEqual([]);
    expect(coresForaDaPaleta('a{color:rgba(11, 93, 91, 0.1)}', p)).toEqual([]);   // --marca com alfa
    expect(coresForaDaPaleta('a{color:#767676}', p)).toEqual([]);                    // cinza continua valendo
  });
  it('globals.css só declara cores da própria paleta', () => { expect(coresForaDaPaleta(css, paletaDoCss(css))).toEqual([]); });
  it('nenhum arquivo do app usa hexadecimal fora da paleta', () => { /* loop de fontes(raiz) com coresForaDaPaleta */ });
  ```
  - Mantenha os testes "paleta do Tailwind apagada" e "classe de paleta proibida".
  - Nos pares de contraste ≥ 7, inclua `['texto','fundo']`, `['texto','superficie']`, `['texto-suave','fundo']`, `['texto-suave','superficie']` e `['principal-texto','marca']`.
  - Crie um bloco novo "selos ≥ 4,5" com os pares `['ok','superficie']`, `['atencao','superficie']`, `['erro','superficie']`, `['info','superficie']`, `['marca','superficie']` e `['marca','marca-suave']`, no claro e no escuro.
- [ ] **Passo 2:** rodar `pnpm --filter @plataforma/web exec vitest run lib/design.test.ts`. Esperado: FALHA (`paletaDoCss is not a function`).
- [ ] **Passo 3:** implementar `paletaDoCss` e `coresForaDaPaleta` em `cores.mjs` (com os tipos em `cores.d.mts`) e escrever os tokens em `globals.css`, junto com a escala de títulos: `h1` 1.75rem, `h2` 1.375rem, `h3` 1.125rem, todos em peso 700, e a sombra leve dos cartões (`--sombra-cartao`, que é `none` no escuro). Ajuste um valor só se o contraste reprovar.
- [ ] **Passo 4:** criar `checar-cores.mjs`, com a mesma leitura de `.next/static` do script antigo, chamando `coresForaDaPaleta(cssFinal, paletaDoCss(globals))`. Apague `checar-cinza.mjs` e atualize o `package.json`.
- [ ] **Passo 5:** rodar `pnpm --filter @plataforma/web exec vitest run lib/design.test.ts`. Esperado: PASSA.
- [ ] **Passo 6:** commitar com `feat(web): paleta de saúde nos tokens e travas de cor por paleta e contraste`.

### Tarefa 2: componentes base

**Arquivos:**
- Modificar: `apps/web/components/ui/botao.tsx`:
  - `principal` = `bg-marca text-principal-texto border-marca`;
  - `contorno` = `bg-superficie border-borda text-texto`, com hover em `border-marca`;
  - `perigo` = `bg-superficie text-erro border-2 border-erro`;
  - raio `rounded-xl` (12 px).
- Criar:
  - `apps/web/components/ui/cartao.tsx`: `Cartao({ titulo?, acao?, children, className? })`, um `<section>` com `bg-superficie`, borda de 1 px, `rounded-xl` e `p-5`;
  - `apps/web/components/ui/selo-status.tsx`;
  - `apps/web/components/ui/numero-painel.tsx`: `NumeroPainel({ rotulo, valor, detalhe?, href? })`, com o valor em 32 px e `tabular-nums`. Com `href`, vira `<Link>`.
- Criar: `apps/web/lib/status.ts`.
- Teste: `apps/web/lib/status.test.ts` e `apps/web/components/ui/selo-status.test.tsx`.

**Interfaces:**
- Produz:
  - `type Tom = 'ok' | 'atencao' | 'erro' | 'info' | 'neutro'`;
  - `aparenciaDoStatus(s: StatusAgendamento): { tom: Tom; rotulo: string; icone: LucideIcon }`;
  - `SeloStatus({ status }: { status: StatusAgendamento })`;
  - `Cartao` e `NumeroPainel`, como descritos acima.

- [ ] **Passo 1: teste** em `status.test.ts`, com a tabela exata:
  - `confirmado` → `ok` "Confirmado";
  - `atendido` → `ok` "Atendido";
  - `agendado` → `atencao` "Falta confirmar";
  - `chegou` → `info` "Chegou";
  - `em_atendimento` → `info` "Em atendimento";
  - `faltou` → `erro` "Faltou";
  - `cancelado` → `neutro` "Cancelado";
  - e todos os 7 têm `icone` definido.

  Em `selo-status.test.tsx`: `renderToStaticMarkup(<SeloStatus status="faltou" />)` contém "Faltou", contém `<svg` (o ícone) e contém a classe `text-erro`.
- [ ] **Passo 2:** rodar `pnpm --filter @plataforma/web exec vitest run lib/status.test.ts components/ui/selo-status.test.tsx`. Esperado: FALHA.
- [ ] **Passo 3:** implementar `lib/status.ts`, com os ícones `CircleCheck`, `CircleDashed`, `DoorOpen`, `Stethoscope`, `CircleX` e `Ban` do lucide, e depois os 3 componentes e o `botao.tsx`.
- [ ] **Passo 4:** rodar o mesmo comando. Esperado: PASSA. Depois rodar `pnpm --filter @plataforma/web test`: os 425 testes continuam passando.
- [ ] **Passo 5:** commitar com `feat(web): cartão, selo de status e número de painel`.

### Tarefa 3: estrutura (menu, barra superior e densidade)

**Arquivos:**
- Modificar: `apps/web/components/app/estrutura.tsx`.
- Criar: `apps/web/components/app/densidade.ts`, `apps/web/components/app/barra-superior.tsx`.
- Modificar: `apps/web/app/(app)/mais/page.tsx`, que passa a ter o link "Atendimento" com `data-assist-id="menu-atendimento"`.
- Teste: `apps/web/components/app/densidade.test.ts`.

**Interfaces:**
- Consome: as classes `bg-marca`, `bg-marca-suave` e `text-marca` (tarefa 1).
- Produz:
  - `type Densidade = 'confortavel' | 'compacto'`;
  - `lerDensidade(valor: string | null): Densidade`: qualquer coisa diferente de `'compacto'` vira `'confortavel'`;
  - `useDensidade(): [Densidade, (d: Densidade) => void]`, guardado em `localStorage['densidade']` e aplicado como `data-densidade` no `<html>`;
  - `BarraSuperior()`;
  - o evento de janela **`'ajudante:abrir'`**, disparado pelo botão da barra e ouvido pelo Ajudante na tarefa 7.

- [ ] **Passo 1: teste:** `lerDensidade(null)` → `'confortavel'`; `lerDensidade('compacto')` → `'compacto'`; `lerDensidade('xyz')` → `'confortavel'`.
- [ ] **Passo 2:** rodar `pnpm --filter @plataforma/web exec vitest run components/app/densidade.test.ts`. Esperado: FALHA.
- [ ] **Passo 3:** implementar `densidade.ts`. Em `globals.css`, `[data-densidade='compacto']` reduz o espaçamento vertical dos cartões (`--espaco-cartao: 0.75rem` contra `1.25rem`), mas **nunca** o `--alvo-minimo` (48 px).
- [ ] **Passo 4:** reescrever a `Estrutura`:
  - menu lateral `w-60` (240 px) com `MENU` = Hoje, Agenda, Pacientes, Financeiro e Mais;
  - item ativo com `bg-marca-suave text-marca font-bold` e uma barra de 3 px `bg-marca` à esquerda;
  - nome da clínica no topo e usuário mais o alternador de densidade no rodapé;
  - `BarraSuperior` fixa no topo do conteúdo, com o botão "Buscar ou fazer… Ctrl K" (que faz `window.dispatchEvent(new Event('ajudante:abrir'))`), o aviso de demonstração quando `modo === 'fake'` e a data e hora;
  - no celular, a barra inferior com os mesmos 5 itens.

  Os rótulos e os `data-assist-id` dos itens que ficam **não mudam**. O "Atendimento" sai do menu e vai para Mais, com o mesmo `data-assist-id`.
- [ ] **Passo 5:** rodar o teste, `pnpm --filter @plataforma/web typecheck` e `pnpm --filter @plataforma/web test`. Esperado: tudo PASSA.
- [ ] **Passo 6:** commitar com `feat(web): estrutura nova com barra superior e densidade`.

### Tarefa 4: risco de falta (função pura)

**Arquivos:** criar `apps/web/lib/risco-falta.ts`. Teste: `apps/web/lib/risco-falta.test.ts`.

**Interfaces:**
- Produz:
  - `type NivelRisco = 'baixo' | 'medio' | 'alto'`;
  - `riscoDeFalta(historico: StatusAgendamento[]): { nivel: NivelRisco; motivo: string }`;
  - `historico` vem em ordem cronológica e só conta `atendido` e `faltou`, das **5 últimas** consultas concluídas.

- [ ] **Passo 1: testes:**
  - `[]` → `{ nivel: 'baixo', motivo: 'Sem histórico de consultas' }`;
  - `['atendido','atendido']` → `baixo`, "Faltou 0 das últimas 2";
  - `['atendido','faltou','atendido']` → `medio`, "Faltou 1 das últimas 3";
  - `['faltou','faltou','atendido','atendido','atendido','atendido','atendido']` → `baixo` (as duas faltas estão fora das 5 últimas);
  - `['faltou','atendido','faltou','atendido','atendido']` → `alto`, "Faltou 2 das últimas 5";
  - `['cancelado','agendado']` → igual a `[]`.
- [ ] **Passo 2:** rodar `pnpm --filter @plataforma/web exec vitest run lib/risco-falta.test.ts`. Esperado: FALHA.
- [ ] **Passo 3:** implementar. Regra: 0 faltas → baixo, 1 falta → médio, 2 ou mais → alto.
- [ ] **Passo 4:** rodar o mesmo comando. Esperado: PASSA.
- [ ] **Passo 5:** commitar com `feat(web): risco de falta explicável (sem IA)`.

### Tarefa 5: Hoje ao vivo

**Arquivos:**
- Criar: `apps/web/lib/sala-espera.ts` (teste `apps/web/lib/sala-espera.test.ts`).
- Criar: `apps/web/components/app/sala-espera.tsx` e `apps/web/components/app/risco-falta.tsx`.
- Modificar: `apps/web/app/(app)/inicio/page.tsx`.

**Interfaces:**
- Consome: `riscoDeFalta` (tarefa 4), `SeloStatus`, `Cartao` e `NumeroPainel` (tarefa 2), e `api.listarAgendamentos`, `api.listarEspera` e `api.alterarStatus`.
- Produz:
  - `type ColunaSala = 'a_caminho' | 'chegou' | 'em_atendimento' | 'concluido'`;
  - `montarSala(ags: Agendamento[], agora: Date): Record<ColunaSala, ItemSala[]>`, com `ItemSala = { ag: Agendamento; esperaMin: number; atencao: boolean }`;
  - `sugerirDaEspera(espera: ItemEspera[]): ItemEspera | null`.

- [ ] **Passo 1: testes de `montarSala`** (agora = `2026-12-09T10:20`):
  - `agendado` e `confirmado` vão para `a_caminho`; `chegou` para `chegou`; `em_atendimento` para `em_atendimento`; `atendido` para `concluido`; `faltou` e `cancelado` ficam fora;
  - `chegou` às 10:00 → `esperaMin: 20`, `atencao: true` (mais de 15);
  - `chegou` às 10:10 → `atencao: false`;
  - **`agendado` às 10:00, com a hora já passada:** `a_caminho` com `atencao: true`;
  - a ordem dentro da coluna segue a hora.

  Testes de `sugerirDaEspera`: `[]` → `null`; com itens, devolve o mais antigo da lista.
- [ ] **Passo 2:** rodar `pnpm --filter @plataforma/web exec vitest run lib/sala-espera.test.ts`. Esperado: FALHA.
- [ ] **Passo 3:** implementar `sala-espera.ts`.
- [ ] **Passo 4:** montar a tela `inicio`:
  - **topo:** 4 `NumeroPainel` (Consultas hoje, Chegaram, Faltas e Recebido hoje), cada um com `href` para a tela certa;
  - **sala de espera:** 4 colunas no computador e abas no celular, com cada cartão mostrando a hora, o paciente, o profissional, o `SeloStatus`, a espera ("esperando há 20 min", em `text-atencao` quando `atencao`) e o botão da próxima ação que já existe ("Chegou", "Chamar", "Concluir", via `alterarStatus`);
  - **`RiscoFalta`** nos cartões "A caminho", com o nível e o motivo, calculados com o histórico do paciente nas consultas já carregadas do adaptador;
  - **se existir algum `cancelado` hoje e `sugerirDaEspera` devolver alguém:** cartão "Vaga livre às HH:MM", com "Oferecer vaga para <nome>" e o selo "Demonstração";
  - **atualização:** recarrega os agendamentos a cada 30 s com `setInterval`, limpo no `return` do efeito.
- [ ] **Passo 5:** rodar o teste, o typecheck e `pnpm --filter @plataforma/web test`. Esperado: PASSA.
- [ ] **Passo 6:** commitar com `feat(web): painel Hoje ao vivo com sala de espera, risco de falta e vaga da lista de espera`.

### Tarefa 6: Agenda

**Arquivos:** modificar `apps/web/components/app/agenda-visoes.tsx` e `apps/web/app/(app)/agenda/page.tsx`.

**Interfaces:** consome `SeloStatus`, `Cartao` e `aparenciaDoStatus` (tarefa 2).

- [ ] **Passo 1:** a vista "Por profissional" vira colunas lado a lado no computador, uma por profissional, com a linha do horário à esquerda. No celular, cada profissional fica numa aba.
- [ ] **Passo 2:** cada consulta vira um cartão compacto, com uma faixa de 4 px à esquerda na cor do tom (`border-l-ok` e afins), mais a hora, o paciente, o tipo e o `SeloStatus`. A cor sempre vem junto com o selo de texto.
- [ ] **Passo 3:** os botões "Dia, Semana, Por profissional, Lista de espera" viram um controle segmentado, com o selecionado em `bg-marca text-principal-texto`.
- [ ] **Passo 4:** rodar o typecheck, `pnpm --filter @plataforma/web test` e `pnpm --filter @plataforma/web test:e2e -- agenda-pacientes.spec.ts`. Esperado: PASSA. Se algum seletor de texto do E2E mudar de propósito, atualize o seletor, não o comportamento.
- [ ] **Passo 5:** commitar com `feat(web): agenda em colunas por profissional e status com cor e texto`.

### Tarefa 7: Ajudante como barra de comando

**Arquivos:** modificar `apps/web/components/app/ajudante.tsx`. Teste: `apps/web/e2e/ajudante.spec.ts`.

**Interfaces:**
- Consome: o evento `'ajudante:abrir'` (tarefa 3).
- O executor e a busca (`lib/ajudante/*`) **não mudam**.

- [ ] **Passo 1: teste E2E** em `ajudante.spec.ts`:
  - `test('abre pelo botão da barra superior e pelo Ctrl+K, e Esc fecha')`;
  - `test('resultados vêm agrupados em Pacientes, Ações e Telas')`: digitar "ana" mostra os cabeçalhos `role="group"` com esses nomes.
- [ ] **Passo 2:** rodar `pnpm --filter @plataforma/web build` e depois `pnpm --filter @plataforma/web test:e2e -- ajudante.spec.ts`. Esperado: FALHA nos dois testes novos.
- [ ] **Passo 3:** implementar:
  - `useEffect` que ouve `'ajudante:abrir'` e chama `setAberto(true)`;
  - diálogo no topo da tela (estilo barra de comando, `max-w-2xl`);
  - resultados agrupados pelo tipo que a busca já devolve;
  - com o campo vazio, "Sugestões" (os itens de `api.pendenciasDoDia(hoje)`, que já existe, como "Remarcar quem faltou") e "Recentes" (as últimas 5 ações, guardadas em `sessionStorage`);
  - rodapé fixo "Tudo o que você digita fica neste aparelho".
- [ ] **Passo 4:** rodar o mesmo comando. Esperado: PASSA, incluindo os testes antigos do arquivo.
- [ ] **Passo 5:** commitar com `feat(web): Ajudante como barra de comando, com grupos e recentes`.

### Tarefa 8: Paciente (ficha e linha do tempo)

**Arquivos:** modificar `apps/web/app/(app)/pacientes/[id]/page.tsx`.

**Interfaces:** consome `Cartao`, `SeloStatus` e `riscoDeFalta`, e `api.linhaDoTempo`, que já existe.

- [ ] **Passo 1:**
  - **cabeçalho:** nome em 28 px, idade, telefone, o selo de risco de falta e as ações "Marcar consulta" e "Abrir prontuário";
  - **duas colunas no computador:** à esquerda, os cartões Dados, Responsáveis e Pacotes; à direita, a linha do tempo vertical, com um ponto colorido pelo tom e o texto do evento.
- [ ] **Passo 2:** rodar o typecheck, `pnpm --filter @plataforma/web test` e `pnpm --filter @plataforma/web test:e2e -- agenda-pacientes.spec.ts`. Esperado: PASSA.
- [ ] **Passo 3:** commitar com `feat(web): ficha do paciente em duas colunas com linha do tempo`.

### Tarefa 9: Atendimento em modo foco, com rascunho de IA

**Arquivos:**
- Modificar: `apps/web/lib/api/cliente.ts`, que recebe o método opcional; `apps/web/lib/api/tipos.ts`, que recebe o tipo; `apps/web/lib/api/fake.ts`.
- Criar: `apps/web/components/app/rascunho-ia.tsx`.
- Modificar: `apps/web/app/(app)/atendimento/[id]/page.tsx`.
- Teste: `apps/web/components/app/rascunho-ia.test.tsx` e um caso em `apps/web/e2e/atendimento-documentos.spec.ts`.

**Interfaces:**
- Produz:
  - `interface RascunhoIA { texto: string; origem: 'demonstracao' }`;
  - `ApiClinica.rascunhoIA?(agendamentoId: string): Promise<RascunhoIA>`, que o fake devolve com um texto fixo e fictício, montado a partir do tipo de atendimento;
  - `RascunhoIA({ rascunho, revisado, onRevisado })`;
  - `podeAssinar(campos: Record<string, string>, usouIA: boolean, revisado: boolean): boolean`, exportada do mesmo arquivo.

- [ ] **Passo 1: testes:**
  - `podeAssinar({ evolucao: 'x' }, true, false)` → `false`;
  - `podeAssinar({ evolucao: 'x' }, true, true)` → `true`;
  - `podeAssinar({ evolucao: 'x' }, false, false)` → `true`;
  - `podeAssinar({ evolucao: '' }, false, false)` → `false`;
  - `renderToStaticMarkup(<RascunhoIA … revisado={false} />)` contém "Rascunho da IA — revise antes de assinar", "Res. CFM 2.454/2026" e "o paciente pode recusar".
- [ ] **Passo 2:** rodar `pnpm --filter @plataforma/web exec vitest run components/app/rascunho-ia.test.tsx`. Esperado: FALHA.
- [ ] **Passo 3:** implementar o tipo, o método opcional, o fake e o componente.
- [ ] **Passo 4:** tela `atendimento/[id]` em modo foco:
  - a `Estrutura` recebe `foco` e esconde o menu e a barra inferior;
  - **à esquerda:** o resumo do paciente (alertas, última evolução e plano);
  - **no centro:** o editor que já existe, mais o botão "Rascunho com IA" (só se `api.rascunhoIA` existir), que preenche os campos e mostra `RascunhoIA`;
  - **embaixo:** "Assinar", desabilitado quando `!podeAssinar(...)`;
  - **no topo:** um cronômetro desde que a tela abriu e o botão "Sair do modo foco".
- [ ] **Passo 5: teste E2E** `test('rascunho de IA não assina sem marcar "Revisei o rascunho"')`. Rodar o build e `pnpm --filter @plataforma/web test:e2e -- atendimento-documentos.spec.ts`. Esperado: PASSA.
- [ ] **Passo 6:** commitar com `feat(web): atendimento em modo foco com rascunho de IA e revisão obrigatória`.

### Tarefa 10: Financeiro

**Arquivos:** modificar `apps/web/app/(app)/financeiro/page.tsx`.

**Interfaces:** consome `NumeroPainel`, `Cartao` e `SeloStatus`.

- [ ] **Passo 1:**
  - **topo:** `NumeroPainel` com o total de hoje e um por forma (Dinheiro, Cartão e Pix);
  - **embaixo:** "A receber" em lista com o valor alinhado à direita em `tabular-nums`, a data e o botão "Receber";
  - **à direita, no computador:** "Recibos recentes".
  - O aviso do Pix continua, como `Cartao` com o tom `info`.
- [ ] **Passo 2:** rodar o typecheck, `pnpm --filter @plataforma/web test` e `pnpm --filter @plataforma/web test:e2e -- financeiro-guias.spec.ts`. Esperado: PASSA.
- [ ] **Passo 3:** commitar com `feat(web): financeiro com painel por forma de pagamento`.

### Tarefa 11: Portal e "Quem acessou seu prontuário"

**Arquivos:**
- Modificar: `apps/web/lib/api/portal.ts`, que recebe o método opcional e o tipo; `apps/web/lib/api/portal-fake.ts`.
- Criar: `apps/web/components/portal/quem-acessou.tsx`.
- Modificar: `apps/web/app/(portal)/portal/page.tsx` (visual) e `apps/web/app/(portal)/portal/direitos/page.tsx`, que recebe o cartão.
- Teste: `apps/web/components/portal/quem-acessou.test.tsx`.

**Interfaces:**
- Produz:
  - `interface AcessoProntuario { quando: string /* ISO */; funcao: string; motivo: string }`, **sem campo de nome**;
  - `ClientePortal.acessosAoProntuario?(): Promise<AcessoProntuario[]>`, que o fake devolve com 4 itens fictícios ("Fisioterapeuta", "Recepção", e assim por diante);
  - `QuemAcessou({ acessos }: { acessos: AcessoProntuario[] })`.

- [ ] **Passo 1: testes:**
  - o markup contém a função e a data em `pt-BR`;
  - contém o selo "Demonstração";
  - com `acessos=[]`, mostra "Ninguém acessou seu prontuário nos últimos 90 dias";
  - **o tipo não tem `nome`:** `// @ts-expect-error` em `const x: AcessoProntuario = { quando: '', funcao: '', motivo: '', nome: 'x' }`.
- [ ] **Passo 2:** rodar `pnpm --filter @plataforma/web exec vitest run components/portal/quem-acessou.test.tsx`. Esperado: FALHA.
- [ ] **Passo 3:** implementar o tipo, o fake e o componente, e colocar o cartão em `direitos` (só quando `cliente.acessosAoProntuario` existe).
- [ ] **Passo 4:** dar o visual novo ao `portal/page.tsx`: o cartão da próxima consulta com data grande, `SeloStatus` e os botões "Confirmar presença" e "Não vou conseguir ir"; as abas com o selecionado em `bg-marca`.
- [ ] **Passo 5:** rodar o teste, o typecheck, `pnpm --filter @plataforma/web test` e o build seguido de `test:e2e -- portal-pwa.spec.ts`. Esperado: PASSA.
- [ ] **Passo 6:** commitar com `feat(web): portal com visual novo e "Quem acessou seu prontuário" (demonstração)`.

### Tarefa 12: "Seus dados são seus" em Mais

**Arquivos:** criar `apps/web/components/app/seus-dados.tsx` e modificar `apps/web/app/(app)/mais/page.tsx`. Teste: `apps/web/components/app/seus-dados.test.tsx`.

**Interfaces:** produz `SeusDados()`, um `Cartao` com o texto da garantia de saída e o botão "Levar todos os dados", que é um `Link` para `/configuracoes/privacidade` (onde o pedido de exportação já existe).

- [ ] **Passo 1: teste:** o markup contém "Seus dados são seus", "Levar todos os dados" e `href="/configuracoes/privacidade"`.
- [ ] **Passo 2:** rodar `pnpm --filter @plataforma/web exec vitest run components/app/seus-dados.test.tsx`. Esperado: FALHA.
- [ ] **Passo 3:** implementar. O texto é o resumo de `docs/02-produto/garantias-ao-cliente.md`: exportação total a qualquer momento, prontuário nunca bloqueado ao cancelar e prazo de saída. Colocar o cartão no topo de Mais.
- [ ] **Passo 4:** rodar o mesmo comando. Esperado: PASSA.
- [ ] **Passo 5:** commitar com `feat(web): "Seus dados são seus" em Mais, com o atalho da exportação total`.

### Tarefa 13: E2E de cores e capturas

**Arquivos:**
- Modificar: `apps/web/e2e/telas.spec.ts`: `coresRenderizadas` passa a usar `coresForaDaPaleta(\`x{c:${c}}\`, paleta)`, com a paleta lida de `app/globals.css`. Os títulos "só cinza" viram "só cores da paleta".
- Criar: capturas em `docs/02-produto/telas/redesenho/`.

- [ ] **Passo 1: teste:** `test('modo compacto em 375 px: nenhum alvo clicável abaixo de 48 px')`, com `data-densidade="compacto"`, que confere o `getBoundingClientRect` de cada `a, button, [role=button]` visível.
- [ ] **Passo 2:** rodar o build e `pnpm --filter @plataforma/web test:e2e`. Esperado: PASSA em tudo, nas 6 telas em 375 px e 1280 px, com o axe sem violação séria, no claro e no escuro.
- [ ] **Passo 3:** gerar as capturas (claro, 1280 px e 375 px) de Hoje, Agenda, Paciente, Atendimento, Financeiro, Portal e Ajudante aberto, com o `e2e/captura.ts` que já existe, apontando para `docs/02-produto/telas/redesenho/`.
- [ ] **Passo 4: verificação final:**
  - `pnpm --filter @plataforma/web lint`, `typecheck`, `test` e `build` (com o `checar-cores`);
  - E2E completo;
  - as quantidades de teste vão para o log (`docs/relatorios/2026-12-02-estruturacao-continuacao.md`).
- [ ] **Passo 5:** commitar com `test(web): E2E de cores pela paleta, densidade compacta e capturas do redesenho`.
