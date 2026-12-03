---
id: 001
titulo: Página pública do catálogo (template do front)
status: aguardando-aprovacao
---

# Página pública do catálogo (template do front)

Base: `docs/produto/visao-e-fluxo-da-cliente.md` · Índice da fase: `docs/specs/000-fase-2-indice.md`

## Conceito
A página que o cliente final abre pelo link da bio ou do WhatsApp para ver os serviços, preços e contato do negócio.
É também a **prévia** que o Nathan manda para vender. Cada cliente tem um projeto próprio na Vercel copiado deste
template, com o visual refeito à mão; esta spec define o **comportamento comum a todas as cópias**, não o visual.
Ela precisa estar sempre de pé (mesmo se a API cair), mostrar só o que está ativo e respeitar o status da cliente.

## Telas envolvidas
- **Catálogo:** nome do negócio, atalhos de categoria, serviços agrupados por categoria e bloco de contato.
- **Catálogo em montagem:** quando não há nenhum serviço para mostrar.
- **Indisponível:** quando a cliente está suspensa.
- **Não encontrado:** quando a cliente configurada no projeto não existe.
- **Fora do ar temporariamente:** quando a API não responde e não há versão guardada.

O botão "Solicitar" de cada serviço aparece nesta spec, mas o que acontece ao tocar nele é a spec 002.

## Regras
1. **Celular primeiro.** A página funciona bem a partir de 360 px de largura; no computador mostra o mesmo conteúdo.
2. **O que aparece:** só categorias ativas e só serviços ativos. Serviço ativo dentro de categoria inativa não aparece.
   Categoria sem nenhum serviço ativo não aparece.
3. **Ordem:** categorias pela ordem definida no painel; serviços pela ordem definida dentro da categoria.
4. **Categoria é opcional.** A profissional pode separar os serviços por categoria ou não usar categoria nenhuma. **Serviço sem categoria** aparece num grupo final chamado "Outros serviços".
   Se só existirem serviços sem categoria, eles aparecem numa lista única, sem título de grupo.
5. **Cada serviço mostra:** nome; descrição, se houver; preço em reais (ex.: "R$ 80,00") ou "Sob consulta" quando
   não houver preço; duração, se houver, no formato "40 min", "1 h" ou "1 h 30 min"; foto, se houver; botão "Solicitar".
   Sem foto, o cartão aparece sem espaço vazio de imagem. Preço zero aparece como "Gratuito".
6. **Atalhos de categoria** no topo quando houver 2 ou mais categorias visíveis; tocar leva à categoria.
7. **Contato:** botão do WhatsApp (abre uma conversa com o negócio, sem mensagem pronta), Instagram, endereço com link
   para o mapa e horário de funcionamento. Campo não preenchido não aparece (nem o rótulo).
8. **Atualização:** mudanças feitas no painel aparecem no site em até 60 s, sem republicar.
9. **Status prévia:** a página abre normalmente pelo link, mas **não pode ser indexada** por buscadores. Sem selo
   ou tarja visível de "prévia", para não atrapalhar a venda. Se o Nathan sentir falta, um selo entra depois.
10. **Status ativo:** a página pode ser indexada. Título da aba e descrição para buscadores e compartilhamento
    usam o nome do negócio (ex.: "Studio Ana · serviços e preços").
11. **Catálogo vazio** (nenhum serviço visível, em prévia ou ativo): em vez da lista, mostra "Catálogo em montagem",
    uma frase curta convidando a chamar no WhatsApp, o botão do WhatsApp e o bloco de contato.
12. **Status suspenso:** a página mostra só "Este catálogo está temporariamente indisponível." Sem serviços, sem
    contato, sem nome do negócio, e não indexável. Volta ao normal em até 60 s depois que o Nathan reativa.
13. **API fora do ar:** a página continua mostrando a **última versão boa** que conseguiu carregar. Uma resposta de
    "suspenso" não é falha: a suspensão vale mesmo que exista versão guardada. Se a cliente for suspensa enquanto a
    API está fora, a página não tem como saber: continua com a última versão boa e passa a mostrar "indisponível" em
    até 60 s depois que a API volta. Manter o site de pé vale mais que suspender na hora, porque a suspensão é manual.
14. **Plano:** nesta spec, Start e Pro veem a mesma página. Diferenças de plano são da spec 006.

## Casos de borda
- **Vazio:** zero serviços, ou só serviços inativos, ou só categorias inativas → "Catálogo em montagem" (regra 11).
  Sem WhatsApp cadastrado → "Catálogo em montagem" sem botão, só com os outros contatos que existirem.
- **Erro:** API fora e sem versão guardada (ex.: logo após publicar) → "Não foi possível carregar o catálogo agora.
  Tente de novo em instantes." Foto que não carrega → cartão sem foto, sem ícone quebrado.
- **Cliente não existe** (identificador errado no projeto) → página "Não encontrado", não indexável.
- **Sem permissão:** não há login nesta página; qualquer pessoa vê o que está ativo. Nada inativo, nenhum dado
  interno (telefone de solicitações, plano, e-mail da cliente) aparece no conteúdo.
- **Muitos itens:** 20 categorias e 150 serviços com foto → a página abre e rola sem travar num celular comum;
  atalhos de categoria continuam utilizáveis (rolam na horizontal se não couberem).
- **Textos longos:** nome de serviço de 80 caracteres ou descrição de 500 → quebram linha, sem sair da tela nem cortar
  palavras pela metade. Descrição aparece inteira.
- **Mudança de status:** ativo → suspenso some em até 60 s (com a API no ar; ver regra 13); suspenso → ativo volta em até 60 s; prévia → ativo passa
  a ser indexável na próxima atualização.

## O que muda
- **Antes:** só existia a API pública e o admin; não havia página para o cliente final.
- **Depois:** existe o template do front, que o Nathan copia por cliente e reveste com o visual dela. Ele consome
  os dados já expostos pela API pública da fase 1.
- **Afeta:** o processo do Nathan (prévia agora é o template com dados de exemplo cadastrados no admin); a spec 002
  (botão "Solicitar"); a spec 006 (onde o Pro mostrará recursos extras).
- O Tech Lead aponta se a API precisa expor algo a mais (ex.: dados para o título da aba) sem mudar as regras acima.

## Fora desta versão
- Fluxo da solicitação (spec 002).
- Destaques, promoções, faixa de aviso (fase 4).
- Busca de serviços, filtro por preço, página individual de cada serviço.
- Imagem de compartilhamento personalizada e página de links para a bio (kit de entrega, fase 3).
- Domínio próprio: configuração manual do Nathan, sem tela.
- Atualização instantânea (fica em até 60 s).

## Pronto quando
- [ ] Com serviços cadastrados, a página mostra categorias e serviços ativos na ordem do painel, com nome, descrição, preço ou "Sob consulta", duração formatada e foto.
- [ ] Serviço inativo, serviço de categoria inativa e categoria sem serviço ativo não aparecem.
- [ ] Serviço sem categoria aparece em "Outros serviços", no fim; se nenhum serviço tiver categoria, aparece uma lista única sem título.
- [ ] Serviço sem foto não deixa espaço vazio; foto com link quebrado não mostra ícone quebrado.
- [ ] Com 2+ categorias aparecem atalhos que levam à categoria; com 1 não aparecem.
- [ ] O bloco de contato mostra só os campos preenchidos; o botão do WhatsApp abre conversa com o número do negócio.
- [ ] Editar um preço no admin aparece no site em até 60 s, sem republicar.
- [ ] Em prévia, a página abre pelo link e está marcada para não ser indexada; em ativo, está indexável e o título da aba tem o nome do negócio.
- [ ] Sem serviços visíveis, aparece "Catálogo em montagem" (em prévia e em ativo), com o botão do WhatsApp só quando houver número cadastrado.
- [ ] Ao suspender a cliente no admin, em até 60 s a página mostra só "temporariamente indisponível", sem nome nem contato, e não indexável; ao reativar, volta em até 60 s. Com a API fora no momento da suspensão, o prazo de 60 s conta a partir da volta da API (regra 13).
- [ ] Com a API fora do ar depois de um carregamento bem-sucedido, a página continua mostrando a última versão.
- [ ] Com a API fora do ar e nada guardado, aparece a mensagem de erro amigável.
- [ ] Identificador de cliente inexistente mostra "Não encontrado".
- [ ] Em 360 px de largura, nada sai da tela, inclusive com nome de 80 e descrição de 500 caracteres.
- [ ] Com 20 categorias e 150 serviços com foto, a página abre e rola sem travar num celular comum.

## Histórico
- 2026-12-03: criada
- 2026-12-03: Nathan confirmou categoria opcional, "Gratuito" para preço zero, prévia sem selo e suspensa sem nome nem contato
