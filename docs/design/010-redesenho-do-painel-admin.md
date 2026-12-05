---
spec: 010
status: aguardando-aprovacao   # rascunho | aguardando-aprovacao | aprovado
artifact: https://claude.ai/artifact/AphT6q5LpmBRMH8ZwKJD2U
---

# Telas: Redesenho do painel admin · navegação por seções e cadastro rápido de produtos

Página **"010 · Admin"** do mesmo artifact. Mobile first (390 px, a spec exige 360 px sem rolagem lateral) e três telas de computador (1440 px).
Tokens de `_linguagem-visual.md`; ação principal `#18181B`. Estrutura e acabamento das referências 4 e 5 (menu com item ativo em
destaque, cartões brancos arredondados sobre cinza-claro, busca no topo, pílulas, muito respiro), sem copiar marca nem cor.

## Telas e estados
Arquivos `Admin010-<Nome>.dc.html`.

| # | Tela | Estados desenhados |
|---|---|---|
| 1 | Clientes (celular) | lista com busca, nova cliente no topo; linha com nome, endereço, tipo, situação e plano; nome de 80 caracteres cortado com reticências; prévia e suspensa |
| 2 | Clientes vazio | "Nenhuma cliente ainda" + "Nova cliente" |
| 3 | Clientes · busca sem resultado | "Nada encontrado para “padaria”" + "Limpar busca" |
| 4 | Cliente não encontrada | "Cliente não encontrada" + "Voltar para clientes" |
| 5 | Nova cliente | formulário próprio, tipo obrigatório sem opção pré-marcada, "Criar cliente" fixo |
| 6 | Cliente · Catálogo | cabeçalho com voltar, nome, tipo, situação, plano, "Ver site"; busca + "Novo produto" no topo; "Categorias" e "Ordenar"; produtos por categoria com miniatura (ou marcador tracejado de "sem foto"), nome longo cortado, preço ou "Sob consulta", interruptor Visível; item "Oculto"; "+ Produto aqui" em cada grupo; categoria desativada com aviso; aviso flutuante "Produto oculto do site"; 4 abas fixas embaixo |
| 7 | Catálogo vazio | "Nenhum produto ainda" + "Cadastrar o primeiro produto" |
| 8 | Catálogo · busca sem resultado | "Nada encontrado para “torta”" + "Limpar busca" |
| 9 | Novo produto (tela cheia) | foto grande no topo (vazia, tirar foto ou galeria), nome com foco, descrição, formas de venda da 008 ("Unidade" pronta, lixeira desativada, "Adicionar forma de venda (1 de 5)"), categoria com "+ Nova categoria", Visível ligado; rodapé fixo "Salvar e cadastrar outro" e "Salvar"; estado mostrado: logo depois de "Salvar e cadastrar outro" (aviso "Salvo. No site em até 1 minuto.", formulário em branco, categoria mantida) |
| 10 | Produto · erros | erro de foto no próprio campo (resto mantido), nome vazio, preço vazio, "+ Nova categoria" com nome repetido (sem fechar o produto); formulário não limpa |
| 11 | Alterações não salvas | folha "Descartar alterações?" com "Continuar editando" e "Descartar" sobre o produto em edição (só "Salvar") |
| 12 | Categorias | criar, renomear no nome (campo em edição com "Cancelar" e "Salvar nome"), setas ↑↓ (desativadas nas pontas), interruptor "No site", categoria desativada, categoria sem produtos, apagar |
| 13 | Dados e regras | dados do negócio e regras de venda (008: atacado pelo valor do pedido, pedido mínimo), cada um com o próprio "Salvar"; aviso "Salvo. No site em até 1 minuto." |
| 14 | Publicação e plano | publicação e acesso, plano, status, tipo do catálogo (em prévia) e, separado no fim, cartão "Excluir cliente" |
| 15 | Excluir cliente | folha com campo "Digite o nome da cliente para confirmar"; botão desativado até o nome ficar igual |
| 16 | Pedidos (Produtos) | busca, lista com código, nome, itens, total, status; selo de pendentes na aba |
| 17 | Solicitações vazio (Serviços) | vocabulário da 007 na aba e no título; estado vazio |
| 18 | Computador · Clientes | menu lateral com item ativo, busca em pílula no topo, tabela em cartão |
| 19 | Computador · Cliente · Catálogo | menu lateral da cliente (voltar, nome e pílulas, 4 seções, Ver site, conta); setas ↑↓ visíveis em cada linha; "Novo produto" no topo |
| 20 | Computador · painel do serviço | lista única (cliente de Serviços sem categorias) com o item aberto destacado; painel ao lado com foto, "Trocar foto", "Remover foto" e "arraste outra foto", duração, categoria ("Sem categoria" / "+ Nova categoria"), Visível, "Excluir serviço" discreto separado de "Salvar"; aviso "Não foi possível salvar. Tente de novo." com os dados mantidos |

Estados sem tela própria (nota no artifact): interruptor Visível com falha (volta e avisa); arrastar mais de um arquivo (usa
o primeiro); modo "Ordenar" do celular; confirmação de excluir produto (mesma folha da 004); confirmações de publicar, suspender,
trocar plano e tipo (telas da 003, 006 e 007); suspensa (tudo só leitura, padrão da 006).

## Componentes
- Reutilizados: cartões e pílulas (004), interruptor, seletor segmentado "Valor / Sob consulta", cartão de opção (007), cartão de forma de venda e etiqueta "Principal" (008), setas ↑↓ das categorias, folha de confirmação, aviso flutuante escuro, campo de foto (004, agora grande), tabela e menu lateral do computador.
- Novos: **cabeçalho da cliente** (voltar, nome, tipo, situação, plano, Ver site), **barra de 4 abas embaixo** (celular), **menu lateral da cliente** (computador), **linha de produto com interruptor Visível**, **cabeçalho de grupo com "+ Produto aqui"**, **área de foto grande** (arrastar, tirar foto, trocar, remover), **campo de nova categoria dentro do produto**, **rodapé com dois botões** ("Salvar e cadastrar outro" + "Salvar"), **cartão "Excluir cliente"** separado, **painel lateral do produto** (computador).

## Decisões de interação
- Seções por abas fixas embaixo no celular (alcance do polegar) e menu lateral no computador; cada uma com endereço próprio. Rótulos curtos nas abas ("Dados", "Publicação"); o título da página usa o nome completo da spec ("Dados e regras", "Publicação e plano").
- "Novo produto" e a busca ficam presos no topo do Catálogo; "+ Produto aqui" abre o produto com a categoria escolhida.
- Ordem por setas ↑↓. No celular, "Ordenar" troca o interruptor das linhas pelas setas (evita 5 controles numa linha de 358 px); no computador as setas ficam sempre na linha. Categorias têm as próprias setas.
- Produto novo: tela cheia no celular, com os dois botões fixos no rodapé; "Salvar e cadastrar outro" mostra o aviso, deixa o formulário em branco com a mesma categoria e o cursor em Nome. Editar: só "Salvar".
- Foto: a área inteira é o botão (toque abre câmera ou galeria; no computador também arrasta). Com foto, aparecem "Trocar foto" e "Remover foto" como botões.
- Categoria: "+ Nova categoria" é a última opção do campo; abre nome, "Cancelar" e "Criar categoria" dentro do mesmo cartão. Nome repetido mostra o erro ali, sem fechar o produto.
- Erros no próprio campo, borda vermelha de 2 px e ícone (não só cor); a rolagem vai ao primeiro erro; nada é salvo.
- "Excluir produto" é texto discreto no fim do formulário (no celular, abaixo de Visível); "Excluir cliente" fica num cartão à parte, depois de um espaço, e exige digitar o nome.
- Renomear categoria: o nome é um campo; ao editar aparecem "Cancelar" e "Salvar nome" (não salva sozinho ao sair).
- Aviso flutuante escuro no padrão da 004, acima da barra de abas.

## Dúvidas para o Produto
1. **Campos de "Nova cliente".** Não tenho a lista exata de hoje. Desenhei nome do negócio, endereço do site, e-mail da cliente e tipo. Confirmar a lista (e se plano entra aqui) e os textos de ajuda ("só letras minúsculas, números e hífen" é suposição minha).
2. **Textos exatos das mensagens de 003 a 008.** Usei, como provisórios, "Informe o nome do produto.", "Informe o valor ou escolha “Sob consulta”.", "Já existe uma categoria com esse nome.", "Não foi possível enviar a foto. Escolha outra imagem." e "Categoria desativada: não aparece no site.". A spec manda manter os textos de hoje; o dev deve trocar pelos oficiais (004 regras 9, 11 e 14).
3. **Modo "Ordenar" do celular.** A spec pede setas nos produtos, mas não diz como convivem com o interruptor numa linha estreita. Propus o botão "Ordenar" (padrão da 004). Aceita, ou prefere setas sempre visíveis?
4. **Estados do pedido.** Usei "Pendente" e "Concluído" nas telas de pedidos; confirmar os três estados reais da 005.
5. **Estado vazio de Serviços.** A spec diz "Nenhum pedido ainda"; no tipo Serviços usei "Nenhuma solicitação ainda" pelo vocabulário da 007. Confirmar.
6. **Tipo do catálogo depois de publicar.** Desenhei a frase "Em prévia, o tipo muda na hora… Depois de publicar, fica travado." como paráfrase da 007 (regra 3); trocar pela frase oficial.
7. **Consequência de excluir cliente.** O texto "Apaga a cliente, o catálogo e os pedidos. Não dá para desfazer." é meu; a spec só define a confirmação pelo nome. Confirmar o que a exclusão apaga de fato.
8. **Formatos e tamanho da foto.** A dica de foto não cita formatos nem limite porque a 004 (regra 14) define; confirmar se a dica deve repeti-los.
9. **Pedidos no administrador.** A spec move "pedidos recentes" para a seção; mantive a lista da 009 (busca, itens, total). Detalhe do pedido e "Ver mais" não foram redesenhados (ficam como nas telas 005 e 009).
