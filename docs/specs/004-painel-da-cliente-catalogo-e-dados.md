---
id: 004
titulo: Painel da cliente · catálogo e dados do negócio
status: aprovada
---

# Painel da cliente · catálogo e dados do negócio

Base: `docs/produto/visao-e-fluxo-da-cliente.md` · Índice: `docs/specs/000-fase-2-indice.md` · Relacionadas: `001` (o que o site mostra), `003` (acesso e casca do painel)

## Conceito
Depois da publicação, a própria cliente cadastra e mantém os serviços, preços, fotos e contatos, sem pedir nada ao
Nathan. Essa é a promessa do produto ("você edita tudo sozinha"). A cliente usa quase sempre o celular, entre um
atendimento e outro, então cada edição precisa ser rápida e funcionar com uma mão. O que ela salva aparece no site em
até 60 s (001, regra 8).

## Telas envolvidas
- **Catálogo:** serviços agrupados por categoria, na ordem do site. Mostra quais estão desativados, tem "Novo serviço"
  e o acesso às categorias.
- **Serviço (novo / editar):** nome, descrição, preço ou "Sob consulta", duração, foto, categoria, ativo e apagar.
- **Categorias:** lista com criar, renomear, mudar a ordem, ativar/desativar e apagar.
- **Dados do negócio:** nome, WhatsApp, Instagram, endereço, link do mapa e horário.

Ficam na casca da 003 (itens "Catálogo" e "Dados do negócio" do menu, que deixam de mostrar "Em breve").

## Regras

### Geral
1. **Isolamento:** a cliente só vê e altera o catálogo e os dados do próprio negócio.
2. **Salvar:** cada formulário tem "Salvar". Depois de salvar aparece "Salvo. No site em até 1 minuto." Sair com
   alterações não salvas pede confirmação.
3. **Celular primeiro:** tudo funciona a partir de 360 px, com o teclado aberto e a foto tirada na hora pela câmera.
4. **Edição ao mesmo tempo pelo Nathan no admin:** vale o último que salvou. O admin continua podendo editar tudo,
   para suporte.

### Dados do negócio
5. **A cliente pode mudar:** nome do negócio (2 a 80 caracteres); WhatsApp (celular com DDD; aceita espaços,
   parênteses e traço); Instagram (aceita "@usuario", "usuario" ou o link do perfil e guarda só o usuário); endereço
   (até 200); link do mapa (precisa começar com "https://"); horário (texto livre, até 200, ex.: "Seg a sex, 9h às 18h").
   Só o nome é obrigatório.
6. **A cliente não pode mudar:** o endereço do site, o plano, o status e o e-mail de acesso. Eles aparecem como
   informação, com "Para mudar, fale com o suporte" (o e-mail segue a regra 12 da 003).
7. **Apagar o WhatsApp:** é permitido, depois do aviso "Sem WhatsApp, o botão Solicitar some do seu site." (002,
   regra 10). **Proposta (confirmar com o Nathan).**

### Categorias
8. **Opcionais:** a cliente pode ter zero categorias. Sem nenhuma, os serviços aparecem numa lista única (001, regra 4).
9. **Criar e renomear:** nome de 1 a 60 caracteres, sem repetir outro nome do mesmo negócio (sem diferenciar
   maiúsculas). **Proposta (confirmar com o Nathan).**
10. **Ordem:** a cliente muda a posição de cada categoria; o site segue essa ordem.
11. **Desativar:** a categoria e todos os serviços dela somem do site, mas os serviços continuam ativos no painel e
    voltam junto quando a categoria for reativada. O painel mostra "Categoria desativada: nenhum destes serviços
    aparece no site".
12. **Apagar:** pede confirmação com "Os N serviços desta categoria ficarão sem categoria e aparecerão em Outros
    serviços." Os serviços não são apagados. **Proposta (confirmar com o Nathan).**

### Serviços
13. **Campos:** nome (obrigatório, 2 a 80); descrição (opcional, até 500); preço em reais de R$ 0,00 a R$ 99.999,99
    ou a opção "Sob consulta" (preço zero aparece como "Gratuito" no site); duração opcional em horas e minutos, de
    5 min a 12 h, de 5 em 5 min; categoria opcional ("Sem categoria"); ativo (padrão: sim).
14. **Foto:** uma por serviço, opcional. Aceita JPG, PNG, WebP e HEIC (foto do iPhone) de até 10 MB; a imagem é
    reduzida antes de ir para o site. Arquivo maior ou de outro tipo é recusado com "Use uma foto JPG, PNG ou HEIC de
    até 10 MB." Dá para trocar e remover. **Proposta (confirmar com o Nathan).**
15. **Ordem:** a cliente muda a posição do serviço dentro da categoria. Serviço novo ou que mudou de categoria entra
    no fim dela.
16. **Desativar:** o serviço some do site e continua no painel, marcado "Desativado".
17. **Apagar:** com confirmação, apaga o serviço e a foto, sem volta. Pedidos antigos desse serviço continuam com o
    nome do jeito que era (002, regra 5).
18. **Sem limite de quantidade** de serviços e categorias (os dois planos têm "ilimitados").

## Casos de borda
- **Vazio:** catálogo sem serviços mostra "Você ainda não cadastrou serviços. Enquanto isso, seu site mostra
  Catálogo em montagem." e o botão "Novo serviço". Categoria sem serviços mostra "Nenhum serviço nesta categoria".
- **Erro:** falha ao salvar → "Não foi possível salvar. Tente de novo.", sem perder o que foi digitado. Falha no envio
  da foto → o serviço pode ser salvo sem foto e a mensagem diz isso. Sem internet → mesmo aviso. Campos inválidos →
  mensagem no próprio campo.
- **Sem permissão:** abrir pelo endereço um serviço ou categoria de outro negócio → "Não encontrado". Sessão expirada
  ao salvar → vai para Entrar e, ao voltar, o formulário precisa ser refeito (aceito nesta versão).
- **Muitos itens:** 50 categorias e 300 serviços → o catálogo abre e rola no celular sem travar; há um filtro por
  categoria no topo. Mudar a ordem de um item continua possível sem arrastar pela lista inteira.
- **Foto enorme:** foto de 9 MB tirada pela câmera → vai e aparece no site em tamanho leve.
- **Nome duplicado de serviço:** permitido (ex.: "Escova" em duas categorias).
- **Cliente suspensa ou de volta à prévia:** segue a 006 e a 003 (regra 24).

## O que muda
- **Antes:** só o Nathan editava dados, categorias e serviços, pelo admin.
- **Depois:** a cliente faz o mesmo pelo painel, com as mesmas regras de dados que o site já usa. O admin continua igual.
- **Afeta:** 001 (o site reflete as edições dela); 002 (sem WhatsApp, sem "Solicitar"); 003 (preenche a casca);
  006 (cliente suspensa).

## Fora desta versão
- Mais de uma foto por serviço, galeria, vídeo, foto de capa ou logo do negócio (o visual é do front feito pelo Nathan).
- Duplicar serviço, editar vários de uma vez, importar planilha.
- Busca por texto no painel (há só o filtro por categoria).
- Histórico de alterações e desfazer.
- Variações de serviço (ex.: cabelo curto/longo com preços diferentes): por enquanto, um serviço por variação.
- Promoções, destaques e faixa de aviso (fase 4).
- Trocar o endereço do site, o e-mail ou o plano pelo painel.

## Pronto quando
- [ ] A cliente edita nome, WhatsApp, Instagram, endereço, link do mapa e horário, e o site mostra a mudança em até 60 s.
- [ ] Endereço do site, plano, status e e-mail aparecem só como leitura.
- [ ] Instagram digitado como "@ana", "ana" ou link do perfil fica salvo como o mesmo usuário.
- [ ] Apagar o WhatsApp mostra o aviso; ao confirmar, o "Solicitar" some do site.
- [ ] Ela cria, renomeia e reordena categorias, e o site segue a nova ordem; nome repetido é recusado.
- [ ] Desativar uma categoria tira ela e os serviços dela do site; reativar traz tudo de volta.
- [ ] Apagar uma categoria pede confirmação com a contagem; os serviços vão para "Outros serviços" no site.
- [ ] Ela cria um serviço com preço, um "Sob consulta", um com preço zero ("Gratuito" no site) e um sem categoria.
- [ ] A duração aceita de 5 min a 12 h e aparece formatada no site.
- [ ] Foto JPG, PNG e HEIC de até 10 MB é aceita, inclusive tirada na hora pela câmera; arquivo de 11 MB ou PDF é recusado com a mensagem.
- [ ] Trocar e remover a foto reflete no site.
- [ ] Reordenar serviços dentro da categoria muda a ordem no site; serviço movido de categoria entra no fim dela.
- [ ] Desativar um serviço tira ele do site e mantém no painel como "Desativado".
- [ ] Apagar um serviço pede confirmação; pedidos antigos dele continuam com o nome original.
- [ ] Sair com alterações não salvas pede confirmação.
- [ ] Abrir pelo endereço um serviço de outro negócio mostra "Não encontrado".
- [ ] Com 50 categorias e 300 serviços, o painel abre e rola no celular e o filtro por categoria funciona.
- [ ] Tudo funciona em 360 px de largura com o teclado aberto.

## Perguntas abertas para o Nathan
1. Apagar o WhatsApp é permitido com aviso (regra 7)?
2. Nome de categoria de 1 a 60 caracteres e sem repetir (regra 9)?
3. Apagar categoria mantém os serviços, que ficam sem categoria (regra 12)?
4. Foto em JPG, PNG, WebP ou HEIC, até 10 MB, reduzida automaticamente (regra 14)?

## Histórico
- 2026-12-04: criada
- 2026-12-04: aprovada pelo Nathan, com as propostas como estão
- 2026-12-04: Nathan revisou e aprovou as propostas; no piloto o admin mantém as regras de validação antigas (unificar na fase 3)
