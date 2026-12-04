---
spec: 004
status: aguardando-aprovacao
artifact: https://claude.ai/artifact/AphT6q5LpmBRMH8ZwKJD2U
---

# Telas: Painel da cliente: catálogo e dados

Página **"004 · Catálogo e dados"** do mesmo artifact. Template neutro, como todo o painel.

## Telas e estados
| Tela | Estados desenhados |
|---|---|
| Catálogo (celular) | serviços agrupados por categoria, filtro por categoria, miniatura (tracejada sem foto), serviço "Desativado", categoria desativada com aviso, botão flutuante "Novo serviço" |
| Catálogo vazio | "Você ainda não cadastrou serviços.", aviso de que o site mostra "Catálogo em montagem", "Novo serviço" e "Organizar em categorias (opcional)" |
| Editar serviço | foto (trocar e remover), nome, descrição com contador 41/500, preço "Valor" ou "Sob consulta" (R$ 0,00 vira "Gratuito"), duração em horas e minutos, categoria (com "Sem categoria"), "Mostrar no site", "Apagar serviço", "Salvar" fixo |
| Categorias | ordem com setas ↑↓, liga e desliga, menu com "Renomear" e "Apagar categoria", categoria sem serviços, criar categoria |
| Apagar categoria | folha de confirmação: os serviços ficam sem categoria e vão para "Outros serviços" |
| Dados do negócio | nome, WhatsApp, Instagram, endereço, link do mapa, horário; endereço do site, plano, status e e-mail só leitura ("fale com o suporte"); aviso "Salvo. No site em até 1 minuto." |
| Catálogo no computador | menu lateral (Catálogo, Solicitações com selo, Dados do negócio, Ver meu site, conta) e tabela de serviços |

## Componentes
- Reutilizados: casca do painel (003), cards, pílulas, avisos.
- Novos: linha de serviço com miniatura, seletor de 2 ou 3 opções (segmentado), interruptor, folha de confirmação, aviso flutuante escuro (toast), menu lateral do computador, tabela.

## Decisões de interação
- No celular a navegação é por 3 abas embaixo ("Dados" é o rótulo curto de "Dados do negócio"). No computador vira menu lateral, como na referência Untitled UI.
- A ordem das categorias muda com setas ↑↓, não com arrastar, porque é mais fácil de acertar no celular e é acessível.
- Para a foto, o botão abre a escolha do sistema (câmera ou galeria), sem dois botões separados.
- No formulário, o "Salvar" fica fixo embaixo; "Apagar serviço" fica no fim do formulário, em vermelho.

## Dúvidas para o Produto
- A ordem dos serviços dentro da categoria também é editável? Não desenhei (a spec não pede claramente); se for, reaproveito as setas.
- No catálogo vazio, "Organizar em categorias" é opcional; confirmar se o link deve aparecer antes de existir algum serviço.
