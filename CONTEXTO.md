# Contexto do projeto — leia primeiro

> 🧹 **Estado mais recente (07/12/2026): [estruturação para continuação](docs/relatorios/2026-12-02-estruturacao-continuacao.md).**
> - A `main` está verde e vai até a migração 0065, com o Better Auth PR 1 e PR 2 já dentro. Login real, provisionamento e o resto da agenda estão em PR.
> - O projeto está na **Fase 0, esvaziar a fila**: 72 PRs abertos e nenhum PR novo de feature até chegar a ≤ 10.
> - A pilha do login (23 PRs) foi juntada no **#257** e no **#258**. A abertura do login (#174) continua desligada até o checklist B1–B8.
> - A ordem de merge está no topo da [fila](docs/00-governanca/fila.md). Os blocos abaixo descrevem o estado até 03/11 e serão revistos no fim da Fase 0.
>
> **Decisões dos sócios:** só a **D4** (Better Auth, 05/11) foi tomada. D1–D3, D5–D14 e DPO continuam abertas.

> 📘 **Quer entender tudo de uma vez?** Leia o [Relatório Geral](docs/relatorios/RELATORIO-GERAL.md) (atualizado até a rodada 31, 03/11/2026; a §0 resume as rodadas 30 e 31): estado de cada área, migrações, o que cada check do CI protege, decisões pendentes, riscos, ordem de merge quando o CI voltar, o que falta para o piloto e glossário.
>
> 🚀 **O que falta para produção (rodada 7, 10/10/2026):** [checklist P0/P1/P2 + pesquisa regulatória atualizada](docs/relatorios/2026-10-10-rodada-7-necessidades-producao.md).
>
> 🧭 **O que ainda falta (12/10/2026, depois da rodada 8):** [visão consolidada](docs/relatorios/2026-10-12-o-que-falta.md) · **Quem está fazendo o quê agora:** [fila.md](docs/00-governanca/fila.md).
>
> Resumo para o sócio (e para qualquer agente de IA) entender o projeto em 5 minutos.
> Atualizado em 03/11/2026 (rodadas 30–31: autorização do suporte pela clínica, **nenhuma rota entra sem trilha de auditoria** (escrita, leitura e fora de controller, conferido no CI), falha de registro no portal corrigida, postgres.js v4 testado, voto de @Rocafa na D4, **política de MFA** para todos os perfis com código recente nas ações sensíveis e na psicologia, exportação total com a psicologia marcada no manifesto e falha auditada). Último relatório: [rodada 31](docs/relatorios/2026-11-03-rodada-31.md). Detalhes e fontes estão nos links de cada seção.

## 1. O que estamos construindo
SaaS brasileiro de gestão para clínicas e consultórios de **todos os nichos da saúde**, concorrente do iClinic,
Feegow e Ninsaúde. Inclui agenda, agendamento online, prontuário por especialidade, receita digital (ICP-Brasil),
financeiro, Pix, NFS-e, WhatsApp, portal do paciente, TISS (convênios) e **IA** (escriba que escreve a evolução,
resumo do paciente, chatbot). Tudo com **LGPD desde o desenho** (*by design*).

## 2. Como trabalhamos
- Somos dois sócios (N0) e uma **orquestra de agentes de IA** no Claude Code: o Maestro coordena, o Guardião LGPD
  pode vetar, o Revisor de código bloqueia bugs, e há líderes e executores por frente.
  → [hierarquia](docs/00-governanca/hierarquia.md) · [fluxogramas](docs/00-governanca/fluxograma.md)
- Skills disponíveis, qual agente usar e como automatizar CI e features:
  → [skills-agentes-e-automacao.md](docs/00-governanca/skills-agentes-e-automacao.md)
- Os agentes ficam em `.claude/agents/`. Abra o Claude Code nesta pasta e eles são carregados sozinhos.

## 3. O que a pesquisa mostrou (Rodada 1)
- **Mercado de troca, não de primeira adoção:** 92% dos estabelecimentos já usam sistema eletrônico.
  Migração fácil e exportação total dos dados são as armas de venda.
- **Preços dos concorrentes:** cerca de R$ 89–170 por profissional por mês; WhatsApp e IA costumam ser cobrados à parte.
- **Queixas recorrentes:** prontuário bloqueado ao cancelar, cobrança indevida e suporte lento.
- **Potencial estimado:** cerca de 2,19 milhões de profissionais com consultório; R$ 0,6–2,0 bilhões por ano.
- **Nichos:** 11 pesquisados. A pesquisa de nichos aponta TEA/ABA (autismo) + fisio/TO como entrada mais atrativa.
  A pesquisa geral aponta psicologia, nutrição e fisio.
  → [mercado](docs/01-mercado/) · [nichos](docs/01-mercado/nichos/)

## 4. Produto
- **24 módulos, 332 micropartes** (194 no MVP, 106 na Fase 2, 32 na Fase 3); 169 tocam dado sensível.
- **MVP estimado de nov/2026 a jun/2027.** TISS e teleconsulta ficam para a Fase 2.
- **Garantias ao cliente** contra as queixas nº 1 do mercado (prontuário bloqueado, cancelamento difícil): [garantias-ao-cliente.md](docs/02-produto/garantias-ao-cliente.md).
- **Backlog do MVP:** 24 épicos, 176 histórias, 898 pontos (M0+M1: 79 histórias, 377 pontos), incluindo controle de guia simples e pacotes no M1. Também prontos: definição de pronto, métricas e plano de piloto (30 clínicas).
- **Nicho de entrada recomendado:** fisio/TO + psicólogos autônomos; TEA/ABA na onda 2 ([relatório executivo](docs/01-mercado/relatorio-executivo-mercado.md)).
- **Telas (rodadas 8 a 30):** na `main`: design system em cinza (alto contraste, letra grande), o **Ajudante** (busca e ações digitadas em português, processadas só no navegador), Hoje, **Agenda e Pacientes completos (#43)** e o **adaptador HTTP** que liga pacientes e agenda à API real (#60, #76). Em PR, do @Lopesloro: atendimento/prontuário/documentos (#44), financeiro/guias/mensagens (#45), configurações (#46) e portal do paciente (#47), com os vetos do Guardião levantados em 24/10 ([re-revisão](docs/03-seguranca-lgpd/revisoes/2026-10-24-front-vetos.md)); o portal ligado ao backend (#75); a pilha inteira montada sobre a `main` no **#86** (CI verde, aguardando o aval dele no `fake.ts`), e as correções da revisão dela (#91, #92, #103). Capturas em `docs/02-produto/telas/`; parecer em [front-r8](docs/03-seguranca-lgpd/revisoes/2026-10-12-front-r8.md).
  → [PRD](docs/02-produto/PRD.md) · [WBS](docs/02-produto/WBS-micropartes.md) · [roadmap](docs/02-produto/roadmap.md) · [jornadas](docs/02-produto/jornadas.md)

## 5. LGPD e regulação (inegociável)
- **Papéis:** a clínica é a controladora dos dados e nós somos operadores. Se treinarmos IA com dados, passamos a ser controladores.
- **Já em vigor:**
  - Resolução CFM 2.454/2026: a IA exige revisão humana e o paciente pode recusar.
  - A ANPD virou agência reguladora.
  - Incidente de vazamento deve ser comunicado em 3 dias úteis.
- **Nunca** usar dado real de paciente no git, em prompts ou em datasets.
  → [mapa regulatório e checklist](docs/03-seguranca-lgpd/)

## 6. Tecnologia
- **Stack:** monorepo pnpm + Turborepo; Next.js + shadcn no front; NestJS na API.
- **Dados:** PostgreSQL com isolamento por clínica (RLS); Redis/BullMQ para filas.
- **Hospedagem:** AWS São Paulo.
- **Código na `main` (29/10/2026, migrações 0001 a 0058):** desde 27/10 o repositório é **público**, o GitHub Actions voltou e tudo o que estava pronto em PR entrou com CI verde ([rodada 29](docs/relatorios/2026-10-27-rodada-29-merges.md)). A base:
  - isolamento por clínica (RLS) com **guarda de schema** (o CI reprova tabela nova sem a trava);
  - **criptografia por clínica** (cada clínica tem a própria chave, que só abre com a identificação da própria clínica; apagar a chave torna os dados dela ilegíveis, até nos backups);
  - **auditoria encadeada** (cada registro carrega a impressão digital do anterior, então alterar ou apagar deixa rastro);
  - garantia de saída, **rate limit em Redis**, NestJS 12, interface de IA só com adaptador falso.
- **Também na `main`, vindo dos PRs** (cada um aprovado pelo Guardião):
  - rotas de **pacientes e agenda** (#57);
  - **vínculo de cuidado**, alerta de anomalia e pseudônimo via KMS (#61);
  - **guias de convênio e pacotes** (#62);
  - **prontuário** por nicho: cifrado, versionado, só com vínculo de cuidado, notas privadas da psicologia (#63);
  - **financeiro**: cobranças, caixa, recibos sem buraco, insumo do Receita Saúde (#65);
  - **integração #73** (substitui #66–#69): **importador** dos concorrentes (desligado em produção até a R3), **responsáveis** do paciente (pagador congelado no recibo; informação clínica só por decisão do profissional), **backend do portal do paciente** (sessão própria; responsável só para menor/curatela, sem nada clínico; sigilo do adolescente até no banco), **lembretes por WhatsApp** (opt-in amarrado ao número, modelos em lista fechada, canal desligado por padrão). inclui também o **agendador real das tarefas automáticas** (merge só com os testes de Redis real verdes no CI). Guardião: aprovado; migrações até a 0053; `test:rls` 600/600 local;
  - **telas ligadas à API real** (#60, #76); o **portal do paciente ligado ao backend real** (#75) segue em PR, aguardando o @Lopesloro;
  - **rodada 29–30:** índice cego do CPF em pacientes e responsáveis, com job diário (#88, #89); responsáveis completos: tipo `apoiador` (decisão apoiada), escopo da informação clínica, pedido de sigilo do adolescente ligado ao prontuário e revisão de pai/mãe de paciente adulto (#109 a #111, #113).
- **Proteção e segurança do repositório:** a `main` só aceita PR com branch atualizada e 10 checks verdes (sem force push); CodeQL publica na aba Security (0 alertas); alertas do Dependabot ligados (0 abertos); varredura de segredos ligada.
- **Ainda não há:** login real (depende da **D4**, o gargalo), conta da Meta/BSP para o WhatsApp real, nem ambiente aplicado na AWS.
- **Infra na `main`:** Terraform do staging (#58, aprovado; **nada aplicado na AWS** ainda) e imagem Docker distroless com scan (#59). Primeiro dia do staging com roteiro e scripts das provas K-c3/K-c5 ([runbook](docs/04-arquitetura/runbook-primeiro-dia-staging.md)).
- **O que falta para produção** (infra, regulação, custos e checklist de go-live): [rodada 7](docs/relatorios/2026-10-10-rodada-7-necessidades-producao.md).
  → [arquitetura](docs/04-arquitetura/)

## 7. IA
- Não vamos treinar um modelo do zero.
- **Fase 1:** API + RAG, com o profissional revisando tudo.
- **Fase 2:** ajuste fino só com dados anonimizados e com opt-in das clínicas.
- **Fase 3:** modelo próprio no Brasil, quando houver escala.
- **Dado sensível** vai para modelos hospedados no Brasil (Gemini em São Paulo ou Maritaca/Sabiá).
- **Custo do escriba:** cerca de R$ 0,30–0,58 por consulta.
  → [estratégia de IA](docs/05-ia-llm/)

## 8. Decisões pendentes dos sócios (D1–D14 + DPO)
Cada uma tem um memo de 1 página em [memos/](docs/00-governanca/memos/README.md) (o memo recomenda, não decide). **Só a D4 foi tomada:** Better Auth, em 05/11/2026. As demais seguem pendentes.
- **Mais urgentes:** **D8** advogado de saúde + LGPD · nomear o **DPO** (encarregado de dados) · **D13** orçamento de infra e pentest.
- **Dependem de entrevistas com clínicas:** **D1** nicho de entrada · **D2** preço · **D14** Receita Saúde no MVP.
- **Demais:** **D3** provedor de LLM no Brasil · **D5** Pix · **D6** vídeo · **D7** retenção da auditoria (proposta: 20 anos prontuário, 5 anos administrativa, 12 meses logs de acesso) · **D9** Carta de Compromissos · **D10** receita controlada (SNCR) · **D11** inscrição no CRM · **D12** certificação SBIS.
→ [decisoes.md](docs/00-governanca/decisoes.md)

## 9. Como começar (sócio novo)
```bash
git clone https://github.com/Rocafa/SAAS-DE-SAUDE.git
cd SAAS-DE-SAUDE
claude
```
Depois peça ao Claude: *"Leia o CONTEXTO.md e me dê um resumo do estado do projeto e das decisões pendentes."*
