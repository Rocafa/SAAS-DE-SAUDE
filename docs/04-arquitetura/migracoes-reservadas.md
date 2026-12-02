# Migrações reservadas

> **Regra:** antes de criar um arquivo em `apps/api/db/migrations/`, reserve o número aqui (commit na `main` ou no próprio PR).
> O `scripts/migrate.mjs` aplica todo arquivo ausente de `schema_migrations`, em ordem de nome, sem exigir sequência contígua.
> Por isso a ordem de merge não quebra o banco, mas **dois arquivos com o mesmo número** confundem a leitura e a revisão.

Conferido em 02/12/2026 contra todas as branches abertas (`git diff --diff-filter=A origin/main...<branch> -- apps/api/db/migrations`).

## Na `main`

| Faixa | Situação |
|---|---|
| 0001–0065 | Aplicadas (última: `0065_identidade_dois_fatores.sql`, Better Auth PR 2) |

## Reservadas por PR aberto

| Número | Arquivo | Branch / PR |
|---|---|---|
| 0066 | `0066_sessao_mfa_sem_clinica.sql` | `eng/better-auth-equipe` (#155) |
| 0067 | `0067_convites_da_equipe.sql` | `eng/better-auth-convites` (#156) |
| 0068 | `0068_recuperacao_pelo_admin.sql` | `eng/better-auth-recuperacao` (#159) |
| 0069 | `0069_desligamento_e_bloqueio_do_fator.sql` | pilha do login |
| 0070 | `0070_expurgo_da_recuperacao.sql` | pilha do login |
| 0071 | `0071_credencial_de_conta_inativa.sql` | pilha do login |
| 0072 | `0072_conta_expurgada.sql` | pilha do login |
| 0073 | `0073_convite_aceito_no_espelho.sql` | `eng/better-auth-espelho-convite` (#178) |
| 0074 | `0074_registro_no_conselho.sql` | `eng/registro-no-conselho` (#194) |
| 0075 | `0075_registro_congelado_na_assinatura.sql` | `eng/registro-no-conselho` (#194) |
| 0076 | `0076_ativacao_do_fundador.sql` | `eng/ativacao-do-fundador` (#203) |
| 0077 | `0077_recuperacao_pelo_suporte.sql` | `eng/recuperacao-admin-unico` (#199) |
| 0078 | `0078_fundacao_pelo_provisionamento.sql` | pilha do provisionamento |
| 0079 | `0079_expurgo_da_ativacao.sql` | `eng/expurgo-da-ativacao` (#205) |
| 0080 | `0080_papel_do_provisionamento.sql` | `eng/papel-provisionamento` (#207) |
| 0081 | `0081_clinica_sem_fundador_so_pelo_migrator.sql` | `eng/clinica-sem-fundador` (#208) |
| 0082 | `0082_troca_do_admin_unico.sql` | `eng/troca-do-admin-unico` (#239) |
| 0100 | `0100_agenda_grade_bloqueios_feriados.sql` | `eng/agenda-grade-e-bloqueios` (#244) |
| 0101 | `0101_unidades_e_salas.sql` | `eng/unidades-e-salas` (#243) |
| 0102 | `0102_lista_de_espera.sql` | `eng/lista-de-espera-api` (#245) |
| 0103 | `0103_series_recorrentes.sql` | `eng/sessoes-recorrentes` (#247) |

## ⚠️ Colisão a resolver

| Número | Arquivo | Branch / PR | Ação |
|---|---|---|---|
| 0066 | `0066_rls_nas_tabelas_internas_restantes.sql` | `orchestrator-saas-claude-prontidao-producao` (#226) | Renumerar para **0083** antes do merge |

## Livres

| Faixa | Uso |
|---|---|
| 0083 | Reservado para a correção do #226 |
| 0084–0099 | Correções e itens avulsos (reservar linha a linha aqui) |
| 0104–0119 | Agenda e núcleo clínico do M1 (continuação da Trilha B) |
| 0120+ | Próximas features |
