# Redesenho do front: especificação do protótipo

> **Status:** proposta, esperando a aprovação do @Rocafa. A liberação de cor precisa **também** do ok do @Lopesloro, que cuida do front e decidiu o cinza (ORDEM-001).
> **Data:** 09/12/2026. **Branch:** `front/redesenho-prototipo`. Nada vai para a `main` durante a Fase 0.

## 1. Objetivo

Hoje o front funciona e é acessível, mas parece "sistema de demonstração": só cinza, sem hierarquia visual e sem marca. Isso não ajuda a vender para uma clínica que já usa iClinic, Feegow ou Ninsaúde.

**Meta:** o front tem que parecer, **já na primeira tela**, tão confiável quanto esses sistemas, ou mais. E tem que mostrar 4 coisas que eles não mostram.

**Como medir o sucesso:**
1. O @Rocafa e o @Lopesloro aprovam o visual nas 6 telas do protótipo.
2. O protótipo mantém tudo o que já é bom: contraste AAA no texto, letra base de 18 px, alvos de 48 px e axe sem violação séria.
3. Os 4 diferenciais podem ser demonstrados a uma clínica em menos de 5 minutos.

## 2. Decisões já tomadas (09/12/2026)

| Decisão | Escolha | Observação |
|---|---|---|
| Cor | **Liberar cor** | Substitui a ORDEM-001 (só cinza). Precisa do ok do @Lopesloro antes da `main` |
| Entrega | **Protótipo primeiro** | Design system novo + 6 telas-chave numa branch. As 32 telas vêm depois da Fase 0 |
| Diferenciais | **Os 4** | Transparência LGPD, Hoje ao vivo, Ajudante ⌘K e Atendimento com IA (§5) |

## 3. Referências e o que tiramos de cada uma

**Fontes:**
- [Capterra: SimplePractice × Jane](https://www.capterra.com/compare/130710-178984/SimplePractice-vs-Jane-App), [Pabau: Jane × SimplePractice](https://pabau.com/blog/jane-app-vs-simple-practice/) e [Capterra: alternativas ao Cliniko](https://www.capterra.com/p/180878/Cliniko/alternatives/), consultadas em 08/12/2026;
- [Capterra ES: iClinic](https://www.capterra.es/software/191984/iclinic) e [Medicina S/A: Feegow](https://medicinasa.com.br/?p=167547), consultadas em 08/12/2026;
- pesquisa própria em `docs/01-mercado/`.

| Referência | O que é elogiado (FATO, nas avaliações) | O que levamos |
|---|---|---|
| Jane (Canadá) | Agenda limpa e interface do paciente | Agenda em colunas por profissional, cartões compactos, cor só para status |
| SimplePractice (EUA) | Aplicativo de celular nativo; o Jane não tem | Celular de primeira classe: as 6 telas desenhadas primeiro em 375 px |
| Cliniko (Austrália) | Simplicidade e preço previsível | Menos menus: no máximo 5 itens principais e o resto no Ajudante |
| iClinic (Brasil) | Agenda visual. Crítica: confirmação de consulta fraca | Status de confirmação sempre visível e confirmação pelo portal e pelo WhatsApp |
| Feegow (Brasil) | IA no prontuário, TISS, relatórios | Escriba de IA com revisão obrigatória e selo da CFM 2.454 |
| Linear / Raycast | Barra de comando pelo teclado | Ajudante como ⌘K / Ctrl+K |

**Queixas do mercado que atacamos de frente** (pesquisa em `docs/01-mercado/`): prontuário bloqueado ao cancelar, cobrança surpresa e suporte lento.

## 4. Direção visual

**Personalidade:** clínica, calma, confiável. Nada de "app de startup" colorido. A cor serve para orientar, não para enfeitar.

### 4.1 Paleta (tokens em `app/globals.css`)

| Token | Claro | Escuro | Uso |
|---|---|---|---|
| `--marca` | `#0B5D5B` (verde-petróleo) | `#5FD3C8` | Botão principal, item ativo do menu, links |
| `--marca-suave` | `#E3F2F0` | `#0F2E2C` | Fundo de seleção e destaque leve |
| `--fundo` | `#F7F8F8` | `#0E1111` | Fundo da página |
| `--superficie` | `#FFFFFF` | `#171B1B` | Cartões e painéis |
| `--texto` | `#101515` | `#F2F5F5` | Texto principal (≥ 7:1) |
| `--texto-suave` | `#3E4A4A` | `#B9C4C4` | Texto secundário (≥ 7:1) |
| `--ok` | `#1E6B32` | `#7FD88F` | Confirmado, pago, atendido |
| `--atencao` | `#8A5300` | `#F2B866` | Falta confirmar, atrasado |
| `--erro` | `#A3231B` | `#FF9C92` | Faltou, recusado, vencido |
| `--info` | `#1F4E8C` | `#93B8F0` | Em atendimento, aviso neutro |

**Regras:**
- **Cor nunca é o único sinal.** Todo status tem ícone e texto, como já é hoje. A cor entra por cima.
- Os valores acima são o ponto de partida. A trava de contraste (§6) decide: valor que não passa é ajustado.

### 4.2 Tipografia, espaço e forma
- **A fonte fica a Atkinson Hyperlegible** (baixa visão) e a letra base continua em 18 px. Muda a escala: títulos 28/22/18 em peso 700 e números grandes, nos painéis, em 32 px com algarismos tabulares.
- **Grade de 8 px.** Cartões com raio de 12 px, borda de 1 px e sombra muito leve no claro (nenhuma no escuro).
- **Ícones:** `lucide-react`, que já está instalado, em 20 px e traço 1,75.
- **Densidade:** dois níveis, "confortável" (padrão) e "compacto" (recepção), guardado por usuário no navegador.

### 4.3 Estrutura
- **Computador:**
  - menu lateral de 240 px com a marca da clínica no topo, 5 itens (Hoje, Agenda, Pacientes, Financeiro, Mais) e o profissional logado no rodapé;
  - barra superior com o Ajudante (⌘K), o aviso de demonstração e o relógio.
- **Celular:** barra inferior com os mesmos 5 itens e o Ajudante como botão flutuante, como hoje.

## 5. Os 4 diferenciais

Para cada um: o que o protótipo mostra, de onde vem o dado e o que falta para virar produto.

### 5.1 Transparência LGPD
- **No portal do paciente:** cartão "Quem acessou seu prontuário", com data, hora, **função** (ex.: "Fisioterapeuta") e motivo do acesso. Não mostra o nome do profissional até o Guardião decidir.
- **Na clínica:** item "Seus dados são seus" em Mais, com o botão **"Levar todos os dados"** (exportação total) e o texto da garantia de saída (`docs/02-produto/garantias-ao-cliente.md`).
- **Dado:**
  - a trilha encadeada e a consulta da trilha pela clínica já existem (#135);
  - a exportação existe sem rota HTTP (G2);
  - no protótipo, as duas telas usam o adaptador falso.
- **Falta para produção:**
  - rota do portal que lê a trilha do próprio paciente;
  - **parecer do Guardião LGPD**: mostrar função ou nome do profissional ao paciente, e o que fazer com acessos da psicologia;
  - a rota da G2.

### 5.2 Painel Hoje ao vivo
- **Topo:** 4 números do dia (consultas, chegaram, faltas e recebido), clicáveis.
- **Sala de espera em colunas:** "A caminho" → "Chegou" → "Em atendimento" → "Concluído", com tempo de espera e destaque em `--atencao` acima de 15 min.
- **Risco de falta** por consulta, com o motivo explicado em uma linha (ex.: "faltou 2 das últimas 5"). A regra é simples e transparente, **não é IA**.
- **Vaga cancelada:** o painel sugere quem da lista de espera chamar, com o botão "Oferecer vaga".
- **Dado:** a agenda, o check-in e o status já existem. A lista de espera está no **#211** (@Lopesloro). O risco de falta é calculado no front a partir do histórico do adaptador.
- **Falta para produção:** entrar o #211; uma rota de histórico de faltas por paciente; atualização ao vivo (por consulta periódica no começo).

### 5.3 Ajudante ⌘K
- O Ajudante atual vira uma **barra de comando** que abre com ⌘K ou Ctrl+K, ou com o botão da barra superior:
  - resultados agrupados (Pacientes, Ações, Telas);
  - sugestões do momento (ex.: "Marcar retorno para Ana", logo depois de atender a Ana);
  - histórico recente.
- **Continua 100% no navegador:** nada do que se digita sai da máquina (regra atual do Ajudante).
- **Dado:** o mesmo executor de hoje (`components/app/ajudante.tsx` e `executor.tsx`). É só uma nova casca.

### 5.4 Atendimento com IA
- **Modo foco:** o menu some e ficam só o paciente, a evolução e o cronômetro.
- **À esquerda,** resumo do paciente antes de começar: alertas, última evolução e plano.
- **No centro,** editor da evolução. O botão **"Rascunho com IA"** preenche um texto marcado como *rascunho*, que só vira evolução depois que o profissional revisa e assina.
  - Ao lado, o selo **"IA com revisão humana — Res. CFM 2.454/2026"** e o aviso de que o paciente pode recusar.
- **Linha do tempo clínica** do paciente, abaixo.
- **Dado:** a interface da IA e o adaptador falso já existem. O protótipo usa o falso.
- **Falta para produção:** a D3 (provedor de LLM no Brasil); o consentimento do paciente; o parecer do Guardião sobre o escriba.

## 6. As travas automáticas

As três travas do cinza viram **travas de contraste e de "cor nunca sozinha"**:

| Hoje | Passa a ser |
|---|---|
| `lib/design.test.ts`: texto ≥ 7:1 | Mantido, e estendido a cada token de status sobre `--superficie` e `--fundo`, no claro e no escuro (≥ 4,5:1 nos selos, ≥ 7:1 no texto) |
| `scripts/checar-cinza.mjs` no build: reprova cor com matiz | `scripts/checar-cores.mjs`: reprova cor **fora dos tokens** (qualquer hexadecimal que não esteja na paleta), para a paleta não se espalhar |
| Playwright: lê as cores calculadas e exige cinza | Playwright: exige que toda cor calculada esteja na paleta, mais o axe sem violação séria nas 6 telas, em 375 px e 1280 px |

A paleta padrão do Tailwind **continua apagada** (`--color-*: initial`): só existem as cores dos tokens.

## 7. Escopo do protótipo

**Entram (6 telas e a estrutura):**
1. Estrutura, menu, barra superior e Ajudante ⌘K;
2. **Hoje** (painel ao vivo);
3. **Agenda**: dia, por profissional e semana;
4. **Paciente**: ficha e linha do tempo;
5. **Atendimento** em modo foco, com a IA;
6. **Financeiro**: recebido, a receber e o recibo;
7. **Portal do paciente**: consultas, documentos e "Quem acessou".

Mais o "Seus dados são seus" em Mais.

**Não entram agora:**
- as outras 25 telas, que recebem só os tokens novos (cor e tipografia) automaticamente, sem redesenho de layout;
- rotas novas no backend;
- ligar a IA real;
- TISS;
- telemedicina.

**Tudo com o adaptador falso.** O modo `http` continua funcionando onde já funciona.

## 8. Como o código muda

- **`app/globals.css`:** tokens novos (§4.1). É o centro da mudança.
- **`components/ui/`** (`botao.tsx`, `estados.tsx`) e componentes novos pequenos, de propósito único:
  - `cartao.tsx`, `selo-status.tsx`, `numero-painel.tsx`, `barra-comando.tsx`;
  - `sala-espera.tsx`, `risco-falta.tsx`, `quem-acessou.tsx`, `rascunho-ia.tsx`.
- **`components/app/estrutura.tsx`:** menu, barras e densidade.
- **Telas:** `inicio`, `agenda`, `pacientes/[id]`, `atendimento/[id]`, `financeiro`, `portal` e `mais`.
- **`lib/`:** `risco-falta.ts` (função pura, testada), e os dados falsos novos em `lib/api/fake.ts`.
- **Travas:**
  - `scripts/checar-cinza.mjs` é substituído por `scripts/checar-cores.mjs`;
  - `lib/cores.mjs` ganha a checagem "está na paleta";
  - `lib/design.test.ts` e o E2E das cores são atualizados.
- **Corrige junto o modo de desenvolvimento quebrado** (§13.4 do log): ou o #217 entra antes, ou a branch traz a mesma correção. O que acontecer primeiro.

## 9. Testes

- **Vitest:**
  - `risco-falta` com casos de borda (paciente novo, só faltas, só presenças);
  - contraste de cada par de tokens;
  - `checar-cores` com uma cor injetada fora da paleta, que tem que reprovar;
  - `barra-comando` (abre com o atalho, navega pelo teclado, Esc fecha).
- **Playwright:** as 6 telas em 375 px e 1280 px, axe e paleta; fluxo "⌘K → marcar consulta"; fluxo "rascunho de IA não salva sem revisar".
- **Sem regressão:** os 425 testes atuais do web continuam passando, ajustados só onde a mudança visual for intencional.

## 10. Riscos e como tratamos

| Risco | Tratamento |
|---|---|
| Conflito com os PRs de front do @Lopesloro (#197, #198, #157, #211, #213, #217, #222) | Protótipo em branch própria, **sem PR para a `main`** durante a Fase 0. Depois que a fila esvaziar, rebase e aplicação nas 32 telas |
| O sócio não aprovar a cor | A paleta está toda nos tokens: voltar ao cinza é trocar `globals.css` e as travas, e o layout novo continua |
| Diferencial exposto antes de existir de verdade | Todo diferencial que depende de backend novo aparece com a marca "demonstração" no protótipo e com a lista do que falta na §5 |
| "Quem acessou" e IA tocam dado de saúde | **Passam pelo Guardião LGPD** antes de virar produto, com veto absoluto (AGENTS.md, item 3) |

## 11. Entrega

1. Esta especificação é aprovada pelo @Rocafa.
2. Plano de implementação (writing-plans) e execução na branch `front/redesenho-prototipo`.
3. Capturas das 6 telas em `docs/02-produto/telas/redesenho/` e demonstração no navegador.
4. O @Lopesloro aprova a cor e o visual. O Guardião dá o parecer sobre a §5.1 e a §5.4.
5. Depois da Fase 0, a aplicação nas 32 telas, num PR para a `main`.
