# ADR-005: E-mail transacional pelo Resend, via REST, com modo "só log" sem chave

- Data: 2026-12-04
- Status: aceita

## Contexto
A fase 2 precisa mandar convite, redefinição de senha e aviso de troca de e-mail. O Nathan decidiu: remetente num
subdomínio de `nathannolacio.dev` verificado no Resend, respostas para o Gmail dele, que não pode aparecer no
repositório (público). Os testes e o dev local não têm chave.

## Decisão
- Um único módulo, `src/lib/email.ts`, envia todos os e-mails com `fetch` para `https://api.resend.com/emails`
  (sem SDK). Lê `RESEND_API_KEY`, `EMAIL_REMETENTE` e `EMAIL_RESPOSTA` (reply-to e e-mail de suporte do painel).
- Sem `RESEND_API_KEY`, o envio só registra no log (destino, assunto, link) e devolve sucesso. Assim dev e testes
  rodam sem rede.
- O envio nunca lança: devolve `{ ok }`. Quem chama decide o que mostrar (ex.: "Não foi possível enviar o e-mail").
- Nenhum e-mail pessoal, chave ou domínio de resposta fica em código ou documento; só em variáveis da Vercel.
- Passo a passo de DNS e variáveis: `docs/arquitetura/guia-email-resend.md`.

## Alternativas consideradas
- SDK `resend`: mais uma dependência para uma chamada HTTP.
- SMTP (nodemailer): mais configuração e pior em funções serverless.
- Enviar pelo Gmail: o Resend não envia em nome de Gmail e a entregabilidade seria ruim.

## Consequências
- Trocar de provedor ou de domínio mexe só em `email.ts` e nas variáveis.
- Em produção sem chave, os e-mails "somem" no log: o guia manda testar o convite antes do primeiro piloto.
