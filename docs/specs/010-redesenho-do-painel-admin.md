---
id: 010
titulo: Redesenho do painel admin · navegação por seções e cadastro rápido de produtos
status: aprovada
---

# Redesenho do painel admin · navegação por seções e cadastro rápido de produtos

Base: pedido do Nathan em 05/12 e mapeamento do fluxo atual (10 pontos de atrito) · Afeta: admin (`/admin`) ·
Respeita sem mudar: 003, 004, 006, 007, 008 · Não depende de: 009.

## Conceito
Hoje o admin é uma página longa por cliente, com tudo empilhado: o cadastro de produtos fica no meio de configurações
que quase nunca mudam, o formulário é apertado e a foto é difícil de achar. O Nathan monta catálogos inteiros por ali,
então o admin precisa ser **profissional, minimalista e com cada função no seu lugar**, e o caminho mais curto tem que
ser o mais usado: **cadastrar produto atrás de produto**. Esta spec define estrutura, navegação e fluxo. A identidade
visual (cores, tipografia, espaçamento) fica para a etapa de UX/UI, a partir das referências que o Nathan enviar.
**Nenhuma regra de negócio muda:** os campos, limites, mensagens e validações continuam os das specs 003 a 008.

## Telas envolvidas
- **Clientes (`/admin`):** lista de clientes com busca; "Nova cliente" abre um formulário próprio, fora da lista.
- **Cliente · cabeçalho fixo:** nome, tipo (Serviços/Produtos), situação (prévia, ativa, suspensa), plano e "Ver site".
  Abaixo, quatro seções, cada uma com endereço próprio:
  - **Catálogo** (abre por padrão): itens agrupados por categoria, busca, "Novo produto" e acesso a "Categorias".
  - **Pedidos** (ou "Solicitações", no tipo Serviços): o que hoje é "pedidos recentes".
  - **Dados e regras:** dados do negócio e, só no tipo Produtos, regras de venda (008).
  - **Publicação e plano:** publicação e acesso (003), plano e status (006), tipo do catálogo (007) e, separado no fim,
    "Excluir cliente".
- **Produto (novo / editar):** painel dedicado, aberto a partir do Catálogo, com foto em destaque.
- **Categorias:** painel aberto a partir do Catálogo, com criar, renomear, ordem, ativar/desativar e apagar.

## Regras

### Navegação
1. **Uma função por seção.** Nenhuma seção mostra configurações de outra. Trocar de seção não exige rolar a página.
2. **Endereço próprio por seção e por produto.** Recarregar a página ou abrir um link copiado volta para a mesma seção
   (e para o mesmo produto aberto). Voltar no navegador volta para a seção anterior.
3. **Catálogo é a seção inicial** ao abrir uma cliente, inclusive logo depois de criá-la.
4. **Cabeçalho da cliente sempre visível** em todas as seções, com "Voltar para clientes".
5. **Vocabulário da 007:** o nome dos itens e da seção de pedidos segue o tipo da cliente (Produto/Serviço,
   Pedidos/Solicitações). Nesta spec, "produto" vale para os dois tipos.

### Lista de clientes
6. **Cada linha mostra:** nome, endereço do site, tipo, situação e plano. Clicar na linha abre a cliente no Catálogo.
7. **Busca** pelo nome ou endereço, ignorando maiúsculas e acentos, sempre visível.
8. **Nova cliente** tem formulário próprio (mesmos campos e validações de hoje, tipo obrigatório pela 007). Ao criar,
   abre a cliente no Catálogo vazio.

### Catálogo
9. **"Novo produto" fica fixo no topo do Catálogo**, sempre ao alcance, sem precisar rolar até o fim da lista.
10. **Cada item da lista mostra:** miniatura da foto (ou um marcador de "sem foto"), nome, preço principal (ou "Sob
    consulta"; no tipo Produtos, o preço da primeira forma de venda) e o interruptor **Visível**. Clicar no item abre
    o produto.
11. **Visível/oculto direto na lista:** o interruptor muda na hora e confirma com o aviso "Produto oculto do site" ou
    "Produto visível no site". Item oculto aparece marcado "Oculto", como o "Desativado" de hoje (004, regra 16).
12. **Busca** pelo nome, como na 007 (regra 12), incluindo os ocultos.
13. **Ordem:** os produtos dentro da categoria e as categorias mudam de posição com setas ↑↓ (como as formas de venda
    da 008). O campo numérico "Ordem" deixa de existir no admin. Produto novo entra no fim da categoria (004, regra 15).
14. **Categoria desativada** aparece na lista com o aviso da 004 (regra 11).

### Cadastro de produto
15. **Painel dedicado:** o produto abre num painel próprio, com espaço para o formulário, sem perder a posição da lista
    ao fechar. No celular ocupa a tela inteira.
16. **Ordem dos campos:** foto (em destaque, no topo), nome, preço (no tipo Produtos, as formas de venda da 008),
    categoria, descrição, duração (só Serviços, 007 regra 7) e Visível.
17. **Foto em destaque:** área grande no topo com prévia da imagem. Aceita **arrastar e soltar** o arquivo, clicar
    para escolher e, no celular, tirar foto na hora. Trocar e remover são botões visíveis, não caixas de marcar.
    Formatos, tamanho, redução e mensagem de erro são os da 004 (regra 14).
18. **Criar categoria sem sair do produto:** o campo categoria tem a opção "+ Nova categoria". Digita-se o nome ali
    mesmo (mesmas regras da 004, regra 9); ao confirmar, a categoria é criada no fim da lista e já fica selecionada.
19. **Produto novo** já vem com Visível ligado e, no tipo Produtos, com a forma "Unidade" (008, regra 2). Cada grupo de
    categoria do Catálogo tem "+ Produto aqui", que abre o produto novo com essa categoria já escolhida.
20. **Dois botões ao criar:** "Salvar" (salva e fecha) e **"Salvar e cadastrar outro"** (salva, avisa e abre o
    formulário em branco, **mantendo só a categoria escolhida** e com o cursor no primeiro campo; as formas de venda
    voltam ao padrão da regra 19). Ao editar, só "Salvar".
21. **Feedback:** depois de salvar aparece o aviso "Salvo. No site em até 1 minuto." (004, regra 2). Erro de validação
    aparece no próprio campo e leva até ele; nada é salvo.
22. **Alterações não salvas:** fechar o painel ou trocar de seção com mudanças pede confirmação (004, regra 2).
23. **Excluir produto** fica separado dos botões de salvar, em posição discreta, e pede confirmação (004, regra 17).

### Categorias
24. **Painel de categorias** com a lista na ordem do site: renomear direto no nome, setas ↑↓, interruptor
    ativar/desativar e apagar com a confirmação da 004 (regra 12). Mesmas regras da 004 (regras 8 a 12).

### Dados e regras, Publicação e plano, Pedidos
25. **Mesmo conteúdo e regras de hoje**, só reorganizado: cada formulário tem o próprio "Salvar" e usa o mesmo aviso
    da regra 21.
26. **Excluir cliente** fica sozinho no fim de "Publicação e plano", visualmente separado, com confirmação que exige
    digitar o nome da cliente.
27. **Ações que mudam a cliente para todos** (publicar, suspender, trocar plano, trocar tipo) pedem confirmação, como
    hoje nas specs 003, 006 e 007.

### Padrão de interação
28. **Mesmos padrões do painel da cliente** (004): interruptor para ligado/desligado, aviso flutuante para "salvo"/erro,
    confirmação em folha para ações sem volta e o mesmo campo de foto. O Nathan vê no admin o que a cliente vê.
29. **Mobile first.** O desenho começa pelo celular (a partir de 360 px), porque a maioria de quem vai gerenciar
    catálogos neste sistema usa o celular. No computador, onde o Nathan cadastra catálogos inteiros, a mesma estrutura
    ganha menu lateral fixo e o painel do produto abre ao lado da lista. No celular, as seções da cliente ficam numa
    barra de abas fácil de alcançar com o polegar, e o painel do produto ocupa a tela inteira com os botões de salvar
    fixos no rodapé.
30. **Referência visual:** a estrutura e o acabamento de `docs/design/referencias/` (painel-ref-1 a 5: menu lateral
    com item ativo destacado, cartões brancos arredondados sobre fundo cinza-claro, números grandes, etiquetas em
    pílula, busca no topo, muito respiro), seguindo os tokens de `docs/design/_linguagem-visual.md`. A UX/UI decide
    cores e detalhes.

## Casos de borda
- **Vazio:** sem clientes, `/admin` mostra "Nenhuma cliente ainda" e o botão "Nova cliente". Catálogo sem produtos
  mostra "Nenhum produto ainda" com "Cadastrar o primeiro produto". Busca sem resultado: "Nada encontrado para
  'texto'" com "Limpar busca". Sem categorias, os produtos aparecem numa lista única (004, regra 8). Seção de pedidos
  sem pedidos: "Nenhum pedido ainda".
- **Erro:** falha ao enviar a foto mostra a mensagem no campo e mantém o resto do formulário preenchido. Falha ao
  salvar mostra "Não foi possível salvar. Tente de novo." e não perde o que foi digitado. Falha no interruptor
  Visível volta ele à posição anterior e avisa. Arrastar mais de um arquivo usa só o primeiro.
- **Sem permissão:** quem não é admin não acessa nenhuma tela do admin (vai para o login, como hoje). Endereço de
  cliente inexistente ou apagada mostra "Cliente não encontrada" com "Voltar para clientes".
- **Muitos itens:** 200 clientes na lista e 500 produtos em 50 categorias carregam sem travar e a busca responde
  enquanto se digita. Nome de produto ou cliente com 80 caracteres não quebra a linha da lista nem o cabeçalho.
- **Cliente suspensa ou em prévia:** o admin continua editando tudo (004, regra 4); o cabeçalho mostra a situação.
- **Edição ao mesmo tempo** pela cliente e pelo Nathan: vale o último que salvou (004, regra 4).
- **Tipo trocado em prévia** (007, regra 3): ao voltar para o Catálogo, vocabulário e campos já seguem o novo tipo.
- **"Salvar e cadastrar outro" com erro:** não limpa o formulário; mostra o erro e mantém tudo.
- **Categoria nova repetida** dentro do produto: mensagem da 004 (regra 9) ali mesmo, sem fechar o produto.

## O que muda
- **Antes:** `/admin` com lista e formulário de nova cliente juntos; `/admin/clientes/[id]` numa página longa com
  tudo empilhado; produto editado em formulário inline fechado; foto como botão nativo no fim; categorias e produtos
  com "Ordem" numérica; "Visível" e "remover foto" como caixas de marcar; retorno "Salvo." em texto pequeno.
- **Depois:** lista de clientes limpa, nova cliente separada; cliente dividida em quatro seções com endereço próprio;
  produto em painel dedicado com foto em destaque, arrastar e soltar, categoria criada na hora e "Salvar e cadastrar
  outro"; visível/oculto direto na lista; ordem por setas; avisos e confirmações no padrão do painel da cliente.
- **Não muda:** painel da cliente, site público, API pública, dados guardados e todas as regras de 003 a 008.

## Fora desta versão
- **Reordenar arrastando** produtos e categorias (as setas resolvem; arrastar fica para quando houver catálogos
  grandes que peçam).
- **Recorte e ajuste da foto** e **várias fotos por produto**.
- **Ações em massa** (ocultar, mover de categoria ou apagar vários de uma vez).
- **Duplicar produto** e **importar por planilha** (008 já lista a planilha como candidata).
- Atalhos de teclado, modo escuro, painel de números/métricas no admin.
- Redesenho do painel da cliente (só o admin muda aqui).

## Pronto quando
- [ ] Abrir uma cliente mostra o cabeçalho (nome, tipo, situação, plano, "Ver site") e as seções Catálogo, Pedidos
      (ou Solicitações), Dados e regras, Publicação e plano; o Catálogo abre por padrão.
- [ ] Cada seção mostra só o seu conteúdo; recarregar a página ou abrir o link copiado volta à mesma seção.
- [ ] Abrir um produto e recarregar a página reabre o mesmo produto.
- [ ] "Novo produto" está visível no topo do Catálogo sem rolar, com 500 produtos cadastrados.
- [ ] A foto pode ser enviada arrastando o arquivo para a área de foto e também clicando; a prévia aparece grande;
      arquivo inválido mostra a mensagem da 004 (regra 14).
- [ ] No campo categoria, "+ Nova categoria" cria a categoria, ela fica selecionada no produto e aparece no fim da
      lista de categorias; nome repetido é recusado ali mesmo.
- [ ] "Salvar e cadastrar outro" salva, mostra o aviso e abre o formulário em branco com a mesma categoria; 5 produtos
      seguidos são cadastrados sem fechar o painel nem rolar a lista.
- [ ] O interruptor Visível na lista oculta/mostra o produto no site (em até 1 minuto) e marca "Oculto" na lista.
- [ ] Produtos e categorias mudam de ordem com ↑↓ e o site segue a nova ordem; não existe mais campo "Ordem" numérico.
- [ ] Fechar o produto com alteração não salva pede confirmação.
- [ ] Excluir produto e excluir cliente ficam separados dos botões de salvar; excluir cliente exige digitar o nome.
- [ ] Todos os campos, limites e mensagens de 007 e 008 continuam iguais (QA repete os "Pronto quando" de formulário
      dessas specs no novo admin, nos dois tipos).
- [ ] Cliente de Serviços: duração aparece, formas de venda e regras de venda não; a seção se chama "Solicitações".
- [ ] Busca na lista de clientes e no Catálogo ignora maiúsculas e acentos e mostra "Nada encontrado" quando vazia.
- [ ] Usuário que não é admin não acessa nenhuma tela do admin.
- [ ] Todas as telas funcionam em 360 px sem rolagem lateral.

## Histórico
- 2026-12-05: criada a partir do pedido do Nathan (painel profissional, funções separadas, interface minimalista,
  foco no cadastro de produtos) e do mapeamento do fluxo atual
- 2026-12-05: respostas do Nathan: referências 4 e 5 recebidas (regra 30); mobile first (regra 29); "Salvar e
  cadastrar outro" mantém só a categoria (regra 20).
- 2026-12-05: aprovada pelo Nathan.
