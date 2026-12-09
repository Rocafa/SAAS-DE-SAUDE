# Estruturação para continuação — estado em 02/12/2026

> Levantamento feito sobre a `main` em `d681ace` (26/11/2026), as 81 issues/PRs abertos e o CI do GitHub Actions.
> **Fonte de cada afirmação:** código da `main`, API pública do GitHub (issues, PRs, check-runs) e os documentos do repositório.
> Os testes **não** foram rodados localmente (a máquina do levantamento não tem Node, pnpm nem Docker). O estado dos testes vem do CI.

---

## 0. Resumo em 10 linhas

1. A **`main` está verde**: os 19 checks do último commit passaram (lint/typecheck/testes, RLS, ofensivos, ZAP, carga k6, resiliência/backup, CodeQL, gitleaks, auditoria de deps, Terraform). Reexecução de 30/11 também verde.
2. O backend do núcleo existe: pacientes, agenda, prontuário por nicho cifrado, guias/pacotes, financeiro, responsáveis, portal, WhatsApp (adaptador falso), importador, exportação, auditoria encadeada, criptografia por clínica, MFA (política) e **Better Auth PR 1 e PR 2** (migrações 0001–0065).
3. O front tem 32 telas, mas **só ~20 de 54 métodos** do contrato `ApiClinica` falam com a API real; o resto ainda vem do adaptador falso (#157).
4. **O gargalo não é código, é integração:** há **64 PRs abertos**, a maior parte em **pilhas de até 22 PRs** (login real e provisionamento), algumas com CI vermelho.
5. O **login real (D4)** está quase todo escrito, mas parado numa pilha que começa no **#155** e termina no **#241**; o **#174** (abertura) está marcado "NÃO MESCLAR" até o checklist B1–B8.
6. Há **colisão de número de migração**: a pilha do login usa 0066–0073 e 0076–0082, e o **#226** também cria uma `0066`. (O #194 usa 0074/0075, que a pilha pulou de propósito: sem colisão.) Tabela em [`migracoes-reservadas.md`](../04-arquitetura/migracoes-reservadas.md).
7. Um **CVE novo na imagem distroless** (libzstd) derruba o check "Build, scan (Trivy)" em quase todo PR; o **#242** corrige e está verde.
8. `fila.md` e `CONTEXTO.md` pararam em **03–05/11**; o estado real mais recente está espalhado na issue **#235** e nos corpos dos PRs.
9. Decisões dos sócios ainda abertas: **D1, D2, D3, D5–D14 e DPO**. Só a **D4** foi tomada (Better Auth, 05/11).
10. **Próximo passo recomendado:** uma semana de "congelamento de features" para esvaziar a fila de PRs na ordem da §5, depois retomar o M1 pela lista da §6.

---

## 1. O que está pronto na `main`

### 1.1 Backend (`apps/api`)

| Módulo | Situação | Observação |
|---|---|---|
| `tenancy` + RLS | ✅ | Guarda de schema no CI reprova tabela sem RLS/policy |
| `crypto` | ✅ | Chave por clínica, envelope KMS, crypto-shredding, índice cego do CPF |
| `audit` | ✅ | Trilha encadeada SHA-256; toda rota de escrita/leitura declarada (teste reprova rota nova sem trilha); consulta pela clínica; anomalia vira aviso |
| `auth` | 🟡 | Política de MFA, MFA recente nas rotas de poder, CSRF, perfil revogado corta sessão, **Better Auth PR 1 (base) e PR 2 (TOTP, bloqueio 5/15, senha vazada)**. Escolha de clínica, convites, recuperação e abertura estão em PR |
| `patients` | ✅ | Cadastro, responsáveis (menor, apoiador, sigilo do adolescente), busca, CPF com índice cego |
| `scheduling` | 🟡 | Criar/mover/cancelar, check-in, vínculo de cuidado. **Grade, bloqueios, salas, lista de espera e recorrência estão em PR** |
| `records` | ✅ | Prontuário por nicho, versionado, notas privadas da psicologia, MFA no compartimento sensível, leitura por agendamento (#192), modelos v2 fisio/TO (#193) |
| `insurance` | ✅ | Guias simples (sem TISS) e pacotes com saldo à prova de concorrência |
| `finance` | ✅ | Cobranças, caixa, recibos sem buraco, insumo do Receita Saúde |
| `portal` | ✅ | Sessão separada, contrato `ApiPortal` |
| `messaging` | 🟡 | Lembretes WhatsApp com **provedor falso** (falta BSP/Meta) |
| `imports` | 🟡 | Importador CSV pronto, **desligado em produção** até R3/R10 |
| `exports` | 🟡 | Manifesto e falha auditada; **falta a rota HTTP da G2** |
| `jobs` | ✅ | BullMQ com Redis real |
| `ai` | 🟡 | Só interface + adaptador falso; golden sets sintéticos |
| `billing`, `prescriptions` | ⬜ | 1 arquivo cada (esqueleto) |

### 1.2 Front (`apps/web`)
- 32 páginas (equipe, acesso e portal) com design system próprio, Ajudante, PWA.
- **Modo `fake` é o padrão.** No modo `http`, `criarApi` faz `{ ...fake, ...http }`: o que não tem adaptador real cai no falso em silêncio (#157 mediu 34 de 54 métodos nessa situação).

### 1.3 Infra
- Terraform do staging pronto e validado no CI, **nada aplicado na AWS**.
- Imagem distroless com Trivy/SBOM/fumaça.

### 1.4 Testes e CI

| Workflow | O que garante | `main` |
|---|---|---|
| CI | lint, typecheck, testes unitários/integração, **isolamento RLS** | ✅ |
| Segurança | testes ofensivos (banco + HTTP), ZAP, gitleaks, auditoria de deps | ✅ |
| Testes de produção | resiliência + backup/restauração (Postgres 16), carga k6 + SIGTERM | ✅ |
| CodeQL | análise estática | ✅ |
| Infra | fmt, validate, tflint, checkov, scripts do staging, trava TLS | ✅ |
| E2E do front | Playwright (só roda quando muda o web) | ✅ no último PR que tocou |
| Imagem da API | build, Trivy, SBOM, fumaça | ⚠️ vermelho nos PRs por CVE novo — ver #242 |

Arquivos de teste: **96 na API, 31 no web, 4 no shared**. Último número medido (ensaio de 27/10): API 986, web 349, RLS 618, E2E 223 — já cresceu desde então.

---

## 2. Issues abertas (14) e o que as resolve

| Issue | Tema | Quem resolve | Situação |
|---|---|---|---|
| #107 S2 | Provedor de sessão real | pilha do Better Auth (#155 → #174) | PR 1/2 na main; resto em PR |
| #106 S3 | Fator MFA (TOTP/WebAuthn) | #152 (na main) | **Pode fechar** a parte TOTP; WebAuthn fica para depois |
| #145 P1 | Código fixo 123456 | **#198** | PR aberto, CI verde |
| #146 P2 | `autoComplete=current-password` na demo | **#198** | idem |
| #100 | `NEXT_PUBLIC_API_MODO=http` em produção | sem PR | Pequeno; fazer junto do #198 |
| #147 P4/P6 | Alcance das varreduras + `no-console` | **#216** + correção **#228** | Verde |
| #102 | Exportação aprovada por quem pediu; varredura | **#220** + **#234** (parte 1); #216 (parte 2) | Verde |
| #148 P5 | R5/R6/R7/R9 antes do 1º dado real | parcial em #220/#211; R7 e R9 sem PR | Aberto |
| #95 | 7 rotas do fake sem trava de papel | sem PR dedicado | Aberto |
| #96 | Service worker preso no cache v1 | **#213** + **#232** | #213 com Playwright vermelho, #232 corrige |
| #97 | `start_url` do manifesto | sem PR | Pequeno |
| #98 | `useConsulta` mostra dado antigo | sem PR (viável agora com jsdom do #211) | Aberto |
| #99 | Duplicação no front | sem PR | Limpeza |
| #101 | Remarcar / fila de espera / atestado | **#211** (item 2); #215 (item 1, na main) | Item 3 sem PR |
| #167 | Conteúdo clínico COFFITO 414/415 | #193 e #224 (na main), **#229** | Precisa decisão humana (COPM, faixas) |
| #180 | Leitura por agendamento + versão | #192 (na main), **#158** | Item 1 feito; front no #158 |
| #235 | Triagem da orquestra (23/11) | — | Registro; manter até esvaziar os itens da §5 dela |

---

## 3. PRs abertos (64), organizados em trilhas

Legenda de CI: ✅ verde · ❌ falhou (o check entre parênteses) · ? não conferido (limite da API).

### Trilha A — Login real (D4) e provisionamento — **uma pilha só, 22 PRs**

Ordem de base → topo (cada um tem como base o anterior):

```
main
 └ #155 3a sessão e escolha de clínica .......... ?
    └ #156 3b-1 convites e fator ................. ?   ← #182 (fator fora do convite) ❌ RLS
       └ #159 3b-2 troca de senha/recuperação .... ?
          └ #171 3c produção (rascunho) .......... ?
             └ #173 fila do 3b ................... ?
                ├ #174 ABERTURA (rascunho, NÃO MESCLAR) ✅
                └ #175 fila do #173 .............. ✅
                   └ #176 ressalvas antigas ...... ✅
                      └ #177 fila noturna ........ ✅
                         └ #178 espelho convites .. ✅
                            └ #179 HKDF (B9) ...... ❌ Trivy
                               └ #190 anonimização B10 ✅
                                  └ #195 provisionamento PR1 (B11) ✅
                                     └ #199 recuperação admin único (B12) ✅
                                        └ #203 ativação do fundador PR2 ✅
                                           ├ #204 infra ops (B11/B12) ❌ auditoria deps
                                           │  └ #240 infra troca do admin ✅
                                           └ #205 expurgo PR3 ✅
                                              └ #206 cliente SSM ✅
                                                 └ #207 papel de provisionamento ✅
                                                    └ #208 clínica sem fundador ✅
                                                       └ #238 desenho B13 ✅
                                                          └ #239 troca do admin único ✅
                                                             └ #241 aviso no app ✅
```

**Riscos:** a base (#155) é de 25/11 e a main já andou; cada rebase em cascata custa caro. Migrações 0066–0082 reservadas por esta pilha.

### Trilha B — Agenda do M1 (independentes, base `main`)

| PR | Entrega | Migração | CI |
|---|---|---|---|
| #244 | Grade semanal, bloqueios, feriados (HU-AGD-001/003) | 0100 | ❌ Trivy |
| #243 | Unidades, salas, sala sem conflito (HU-NUC-002, AGD-004) | 0101 | ❌ Trivy |
| #245 | Lista de espera (HU-AGD-009) | 0102 | ❌ Trivy |
| #247 | Sessões recorrentes + pacote (HU-AGD-008) | 0103 | ❌ **RLS** + Trivy |
| #246 | Linha do tempo do paciente (HU-PAC-007) | — | ❌ Trivy |
| #194 | Conselho e registro do profissional (HU-NUC-015) | 0074–0075 | ❌ Trivy |

Com o #242 na main, só sobra o RLS do #247.

### Trilha C — PRs da orquestra (`agente-nvidia`) e correções empilhadas

| PR base (→ main) | CI | Correção empilhada | CI |
|---|---|---|---|
| #227 auditoria da consulta de IA | ❌ k6 + Trivy | #230 injeção ❌ lint/typecheck · #233 veto do Guardião ✅ (inclui #230) | |
| #220 exportação: MFA do RT | ✅ | #234 aprovação é ato do RT | ✅ |
| #219 prontuário: MFA em adendo | ✅ | #229 predicado de psicologia | ✅ |
| #222 CRM: filtro de status | ❌ Playwright | #231 seletor exato | ✅ |
| #213 PWA: tipos dos testes | ❌ Playwright | #232 manifesto no cache ❌ CodeQL | |
| #216 varredura / no-console | ✅ | #228 caminhos no Windows | ✅ |
| #211 fila de espera com erro | ✅ | — | |
| #218 auditoria de handlers assíncronos | ✅ | — | |
| #217 / #226 "alterações deixadas sem commit" | ✅ | — | **revisar à mão**: #226 cria `0066` (colide com a Trilha A) |
| #225 docs: plano terapêutico | ✅ | — | Proposta de produto, depende de decisão |

### Trilha D — Front na API real

| PR | Entrega | CI |
|---|---|---|
| #157 | Plano do E4 por fatias (docs) | ? |
| #158 | Prontuário na API real (S1 do E4) | ? |
| #197 | Equipe e trilha de acesso na API real | ✅ |
| #198 | Código de demonstração só no modo fake (fecha #145/#146) | ✅ |

### Trilha E — Infra, dependências e segurança da imagem

| PR | Entrega | CI | Prioridade |
|---|---|---|---|
| **#242** | Distroless com libzstd corrigido (CVE) | ✅ | **1º a entrar** — destrava o Trivy de todos |
| #237 | Dependabot com espera de 14 dias | ✅ | baixa |
| #210 | Imagem sem peers de teste do better-auth | ❌ Trivy | depois do #242 |
| #189 | minimatch por override | ❌ Trivy | depois do #242 |
| #249 | Dependabot: 20 atualizações | ? | depois do #242 |
| #116 | postgres.js v4 (sai o patch) | ? | já passou das 2 semanas de maturidade; avaliar |

### Trilha F — Só documentação

| PR | Conteúdo | Sugestão |
|---|---|---|
| #55 | Relatório final da Engenharia, rodada 8 | Fechar (envelhecido) ou mesclar como histórico |
| #104 | Estado verificado dos itens de produção | Mesclar, depois atualizar |
| #143 | Regras de anomalia numa fonte só (teste) | Conferir CI e mesclar |
| #153 / #154 | Recusa por MFA na trilha; trava de logs | Conferir CI e mesclar (antigos, base main) |

---

## 4. Problemas estruturais que travam a continuação

1. **WIP alto demais.** 64 PRs abertos para 2 sócios + orquestra. A main exige branch atualizada: cada merge desatualiza todos os outros.
2. **Pilhas profundas.** 22 PRs em cadeia na Trilha A. Um ajuste no #155 obriga a rebasear os 21 de cima.
3. **Numeração de migração sem dono.** O `migrate.mjs` aceita fora de ordem, mas dois arquivos `0066_*` diferentes vão confundir a leitura e o `schema_migrations`.
4. **Documento de estado desatualizado.** `fila.md` (05/11) e `CONTEXTO.md` (03/11) não mostram a D4 implementada, a orquestra `agente-nvidia`, nem as trilhas B/C.
5. **Check do Trivy instável por CVE de terceiros.** Todo CVE novo na base distroless deixa todos os PRs vermelhos ao mesmo tempo.
6. **Revisores automáticos sem veredito** (limite de uso) já contaram como reprovação (#235). Foi corrigido no script, mas ainda não existe a trava "algo que existia na main sumiu".
7. **Bloqueios externos sem dono:** conta AWS aplicada, BSP do WhatsApp, PSP de Pix, advogado (D8), DPO.

---

## 5. Plano de continuação — Fase 0: esvaziar a fila (1–2 semanas)

> **Regra durante a Fase 0:** nenhum PR novo de feature. Só merge, correção de CI e atualização de documento.

**Passo 1 — Destravar o CI (dia 1)**
1. Mesclar **#242** (CVE da distroless).
2. Pedir `update-branch` dos PRs com base `main` e confirmar que o Trivy volta a ficar verde.

**Passo 2 — Reservar a numeração de migrações (dia 1)** ✅ feito em [`migracoes-reservadas.md`](../04-arquitetura/migracoes-reservadas.md), conferido branch a branch. Única colisão: a `0066` do #226, que deve ser renumerada para a faixa 0083–0099.

**Passo 3 — PRs pequenos e verdes, base `main` (dias 2–3)**
Ordem sugerida, um por vez (cada merge pede `update-branch` do próximo):
`#198` → `#216`+`#228` → `#220`+`#234` → `#219`+`#229` → `#211` → `#218` → `#222`+`#231` → `#213`+`#232` → `#197` → `#153` → `#154` → `#143`.
Para os pares "base + correção": mesclar a correção na branch base primeiro e depois a base na main.

**Passo 4 — Agenda do M1 (dias 3–5)**
`#244` (0100) → `#243` (0101) → `#245` (0102) → `#247` (0103, depois de corrigir o RLS) → `#246`. Depois `#194` renumerado.

**Passo 5 — Pilha do login (semana 2)**
- Juntar a pilha em **no máximo 3 PRs de integração**, como já foi feito no #73 e no #86:
  1. **3a + 3b + 3c sem a abertura** (#155 → #179),
  2. **Provisionamento e admin único** (#190 → #241, incluindo #204/#240),
  3. **#174 abertura** — continua desligado até o checklist B1–B8 e o parecer final do Guardião.
- Rodar o ensaio local de merge completo (como em 25/10 e 27/10) antes de cada integração.

**Passo 6 — Revisar à mão e decidir (paralelo)**
- #217 e #226 (alterações "deixadas sem commit"): aproveitar o que serve, fechar o resto.
- #227/#230/#233: mesclar #233 (já inclui #230) na branch do #227, corrigir o k6, depois a main.
- #55, #104, #157, #225: mesclar ou fechar.
- Dependências: #249 e #210/#189 depois do #242; decidir o #116 (postgres v4).

**Passo 7 — Atualizar o estado (fim da Fase 0)**
- `fila.md` reescrito só com o que está **em andamento** e **livre** (mover o histórico das rodadas 9–30 para `docs/relatorios/`).
- `CONTEXTO.md` e `RELATORIO-GERAL.md` até 12/2026.
- Fechar issues resolvidas: #106 (TOTP), #145, #146, #147, #96, #102, #180 depois dos merges.

**Critério de saída da Fase 0:** ≤ 10 PRs abertos, nenhuma pilha com mais de 3 níveis, `main` verde, documentos de estado atualizados.

---

## 6. Fase 1 — Fechar o Marco M1 (núcleo clínico) e o Gate LGPD

O roadmap põe o M1 nas semanas 7–14 do MVP (nov/2026 → jun/2027). Pelo código, **o M0 está praticamente feito, e o M1 está em uns 60–70%** [ESTIMATIVA].

### 6.1 Falta de backend para o M1

| História | O que falta | Evidência |
|---|---|---|
| HU-NUC-012/013/014 | Login real em produção (Trilha A + checklist B1–B8) | #174 em rascunho |
| HU-NUC-002, AGD-001/003/004/008/009 | Mesclar a Trilha B | §3 |
| HU-AGD-007 / AGD-012 | Encaixe e atendimento simultâneo/em grupo | conferir; pouca ocorrência no código |
| HU-PRO-001/003 | Editor e versionamento de modelos pela clínica | modelos hoje vêm do código |
| HU-PRO-008 / HU-NUC-005 / HU-PAC-006 | **Armazenamento de arquivos** (anexos clínicos e administrativos) | nenhum uso de S3/presign na API |
| HU-PRO-021 | Plano de sessões com metas | proposta no #225, precisa de decisão |
| HU-PRO-022/023 | Escalas com faixa (COPM, goniometria, Barthel) | #167, decisão humana |
| HU-PAC-003 | Deduplicação e mesclagem reversível | conferir |
| HU-LGP-002 / HU-LGP-005 | Termos versionados com reaceite; consentimentos granulares | conferir cobertura |
| HU-NUC-010 | Feature flags | nenhuma ocorrência |
| EXP (G2) | Rota HTTP da exportação total, com MFA 5 min e aprovação do RT | fila.md, R12 do #123 |

### 6.2 Falta de front para o M1
- Seguir o plano do **#157**: ligar, por fatia, os 34 métodos que ainda vêm do fake. Começar por prontuário (#158), equipe (#197), agenda nova (grade, salas, espera, recorrência).
- **Remover** as telas de acesso simuladas quando a D4 abrir (#145), não adaptá-las.
- Issues pequenas do front: #95, #97, #98, #99, #100, #101 (item 3), #148 (R7/R9).

### 6.3 Gate LGPD (libera dado real)
- RIPD do produto aprovado (HU-LGP-007), plano de incidente testado, **pentest externo do núcleo** (depende da D13).
- Staging aplicado na AWS + provas K-c3/K-c5 (runbook do primeiro dia).
- Itens "bloqueia produção" da fila: IP nos logs do ALB (Marco Civil), `HTTP_TRUST_PROXY_HOPS`, R10 do importador, CSRF com cookie real.

---

## 7. Depois do M1 (M2–M4), em uma tabela

| Marco | Depende primeiro de | Estado no código |
|---|---|---|
| M2 WhatsApp first | **Conta Meta/BSP** + templates aprovados | Lembretes com provedor falso prontos |
| M3 Documentos e escriba | **D3** (LLM no Brasil), PSC ICP-Brasil, golden sets revisados por clínicos | Interface de IA + fake; golden sets sintéticos |
| M4 Receber e lançar | **D5** (Pix), agregador NFS-e, billing da plataforma, rota G2 | Financeiro interno pronto; `billing`/`prescriptions` vazios |

---

## 8. Decisões que só os sócios podem tomar (ordem de urgência)

1. **D13** orçamento de infra + pentest → destrava staging na AWS e o Gate LGPD.
2. **D8** advogado + **DPO** → destrava RIPD, DPA, perguntas jurídicas abertas (1.11, 1.15).
3. **D1/D2** nicho e preço → entrevistas com clínicas (kit pronto em `docs/01-mercado/kit-entrevistas/`).
4. **D3** provedor de LLM → destrava M3.
5. **D5** Pix e contratação do **BSP do WhatsApp** → destravam M2/M4 (prazo externo longo: começar já).
6. Decisões de produto da #235 §5: TO e fisio compartilham modelos? Rascunho congelado na versão? COPM e faixas da #167.
7. **Limite de WIP** da orquestra (sugestão: no máximo 10 PRs abertos e pilhas de até 3 níveis).

---

## 9. Regras de trabalho propostas a partir de agora

1. **Limite de WIP:** a orquestra só abre PR novo quando houver menos de 10 abertos.
2. **Pilha máxima de 3.** Acima disso, abrir um PR de integração (padrão #73/#86).
3. **Migração só com número reservado** em `migracoes-reservadas.md`.
4. **Um documento de estado vivo:** `fila.md` com só "em andamento" e "livre"; histórico vai para `docs/relatorios/`.
5. **CVE da imagem base** vira PR automático e prioritário (o #242 é o modelo), e o Trivy não bloqueia PR que não toca `apps/api`.
6. **Trava anti-regressão** na orquestra: reprovar PR que remove rota, export ou tela que existe na main sem a tarefa pedir (#235 §7).
7. Toda issue nova aponta para o épico/HU do `backlog-mvp.md`, para medir o avanço do M1 por história, e não por PR.

---

## 10. Andamento de 02/12 (mesmo dia, depois do levantamento)

**Issues fechadas por já estarem resolvidas na `main`** (com o arquivo e a linha comentados em cada uma): #95, #96, #97, #98, #100 e #101. A #99 ficou com só o item 3 aberto, resolvido no #252. A #148 e a #106 receberam a situação item a item.

**PRs novos:**

| PR | O quê | Verificação local |
|---|---|---|
| #250 | Este relatório + `migracoes-reservadas.md` | docs |
| #251 | R9 da #148: troca de sessão, clínica ou papel volta a "carregando" | web: lint, typecheck, 416 testes |
| #252 | #99 item 3: `lib/consulta.ts` neutro, usado pela clínica e pelo portal (R-47a mantida, com teste) | web: lint, typecheck, 418 testes |
| **#253** | **`cross-spawn` 7.1.2 por override.** Alerta **crítico** novo (GHSA-ghv9-86vm-4v8m) reprova a "Auditoria de dependências", check obrigatório, em **todo PR** | audit high ok; lint e typecheck nos 3 pacotes; web 413 e shared 27 |

**Correções em PRs abertos:**
- #232: alerta do CodeQL (alta) em `apps/web/app/pwa.test.ts:289` corrigido (compara `URL.origin`, não `startsWith`).
- #230: fechado, substituído pelo #233, que já contém o commit e passa no lint.

**Bloqueios:**
1. A `main` exige 1 aprovação de outra pessoa, inclusive de administrador. Pedida revisão ao @Lopesloro no #242, #250, #251, #252 e #253. **Ordem: #253 e #242 primeiro**, porque destravam a auditoria e o Trivy de todos os outros.
2. GitHub Actions com queda grave em 02/12 (incidente oficial). Execuções duplicadas e canceladas aparecem como falha no #251; rodar de novo depois.
3. O **#247** (séries recorrentes) responde 500 em `POST /series` em 10 de 13 testes de RLS. O servidor não registra o erro (regra de log sem dado pessoal). Para achar a causa, é preciso Postgres 16 local, ainda não disponível nesta máquina.

**Ambiente:** clone de trabalho fora do OneDrive (caminho curto, por causa do limite de caminho do Windows), com Node 26 e pnpm 9.12.0.

## 11. Log de execução de 02/12 (segunda parte)

| Hora (aprox.) | O quê | Resultado |
|---|---|---|
| tarde | Postgres 16.16 portátil instalado fora do repositório (só `localhost`, porta 5433), banco `plataforma_saude` migrado com os papéis `app_migrator`, `app_user` e `app_auth` | testes de RLS rodam localmente, igual ao CI |
| tarde | **#247 corrigido** (bloqueio 3 da §10). Causa no teste, não no código: as sessões de admin e recepção não estavam registradas em `clinic_members`, e o gatilho `appointment_series_guard` (0103) recusava a criação da série. Correção em `series-recorrentes.rls.test.ts` e `exportacao-cobertura.rls.test.ts` com `api.membro(...)` | commit 8a91df3; RLS 36 arquivos / **809 de 809**; API 1163 (6 pulados por Redis); lint e typecheck limpos |
| tarde | Cópias antigas do projeto (`repo/`, `clone/`) que o app copiou para dentro do repositório foram para a Lixeira | nada perdido: tudo já estava no GitHub |
| noite | #242 atualizado com a `main` (`update-branch`) | aguarda aprovação |
| noite | **#182 diagnosticado** (PR do @Lopesloro, sem mexer no branch). Não é o mesmo caso do #247: o PR libera o cadastro do primeiro TOTP fora do convite, e o teste de contrato `contrato-provedor-better-auth.rls.test.ts:720` ainda afirma a R8 antiga (espera 403, recebe 200). Decisão de regra com aval do `guardiao-lgpd`; opções deixadas no PR | comentário no #182 |

**Estado da fila ao fim do dia** (66 PRs abertos):

- Nenhum PR nosso pode ser mesclado agora. Os aprovados (#189 na `main`; #159, #171, #175, #176 e #179 na pilha do login) dependem da base ou do Trivy.
- O **#253** passa na auditoria e reprova só no Trivy, que o **#242** resolve (o Trivy não é obrigatório; ver §11.1). Continua sendo a primeira coisa a aprovar.
- O "Auditoria de dependências" vermelho no #232, #247, #250, #251, #252 e #204 some com o #253 mesclado e um `update-branch`.
- PRs do @Lopesloro com pedido de mudança: #158, #182, #213, #216, #219, #220, #222, #226 e #227. Ficam com ele (regra: quem abriu faz o merge). O #226 ainda precisa renumerar a migração 0066 para 0083 (ver `docs/04-arquitetura/migracoes-reservadas.md`).

**Próximo passo, assim que houver aprovação:** mesclar o #253 e o #242, rodar `update-branch` nos demais e seguir a ordem da Fase 0 (§5), conferindo o CI de cada um.

### 11.1 Conferência extra (mesma noite)

- **Checks obrigatórios da `main`** (lidos da proteção da branch): lint/typecheck/testes, RLS, auditoria de dependências, gitleaks, CodeQL, testes ofensivos, ZAP, k6 + SIGTERM, resiliência/backup e trava de TLS. **O Trivy ("Build, scan, SBOM e fumaça") não é obrigatório.**
- Consequência: o **#253 entra sozinho**, sem esperar o #242. Depois dele, o #242 (que hoje reprova só na auditoria, por causa do `cross-spawn`) precisa de um `update-branch`. **Ordem final: #253 → #242 → #189 (minimatch, já aprovado) → resto da Fase 0.**
- O único alerta aberto do Dependabot na `main` é o `minimatch` (GHSA-g3hv-75wg-m249, moderado), e o **#189** já o corrige.
- As falhas restantes no #250, #251 e #252 são todas da auditoria (`cross-spawn`). Rodar de novo não adianta antes do #253 entrar.
- Issues abertas (11) conferidas contra a `main` e os PRs: todas têm PR em andamento ou dependem de um PR do @Lopesloro. A #180 (item 1, rota `GET /atendimentos/do-agendamento/:id`) já está na `main`; os itens 2 a 4 dependem do #158, que é dele. **Não há issue livre para começar sem colidir com trabalho aberto.**

## 12. Log de 06–07/12: pilha do login juntada em 2 PRs de integração (Passo 5)

Nenhuma aprovação chegou entre 02/12 e 07/12, e a `main` não andou. Segui pelo que a Fase 0 permite sem aprovação: o Passo 5, que junta a pilha.

| PR | O quê | Verificação local (Postgres 16 limpo) |
|---|---|---|
| **#257** → `main` | **Integração 1:** login 3a, 3b e 3c sem a abertura (#155, #156, #159, #171, #173, #175, #176, #177, #178, #179). O topo (`eng/hmac-por-uso`) já continha a pilha toda; foi só juntar a `main`, sem conflito | lint, typecheck e testes 10/10 (API 1168, web 413, shared 27); RLS **35 arquivos, 847 de 847**; migrações até a 0073 |
| **#258** → #257 | **Integração 2:** provisionamento e admin único (#190, #195, #199, #203, #204, #240, #205, #206, #207, #208, #238, #239, #241). A pilha tinha elos desatualizados (#190, #199, #204, #239); juntei em ordem, de baixo para cima. Dois conflitos: imports em `crypto.rls.test.ts` e o runbook da troca do admin (ficou a versão do #240, com a infra pronta) | lint, typecheck e testes 10/10 (API 1261, web 425, shared 27); RLS **40 arquivos, 932 de 932**; migrações até a 0082 |

- Cada um dos 23 PRs incluídos recebeu um comentário apontando para o #257 ou o #258. Ficam abertos até a integração entrar; aí são fechados.
- **Ficam de fora:** o #174 (abertura do login, que segue desligado até o checklist B1–B8) e o #182 (do @Lopesloro, com pedido de mudança).
- **Teste instável que já existe na `main`:** o `jobs.rls.test.ts` conta exatamente 2 trilhas do job `portal-titular-menor` por clínica. Só que o `portal.rls.test.ts` roda esse job em todas as clínicas do banco ao mesmo tempo e, às vezes, pega as clínicas do outro arquivo. Falhou 1 vez em 2 rodadas completas e passa sempre isolado. Correção sugerida: o teste de jobs passa a filtrar a trilha pela própria execução, ou o do portal roda o job só nas próprias clínicas.

**Efeito na fila:** 23 PRs viram 2. Com o #253, o #242 e o #189 mesclados, e depois o #257 e o #258, a fila cai de 71 para 43 PRs abertos.

**Ordem de merge atualizada:** #253 → #242 → #189 → #257 → #258 (com o `update-branch` entre cada um) → Passo 3 da §5.
## 13. Log de 07/12 (noite): teste instável corrigido (#259)

- **Fila conferida:** nenhuma aprovação nova. O #253, o #242, o #257 e o #250 seguem esperando revisão. O #189 continua aprovado e só está atrás da `main`. O #258 está limpo, esperando o #257.
- **PR #259** (`eng/fix-corrida-jobs-portal` → `main`) corrige o teste instável da §12.
  - **Causa:** o `portal.rls.test.ts` chamava `JobsService.executar('portal-titular-menor')`, que roda o job em todas as clínicas do banco (`app_job_tenants()`). Rodando em paralelo, às vezes gravava uma 3ª trilha nas clínicas do `jobs.rls.test.ts`, que espera exatamente 2.
  - **Correção:** um ajudante `rodarTitularMenor()` no `portal.rls` usa `jobs.novoExecutor({ listarClinicas: [clinicaA, clinicaB] })`, só com as clínicas da suíte. É a convenção que o `JobsService.novoExecutor` já documenta; o `portal.rls` era a única suíte fora dela.
  - Só muda o arquivo de teste. Não toca dado pessoal, então dispensa a passagem pelo Guardião. Entra na Fase 0 como correção de CI.
  - **Verificação local** (Postgres 16 limpo, migrações da `main` até a 0065): typecheck e eslint OK. Suíte RLS completa **2 vezes: 35 arquivos, 792 de 792 nas duas**.
- **Tropeço registrado:** a primeira tentativa rodou num banco que ainda tinha as migrações da integração 2 (até a 0082), porque a recriação em segundo plano tinha morrido. Deram 21 falhas na 0081 ("clínica nova nasce com o fundador"). Recriei o banco do zero e as falhas sumiram. **Regra:** antes do `test:rls`, conferir `max(version)` em `schema_migrations` contra a última migração do checkout.
- **Quando o #259 entrar,** o `update-branch` do #257 e do #258 leva a correção às integrações. No #258, o ajudante também cobre o caso `daPlataforma` do `jobs.rls`, que não muda.

**Ordem de merge:** #253 → #242 → #189 → **#259** → #257 → #258 → Passo 3 da §5. O #259 é pequeno e independente, então pode entrar em qualquer ponto, de preferência antes das integrações.

### 13.1 Conferência dos Passos 3 e 6 (mesma noite)

- **`main` parada** em `d681ace`. Nenhuma aprovação nova. O #258 está limpo, esperando o #257. No #259, a única falha é a auditoria (`cross-spawn`), como em todo PR até o #253 entrar.
- **Pares "base + correção" do Passo 3 e do Passo 6:** as correções são nossas e estão limpas (#228 → #216, #234 → #220, #229 → #219, #231 → #222, #233 → #227). O merge delas, porém, **muda as branches dos PRs do @Lopesloro**, e a regra combinada é não mexer nos PRs dele. **Ficam para ele aceitar** (ou para a gente fazer com o aval explícito dele). O #230 já está fechado, porque o #233 o inclui.
- **#232** (correção do #213, nossa): falha só na auditoria de dependências. O alerta do CodeQL já foi corrigido. Nada a fazer até o #253.
- **#153 e #154** (nossos, atrás da `main`): não atualizei agora, porque o CI cairia na mesma auditoria. Atualizar depois do #253, junto com o resto.
- **Conclusão:** acabou o trabalho da Fase 0 que dispensa aprovação. O próximo passo depende do @Lopesloro: **aprovar o #253**, que destrava a auditoria em todos os PRs, e aceitar as correções dos pares.

### 13.2 Documentos de estado atualizados (adiantando parte do Passo 7)

- **`docs/00-governanca/fila.md`:**
  - Saiu o aviso de 12/10 ("GitHub Actions parou"), que já não valia desde 27/10, e também a ordem dos Dependabot de 24/10, já cumprida. Os dois ficaram como nota de histórico.
  - Entrou no topo o estado de 07/12: Fase 0, ordem de merge #253 → #242 → #189 → #259 → #257 → #258, e os 5 pares de correção esperando o @Lopesloro.
- **`CONTEXTO.md`:**
  - Bloco novo no topo com o estado de 07/12 e o link para este relatório.
  - A §8 dizia "todas pendentes"; agora diz que a D4 (Better Auth) foi decidida em 05/11.
- **Ficam para o fim da Fase 0, como manda a §5:**
  - a reescrita completa da fila (o histórico das rodadas 9–30 vai para `docs/relatorios/`);
  - a revisão das §4–§6 do `CONTEXTO.md`;
  - o `RELATORIO-GERAL.md`.
  Hoje eles mudariam de novo a cada merge.
- Tudo foi para o #250, só documento, sem PR novo.

### 13.3 Conferência final de 07/12

- A `main` segue em `d681ace`. Nenhuma aprovação nova e nenhum comentário de outra pessoa nos PRs desde 07/12.
- O @Lopesloro já está marcado como revisor no #253, no #242, no #259, no #257, no #258 e no #250. O #189 está aprovado, só atrás da `main`.
- **Trabalho sem aprovação: esgotado.** O que resta da Fase 0 é merge (precisa de aprovação), aceite das correções nas branches do @Lopesloro (depende dele) ou documento que só fecha no fim da Fase 0.
- **Ao voltar:** se o #253 estiver aprovado, mesclar e seguir a ordem do topo da `fila.md`, com `update-branch` entre cada merge. Depois do #257 e do #258, fechar os 23 PRs incluídos e rebasear o #174.

### 13.4 Demonstração das telas, rodando local (07/12)

- **O modo de desenvolvimento do front não sobe na `main`** (`pnpm --filter @plataforma/web dev`). Aparece "Module not found: Can't resolve './api-portal.js'". Com `--webpack`, o erro vira "'./ids.js'".
  - **Causa:** no modo de desenvolvimento, o `packages/shared` aponta para o `src` em TypeScript, cujos imports terminam em `.js`, e o Next não converte esse final para `.ts`.
  - **O #217 (@Lopesloro, aprovado) corrige isso.** Ele entra no Passo 6.
  - O CI não pega o problema porque o E2E roda sobre o build de produção.
- **Como ver as telas hoje:** `pnpm --filter "@plataforma/web..." build` e depois `pnpm --filter @plataforma/web start`, na porta 3005. O build passou, com as 32 rotas e o "checar-cinza" OK.
- **Conferido no navegador, em modo demonstração (dados fictícios):** Hoje, Agenda (dia, semana, por profissional e lista de espera), Pacientes, Financeiro (recebido hoje por forma de pagamento e o que falta receber) e o Portal do paciente (confirmar presença, documentos, dados e direitos). Tudo abriu sem erro.

### 13.5 Redesenho do front: especificação (09/12)

- **Pedido do @Rocafa (07/12):** "está muito feio; faça um front de respeito, profissional, com referências e coisas que outros não têm".
- **Decisões dele:**
  - **liberar cor**, que substitui a ORDEM-001 do cinza e **ainda depende do ok do @Lopesloro**;
  - **protótipo primeiro**: design system novo + 6 telas-chave numa branch própria, fora da `main` durante a Fase 0;
  - **4 diferenciais**: transparência LGPD ("quem acessou meu prontuário" e "levar todos os dados"), Hoje ao vivo (sala de espera e risco de falta), Ajudante ⌘K e Atendimento com IA (revisão obrigatória, CFM 2.454).
- **Referências consultadas em 08/12/2026:** Capterra (SimplePractice × Jane, Cliniko, iClinic), Pabau e Medicina S/A (Feegow). As fontes estão na §3 da especificação.
- **Especificação:** `docs/02-produto/redesenho/2026-12-09-redesenho-front-spec.md`, na branch `front/redesenho-prototipo`.
  - Inclui a paleta com contraste conferido por teste e a regra de que a cor nunca é o único sinal.
  - As travas do cinza viram travas de "só cores da paleta" e de contraste.
  - A "transparência LGPD" e a IA passam pelo Guardião antes de virar produto.
- **Próximo passo:** a aprovação da especificação pelo @Rocafa. Depois, o plano de implementação e o protótipo.

### 13.6 Redesenho do front: especificação aprovada e plano escrito (09/12)

- O @Rocafa **aprovou a especificação** em 09/12.
- **Plano:** `docs/02-produto/redesenho/2026-12-09-redesenho-front-plano.md`, na branch `front/redesenho-prototipo`. São 13 tarefas, cada uma com teste antes do código:
  1. tokens e travas de cor;
  2. componentes base;
  3. estrutura;
  4. risco de falta;
  5. Hoje ao vivo;
  6. Agenda;
  7. Ajudante como barra de comando;
  8. Paciente;
  9. Atendimento com IA;
  10. Financeiro;
  11. Portal e "Quem acessou";
  12. "Seus dados são seus";
  13. E2E e capturas.
- **Decisão do plano:** a correção do modo de desenvolvimento **não** é copiada do #217, porque mexe na API e no `shared`. Para ver as telas, usa-se o build de produção mais o `start`.
- **Próximo passo:** o @Rocafa revisa o plano e escolhe como executar.

## 2026-12-09 — Redesenho do front (protótipo na branch `front/redesenho-prototipo`)

Pedido: "front de respeito, profissional, com referências e coisas que outros não têm". Especificação e plano aprovados em `docs/02-produto/redesenho/`. As 13 tarefas foram executadas inline (TDD), com commit por tarefa. **Não foi para a `main`**: precisa do aval do @Lopesloro e dos sócios.

**O que entrou:** paleta de saúde (marca petróleo, com cores de status) e trava de cores pela paleta no build e no E2E; menu lateral, barra superior (Ctrl K) e modo compacto; tela **Hoje ao vivo** (sala de espera em 4 colunas, risco de falta explicado e sem IA, vaga cancelada sugerida da lista de espera); Agenda com faixa de status; Ajudante como barra de comando; ficha do paciente em 2 colunas com linha do tempo; **atendimento em modo foco** com cronômetro e rascunho de IA (só demonstração, assinatura bloqueada sem "Revisei o rascunho"); Financeiro por forma de pagamento; Portal novo com **"Quem acessou seu prontuário"** (só a função, nunca o nome); "Seus dados são seus" em Mais.

**Verificação final (apps/web):** lint OK, typecheck OK, **479/479** testes de unidade, build com `checar-cores` OK, **E2E completo 235 passam (1 pulado, já existente)**. Capturas novas em `docs/02-produto/telas/`.

**Revisões:**
- `revisor-codigo` (opus): BLOQUEADO → corrigido. Crítico: recarregar a página liberava assinar texto da IA (agora `iaPendenteRevisao` gravado no registro e recusado pela API). Importantes: o rascunho apagava o texto digitado; a atualização de 30 s recarregava o app inteiro; os Recentes do Ajudante passavam entre sessões. Todos corrigidos com teste. 7 menores adiados (ledger).
- `guardiao-lgpd`: APROVADO COM RESSALVAS → R1 a R4 corrigidas (histórico de 120 dias, risco e "Oferecer vaga" só na demonstração; limpeza dos Recentes; rodapé exato; trava de teste para a API real não ter `rascunhoIA` nem `acessosAoProntuario`). C1 a C4 ficam como condição para a API real (RIPD-ia-escriba V1 a V5, log de auditoria imutável para "Quem acessou", consentimento de canal para oferecer vaga, risco de falta sem decisão automatizada).

**Commits:** 17c3f5c..c8b05aa em `front/redesenho-prototipo` (já no remoto).

### 2026-12-09 — Pequenos itens da revisão do redesenho (commit b6b7c15)

Os 7 menores adiados foram corrigidos, cada um com teste: selo de status único (Status antigo removido); contraste testado para os pares que faltavam; cronômetro lido pelo leitor de tela (role="timer"); mesma janela de 120 dias do risco de falta na Hoje e na ficha; espera da sala no fuso da clínica (America/Sao_Paulo enquanto a clínica não tiver o próprio campo de fuso); modo foco sem faixa vazia no celular; recibos recentes com desempate no mesmo dia.

**Verificação:** lint OK, typecheck OK, **495/495** testes de unidade, build com checar-cores OK, **E2E 235 passam (1 pulado, já existente)**.

### 2026-12-09 — Visual profissional nas telas que faltavam (commit 25f2693)

Pedido: "continue fazendo do jeito mais profissional possível". O redesenho tinha coberto 8 telas; as outras (página pública, acesso, Pacientes, Configurações, Mensagens, Relatórios, Ajuda, Documentos, Guias, portal…) ainda tinham bordas grossas e títulos sublinhados.

- **Base comum** em `globals.css`: `cartao`, `cartao-link`, `campo`, `aviso` / `aviso-info` / `aviso-atencao` / `aviso-erro` e `flutuante` — mesma régua da spec (raio 12 px, borda 1 px, sombra leve) aplicada em 25+ telas.
- **Página pública** refeita: recursos, diferenciais e chamada para a demonstração. Teste garante que não há números inventados (regra 6).
- **Acesso** (entrar, esqueci a senha, escolher clínica, convite) em duas colunas com a marca.
- **Pacientes** com avatar de iniciais, idade e contagem; **Configurações** com ícone por seção; **Mensagens** com avatar.

**Verificação:** lint OK, typecheck OK, **502/502** testes de unidade, build com checar-cores OK, **E2E 235 passam (1 pulado, já existente)**, incluindo axe. Capturas atualizadas.

### 2026-12-09 — Acabamento do visual (commit fda606f)

Pedido: "continue fazendo e tudo certinho e profissional". Revisão de computador, celular e tema escuro:

- Menu lateral virou coluna da grade (preso no topo ao rolar); as capturas de página inteira deixaram de sair cortadas, e a captura passa a começar do topo.
- Seletores de Relatórios e da troca de usuário (Mais) no mesmo padrão da Agenda; escolha do documento em cartões; prévia do documento como folha com sombra; caixas de marcar na cor da marca; "Cadastrar guia" no título.
- Tema escuro: o painel da marca (entrar) e a faixa final da página pública usam o tom escuro da marca em vez de um bloco verde claro.
- Celular: telefone não é mais cortado na lista de pacientes; o nome da marca fica numa linha.

**Verificação:** lint OK, typecheck OK, **502/502** testes de unidade, build com checar-cores OK, **E2E 235 passam (1 pulado, já existente)**. Capturas atualizadas.
