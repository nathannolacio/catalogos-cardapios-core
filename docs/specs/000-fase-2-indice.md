---
id: 000
titulo: Fase 2 · índice das specs
status: aprovada
---

# Fase 2 · índice das specs

Base de produto: `docs/produto/visao-e-fluxo-da-cliente.md` (planos, fluxo da cliente, status e decisões de 03/12).

Objetivo da fase 2, pelo plano estratégico: **template do front com o fluxo completo, painel da cliente com login,
bloqueio dos recursos do Pro e recuperação de senha por e-mail.** Ao fim dela o Nathan consegue montar uma prévia,
publicar, liberar o painel e a cliente passa a cuidar do próprio catálogo sem ele.

O Nathan aprova **uma spec por vez**, nesta ordem.

## Specs

| # | Spec | Escopo (uma linha) | Depende de |
|---|---|---|---|
| 001 | Página pública do catálogo | Template do front: vitrine por categoria, contato, estados prévia, ativo, vazio ("Catálogo em montagem"), suspenso e API fora do ar | Fase 1 |
| 002 | Solicitação pelo WhatsApp | No template: escolher serviço, nome e telefone com aviso de privacidade e "concordo", código #A12, abrir o WhatsApp; o aparelho lembra o cliente | 001 |
| 003 | Publicação e acesso da cliente | No admin, o Nathan publica (confere que os exemplos saíram, muda para ativo) e libera o acesso; e-mail de convite, criar senha, aceite dos termos com data e hora, entrar, sair, recuperar senha | Fase 1 (pode correr em paralelo com 001 e 002) |
| 004 | Painel da cliente: catálogo e dados | A cliente edita os dados do negócio, categorias e serviços (foto, preço, duração, ordem, ativo); categoria é opcional | 003 |
| 005 | Solicitações no painel da cliente | Lista de solicitações, marcar Confirmado ou Não enviou, selo de pendentes | 002, 004 |
| 006 | Planos e suspensão | A visão Pro "Solicitações e clientes" (pedidos agrupados por celular) e o que o Start vê bloqueado e como aparece ("Disponível no Pro"); troca de plano pelo Nathan; cliente suspensa vê aviso de pagamento no painel | 001, 004, 005 |

### Por que essa divisão

- **001 primeiro:** é o que vende (a prévia) e o que o cliente final vê. Sem ela não há piloto. Não depende de login.
- **002 separada da 001:** tem regras próprias de privacidade, consentimento e memória no aparelho; dá para testar a vitrine sem ela.
- **Publicação dentro da 003, não em spec própria:** publicar e liberar o acesso são o mesmo momento no fluxo
  (decisão de 03/12: o acesso só vem depois da publicação). Separar geraria uma spec de dois botões. Apagar os
  exemplos continua sendo pelo admin que já existe; a 003 só exige que a publicação avise se ainda houver serviços.
- **003 pode andar junto com 001 e 002:** não compartilham tela; acelera a fase se houver dois devs.
- **006 por último:** só faz sentido quando existem as telas que serão bloqueadas.

## Fora da fase 2

| Item | Vai para |
|---|---|
| Integração Asaas (cobrança e suspensão automáticas, régua de 3º e 7º dia) | Fase 4 |
| Onboarding guiado / tutorial no primeiro acesso | Fase 4 |
| Números do Pro (visitas, solicitações, confirmados) | Fase 4 |
| Promoções programadas (de/por, selo, datas) | Fase 4 |
| Destaques e faixa de aviso do Pro: vão junto com as promoções | Fase 4 |
| Status "desativada" (prévia que não fechou em 30 dias) e "cancelada"; apagar prévia e fotos. Até lá o Nathan suspende ou apaga à mão. | Fase 3 |
| Página de links para a bio, imagem de compartilhamento, vídeo e PDF de passo a passo (kit de entrega). **Proposta (confirmar com o Nathan)** | Fase 3 (feito à mão nos pilotos), kit em série na fase 5 |
| Mais de um login por negócio | Fora do MVP (decidido: uma conta por negócio) |
| Atualização instantânea do site (hoje até 60 s), login do cliente final, plano anual, agenda | Fora do MVP (já decidido) |

## Histórico
- 2026-12-03: criada
- 2026-12-03: Nathan confirmou destaques e faixa de aviso na fase 4, desativada e cancelada na fase 3, e categoria opcional
- 2026-12-04: a 006 passa a definir também a visão Pro "Solicitações e clientes", o único recurso do Pro na fase 2 (a 005 cobre só a lista por pedido, igual nos dois planos)
