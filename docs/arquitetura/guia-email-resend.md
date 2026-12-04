# Guia: configurar o envio de e-mails (Resend + mail.nathannolacio.dev)

Para o Nathan. Leva uns 20 minutos mais a espera do DNS. Sem isso, o sistema funciona, mas os e-mails (convite,
redefinir senha, troca de e-mail) só aparecem no log da Vercel. Enquanto isso, use "Copiar link do convite" no admin.

Decisões: ADR-005 (`docs/decisoes/005-envio-de-email-pelo-resend.md`). **Não escreva seu Gmail, a chave nem nenhum
segredo em arquivo do repositório**: só nas variáveis da Vercel.

## 1. Criar a conta no Resend
1. Acesse https://resend.com e crie a conta (o plano gratuito basta: 3.000 e-mails/mês, 100/dia).
2. Ative a verificação em duas etapas da conta.

## 2. Adicionar o domínio de envio
1. No Resend: **Domains → Add Domain**.
2. Nome: `mail.nathannolacio.dev` (um subdomínio só para e-mail, para não afetar o domínio principal).
3. Região: **São Paulo (sa-east-1)**, se aparecer; senão, a padrão.
4. O Resend mostra uma lista de registros DNS. **Copie os valores exatamente da tela do Resend**; os daqui são só
   o formato esperado:

| Para que serve | Tipo | Nome (host) | Valor (exemplo do formato) |
|---|---|---|---|
| DKIM (assinatura) | TXT | `resend._domainkey.mail` | `p=MIGfMA0GCSq...` (chave longa que o Resend mostra) |
| SPF (quem pode enviar) | TXT | `send.mail` | `v=spf1 include:amazonses.com ~all` |
| Retorno de bounces | MX | `send.mail` | `feedback-smtp.sa-east-1.amazonses.com`, prioridade 10 |
| DMARC (política) | TXT | `_dmarc.mail` | `v=DMARC1; p=none; rua=mailto:<seu e-mail>` |

- Os nomes acima são relativos a `nathannolacio.dev`. Se o painel do seu DNS pedir o nome completo, use
  `resend._domainkey.mail.nathannolacio.dev`, e assim por diante.
- O DMARC não é obrigatório para o Resend verificar, mas Gmail e Outlook entregam melhor com ele. Comece com
  `p=none`; depois de algumas semanas sem problemas, pode passar para `p=quarantine`.

## 3. Criar os registros no DNS
1. Abra o painel onde o `nathannolacio.dev` está (se o domínio estiver na Vercel: **Vercel → Domains →
   nathannolacio.dev → DNS Records**; se estiver em outro registrador, no painel dele).
2. Crie cada registro da tabela, com os valores do Resend.
3. Volte ao Resend e clique em **Verify DNS Records**. Pode levar de minutos a algumas horas. Espere todos ficarem
   "Verified".

## 4. Criar a chave da API
1. Resend: **API Keys → Create API Key**.
2. Nome: `cardapios-core-producao`; permissão **Sending access**; domínio `mail.nathannolacio.dev`.
3. Copie a chave (`re_...`). Ela só aparece uma vez.

## 5. Colocar as variáveis na Vercel
**Vercel → projeto do core → Settings → Environment Variables.** Marque o ambiente indicado.

| Variável | Valor | Ambientes |
|---|---|---|
| `RESEND_API_KEY` | a chave `re_...` | Production (no Preview, só se quiser testar envio real) |
| `EMAIL_REMETENTE` | `Cardápios <nao-responda@mail.nathannolacio.dev>` | Production e Preview |
| `EMAIL_RESPOSTA` | seu Gmail (recebe as respostas e aparece como suporte no painel) | Production e Preview |
| `SUPORTE_WHATSAPP` | seu WhatsApp só com dígitos, com 55 (ex.: `5511999999999`) | Production e Preview |
| `CRON_SECRET` | um texto aleatório: `openssl rand -base64 32` | Production |

Depois de salvar, faça um **Redeploy** do último deploy de produção para as variáveis valerem.

Sem `RESEND_API_KEY` no Preview, os e-mails de teste vão só para o log (é o esperado).

## 6. Testar
1. No admin, crie uma cliente de teste com **o seu próprio e-mail** (outro que não seja o do admin, ex.: um alias
   `seunome+teste@gmail.com`), em prévia.
2. Clique em **Publicar** e confirme.
3. O convite deve chegar em até 1 minuto. Confira:
   - remetente `nao-responda@mail.nathannolacio.dev`;
   - no Gmail, "Mostrar original": SPF, DKIM e DMARC como **PASS**;
   - responder ao e-mail vai para o seu Gmail.
4. Abra o link, crie a senha, aceite os termos, saia e use **Esqueci a senha**: o e-mail de redefinição deve chegar.
5. No Resend, **Emails** mostra cada envio e se foi entregue.
6. Se não chegar: veja o spam; no Resend, o log do envio; na Vercel, **Logs** filtrando por `email`. Se o domínio
   não estiver verificado, o Resend recusa o envio e o admin mostra "Não foi possível enviar o e-mail".
7. Apague a cliente de teste depois.

## Quando o produto ganhar nome
Repita os passos 2–4 com o domínio novo e troque `EMAIL_REMETENTE`. Nenhum código muda.
