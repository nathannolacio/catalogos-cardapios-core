---
spec: 003
status: aprovado
artifact: https://claude.ai/artifact/AphT6q5LpmBRMH8ZwKJD2U
---

# Telas: Publicação e acesso da cliente

Mesmo artifact das specs 001 e 002, página **"003 · Acesso"**. Segue `_linguagem-visual.md`: o painel também é um template neutro (branco, preto e cinzas). O design system de cada cliente troca os tokens depois.

## Telas e estados
| Tela | Estados desenhados |
|---|---|
| Entrar (celular) | e-mail e senha, mostrar senha, erro "E-mail ou senha incorretos.", link "Esqueci a senha", e-mail do suporte |
| Esqueci a senha | e-mail, envio com a mensagem neutra "Se houver uma conta com esse e-mail, enviamos um link." e a validade de 1 hora |
| Criar senha (convite) | passo 1 de 2, e-mail só leitura, senha com regra de 8 caracteres |
| Aceitar termos | passo 2 de 2, link para os termos, caixa "Li e aceito", "Sair" |
| Link inválido | link expirado ou já usado: "Pedir um link novo" e "Entrar" |
| Painel indisponível | cliente suspensa ou em prévia que tenta entrar: texto, suporte e "Sair" |
| Casca do painel | cabeçalho com o nome do negócio, "Ver meu site" e o menu da conta aberto (e-mail, suporte, Sair), 3 abas embaixo |
| Admin: cliente | card "Publicação e acesso": sem acesso, convite enviado (copiar link e reenviar), convite expirado, falha no envio do e-mail, acesso ativo com datas, sem e-mail; card "Plano e status" |
| Admin: confirmar publicação | contagem de serviços, categorias e pedidos da prévia, aviso dos exemplos, o que acontece ao publicar |
| E-mails | convite (7 dias), redefinir senha (1 hora) e troca de e-mail (sem botão) |

## Componentes
- Reutilizados: cards, botões, pílulas e avisos das telas 001/002; cartões do admin atual.
- Novos: casca do painel (cabeçalho de 60px, menu da conta e abas inferiores de 76px), campo de senha com "Mostrar", indicador de passo, modal de confirmação do admin, modelo de e-mail.

## Decisões de interação
- O primeiro acesso tem 2 passos (senha e depois termos) para que cada tela tenha uma só tarefa.
- "Esqueci a senha" responde sempre com a mesma mensagem, exista a conta ou não.
- No admin, "Publicar" sempre abre a confirmação, porque apaga os pedidos da prévia e envia o convite.

## Dúvidas para o Produto
- Remetente dos e-mails: usei "o e-mail de contato do suporte (o mesmo do reply-to)" e o rodapé "Dúvidas? É só responder este e-mail". Um no-reply que aceita resposta é contraditório, então é preciso definir para onde vão as respostas.
- Com a cliente ativa, o admin mostra "Suspender" e "Voltar para prévia"; quando suspensa, mostra "Reativar". Confirmar se "Voltar para prévia" deve existir.
