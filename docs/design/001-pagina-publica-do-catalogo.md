---
spec: 001
status: aguardando-aprovacao
artifact: https://claude.ai/artifact/AphT6q5LpmBRMH8ZwKJD2U
---

# Telas: Página pública do catálogo (template do front)

Visual de referência, neutro de propósito: cada cliente recebe o visual dela feito à mão, então estas telas fixam
**estrutura, hierarquia e comportamento**, não a identidade. Fonte Inter, fundo branco, texto quase preto, uma cor de
destaque (ajustável no artifact) usada só no botão do WhatsApp e no atalho ativo.

## Tema por cliente (decisão do Nathan, 03/12)
Estas telas, e as do painel, são o **padrão neutro** (branco, preto e no máximo uma cor neutra). Depois de fazer o
front de cada cliente, o Nathan aplica o design system dela por cima, **inclusive no painel**, para dar continuidade
visual. Por isso o padrão deve ser construído sobre poucos tokens (cores, fonte, raio dos cantos, espaçamento): trocar
o visual = trocar os tokens, sem mexer na estrutura. Ponto para o Tech Lead considerar no plano.

## Telas e estados
| Tela | Estados desenhados |
|---|---|
| Catálogo (celular, 390 px) | padrão com 3 categorias + "Outros serviços"; com e sem foto; preço, "Sob consulta" e "Gratuito"; com e sem duração; nome longo |
| Catálogo sem categorias | lista única, sem atalhos e sem títulos de grupo; contato só com os campos preenchidos (WhatsApp e Instagram) |
| Carregando | esqueleto (nome, atalhos, 4 serviços) |
| Catálogo em montagem | nome, ícone, "Catálogo em montagem", frase, botão do WhatsApp e bloco de contato |
| Fora do ar (sem versão guardada) | "Não foi possível carregar o catálogo agora." + "Tente de novo em instantes." + botão "Tentar de novo" |
| Indisponível (suspensa) | só "Este catálogo está temporariamente indisponível.", sem nome nem contato |
| Não encontrado | "Catálogo não encontrado" + orientação para conferir o link |
| Catálogo no computador (1280 px) | mesma lista em coluna de leitura; contato fixo numa coluna à direita |

Estados sem tela própria (respondidos nas notas do artifact):
- **Prévia:** idêntica ao ativo, sem selo (só `noindex`).
- **API fora com versão guardada:** mostra a última versão, sem aviso.
- **Em montagem sem WhatsApp:** sem o botão; a frase passa a convidar a falar pelos outros contatos.
- **Foto que não carrega:** o cartão vira o cartão sem foto.

## Componentes
- Reutilizados: nenhum (primeira tela pública do produto).
- Novos:
  - **Cabeçalho:** nome do negócio + "Serviços e preços".
  - **Atalhos de categoria:** pílulas de 44 px, fixas no topo ao rolar, rolagem horizontal quando não cabem; a da seção visível fica preenchida com a cor de destaque.
  - **Item de serviço:** nome (quebra linha, sem cortar palavra), descrição inteira, miniatura quadrada de 88 px à direita só quando há foto; embaixo, preço · duração à esquerda e botão "Solicitar" (contorno, 44 px) à direita. Itens separados por linha fina, sem caixa.
  - **Bloco de contato:** botão cheio "Chamar no WhatsApp" + lista com ícone e rótulo (Instagram, Endereço com "Ver no mapa", Horário).
  - **Estado de mensagem:** ícone em quadrado suave, título, frase, ação opcional, centralizado.

## Decisões de interação
- "Outros serviços" entra como **último atalho** quando os atalhos aparecem, para dar acesso direto ao grupo final.
- No celular o contato fica **no fim** da página; no computador vira uma coluna fixa à direita, sempre visível.
- "Solicitar" é secundário (contorno) para não competir com o WhatsApp, que é a ação principal da página. O que ele faz é da spec 002.
- Sem duração, some também o ponto separador; sem descrição, o nome encosta direto no preço.
- Em "Catálogo em montagem" o WhatsApp aparece como botão principal no meio da tela e **não se repete** no bloco de contato abaixo.
- "Fora do ar" ganha o botão "Tentar de novo" (recarrega a página); "Indisponível" e "Não encontrado" não têm ação.
- Alvos de toque com no mínimo 44 px; textos secundários em #52525B (contraste 7,7:1 sobre branco).

## Dúvidas para o Produto
- A regra 6 fala em "2 ou mais categorias visíveis". Com **1 categoria + "Outros serviços"** (dois grupos na tela) os atalhos aparecem? Desenhei contando só categorias de verdade (nesse caso, sem atalhos).
- A página não tem campo de descrição do negócio; o subtítulo fixo "Serviços e preços" basta ou o Nathan quer uma frase por cliente?
