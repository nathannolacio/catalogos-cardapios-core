# ADR-008: Fotos de serviço reduzidas no navegador antes do envio

- Data: 2026-12-04
- Status: aceita

## Contexto
A 004 pede fotos de até 10 MB (inclusive tiradas na hora no celular e HEIC do iPhone), reduzidas antes de ir para
o site. Server Actions têm limite de corpo e funções serverless pagam por tempo e memória.

## Decisão
- O componente de foto reduz a imagem no navegador (canvas, lado maior 1600 px, JPEG qualidade ~0,8) e envia o
  resultado. Antes de reduzir, recusa arquivo acima de 10 MB ou de tipo fora de JPG/PNG/WebP/HEIC.
- HEIC: o seletor do iPhone já entrega JPEG; se o navegador não conseguir abrir a imagem, mostra "Use uma foto JPG,
  PNG ou HEIC de até 10 MB.".
- O servidor confere de novo: só `image/jpeg|png|webp`, até 2 MB; grava no Blob em `servicos/{tenantId}/`.
- `serverActions.bodySizeLimit` = 3 MB em `next.config.ts`.

## Alternativas consideradas
- Reduzir no servidor com `sharp`: o binário padrão não decodifica HEIC e aumenta o custo da função.
- Upload direto do navegador para o Blob (client upload): resolve tamanho, mas o site receberia a foto pesada.

## Consequências
- Fotos no site ficam leves sem depender da otimização de imagem do Next.
- HEIC fora do iPhone (ex.: arquivo copiado para um PC com Chrome) pode ser recusado; aceito nesta versão.
