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
