# Decisões tomadas sem o Nathan (revisar)

O Nathan estava fora; o time seguiu com estas decisões para não parar. Cada uma pode ser revertida.

## Produto e telas (specs 001 e 002)
- **Telas do PR #9 usadas antes da aprovação formal.** Motivo: o plano e as tasks dependem delas; ajustes visuais depois são baratos (ver ADR-002).
- **Com 1 categoria + "Outros serviços" não há atalhos de categoria** (contam só categorias de verdade). Motivo: foi o que o design desenhou; com dois grupos curtos os atalhos ajudam pouco.
- **Subtítulo fixo "Serviços e preços"**, sem frase por cliente. Motivo: não existe campo de descrição do negócio e criar um muda o escopo.
- **"Outros serviços" é o último atalho quando os atalhos aparecem.** Motivo: escolha do design; dá acesso direto ao grupo final.

## Técnicas
- **Template em `template/` neste repositório** (ADR-001). Motivo: as sessões só acessam este repositório e o contrato com a API fica testado junto.
- **Cache de 30 s no template e 30 s na CDN da API** (antes 60 s na API) (ADR-003). Motivo: somados, cabem nos 60 s da spec.
- **Pedido sem serviço deixa de ser aceito pela API** (`servicoId` obrigatório). Motivo: a 002 tira pedido geral do escopo e a regra 14 exige serviço visível.
- **API recusa pedido de cliente sem WhatsApp.** Motivo: defesa da regra 10; o front já esconde "Solicitar".
- **Envio da solicitação direto do navegador para o core** (ADR-004). Motivo: o anti-spam por rede precisa do IP real.
- **"Concordo" volta a ser pedido se o nome do negócio mudar** (a versão do aviso inclui o nome). Motivo: o aviso nomeia o responsável pelos dados.
- **Foto com `<img>` simples e lazy loading**, sem otimização de imagem do Next. Motivo: evita configurar domínios por cliente; revisitar se ficar lento.

## Specs 003 a 006 (plano `docs/arquitetura/003-006-acesso-painel-e-planos.md`)

### Respostas provisórias às "Dúvidas para o Produto" dos docs de design
- **Para onde vão as respostas dos e-mails (003):** para o seu Gmail, via reply-to (`EMAIL_RESPOSTA`, só na Vercel). O remetente continua `nao-responda@mail.nathannolacio.dev` e o rodapé "Dúvidas? É só responder este e-mail" fica, porque a resposta chega de fato. Sugestão para depois: trocar "nao-responda" por "contato".
- **"Voltar para prévia" no admin (003):** fica, como desenhado (a spec 003 regra 24 trata esse caso).
- **Ordem dos serviços dentro da categoria (004):** é editável (spec 004 regra 15), com as mesmas setas ↑↓ das categorias.
- **Link "Organizar em categorias" no catálogo vazio (004):** aparece, como desenhado (categoria é opcional, mas pode vir antes do primeiro serviço).
- **Selo conta "pendentes" ou "pendentes não abertas" (005):** pendentes, como diz a spec 005 regra 6. O "ponto de novo" por item fica fora (precisaria guardar o que já foi aberto); a pílula "Pendente" já destaca.
- **Detalhe do pedido com "serviços e total" (005):** o pedido tem um serviço só (002); o detalhe mostra o serviço e o preço atual dele, se ainda existir, sem "total".
- **Suspensa muda a situação das solicitações? (006):** não. Tudo só leitura, como você decidiu em 04/12 e o design desenhou.
- **Texto de venda do Pro (006):** usamos o rascunho do design. Precisa da sua revisão.
- **"Painel indisponível" × suspensão (006):** a suspensa entra e vê o aviso (006); a tela "Painel indisponível" é só para a cliente em prévia (003 r24).

### Técnicas
- **Envio de e-mail pelo Resend via REST, com modo "só log" sem chave** (ADR-005). Passo a passo seu em `docs/arquitetura/guia-email-resend.md`.
- **O mesmo `EMAIL_RESPOSTA` é o reply-to e o e-mail de suporte mostrado no painel; WhatsApp do suporte em `SUPORTE_WHATSAPP`.** Motivo: 006 r15 (contato único) sem criar tela de configuração.
- **Convite com tabela própria e validade de 7 dias; recuperação de senha pelo Better Auth (1 hora).** Motivo: as validades são diferentes e o "Copiar link" precisa do link guardado. O token do convite fica no banco em texto, como o Better Auth faz com o de redefinição.
- **A conta da cliente é criada na publicação**, sem senha; o login só funciona depois de criar a senha pelo convite.
- **Limite de 5 senhas erradas por e-mail e de 3 e-mails de recuperação por hora em tabelas próprias** (o limitador do Better Auth é por IP).
- **Tenant da cliente vem só da sessão; só leitura da suspensa garantido no servidor** (ADR-006).
- **Retenção de 12 meses por Vercel Cron diário com `CRON_SECRET`** (ADR-007).
- **Fotos reduzidas no navegador (1600 px, JPEG) antes do envio; o servidor aceita até 2 MB** (ADR-008). HEIC funciona no iPhone (o seletor já converte); num PC que não abra HEIC aparece a mensagem de formato.
- **"Plano alterado em" grava só a data da última troca**, sem histórico.
- **Página `/termos` com texto provisório**; o texto jurídico é seu.
- **O admin continua com o código atual de catálogo**; as regras novas de validação da 004 valem no painel da cliente. Unificar depois, se fizer falta.
