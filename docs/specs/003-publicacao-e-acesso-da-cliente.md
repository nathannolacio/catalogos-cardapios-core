---
id: 003
titulo: Publicação e acesso da cliente
status: aprovada
---

# Publicação e acesso da cliente

Base: `docs/produto/visao-e-fluxo-da-cliente.md` (seções 4 e 6) · Índice: `docs/specs/000-fase-2-indice.md` · Relacionadas: `001`, `002` (regra 11)

## Conceito
Depois que a cliente aprova o front, o Nathan publica a página e, no mesmo passo, a cliente ganha acesso ao painel.
Ela recebe um e-mail de convite, cria a senha, aceita os termos de uso e passa a cuidar do próprio catálogo.
A partir daí ela entra, sai e recupera a senha sem depender do Nathan. A mensalidade começa nesse dia, com cobrança
manual e fora do sistema. Esta spec cobre a publicação no admin, o convite, os termos, o login e a recuperação de
senha. Ela entrega só a casca do painel; o conteúdo vem nas specs 004 e 005.

## Telas envolvidas
- **Admin · cliente (já existe):** ganha o bloco "Publicação e acesso", com o botão "Publicar" (em prévia), a
  situação do acesso e as ações "Reenviar convite" e "Copiar link do convite".
- **Admin · confirmar publicação:** o que ainda está cadastrado e o que vai acontecer.
- **E-mails:** convite, redefinir senha, aviso de troca de e-mail.
- **Criar senha** (pelo link do convite) e **Redefinir senha** (pelo link de recuperação).
- **Termos de uso:** aceite no primeiro acesso.
- **Entrar** e **Esqueci a senha** do painel da cliente.
- **Painel da cliente · casca:** cabeçalho, menu, "Ver meu site", suporte e "Sair".
- **Página dos termos de uso:** página pública fixa (ver regra 14).

## Regras

### Publicação (admin)
1. **"Publicar" só aparece para cliente em prévia.** A mudança de prévia para ativo passa a ser feita só por esse
   botão; o campo de status do formulário de dados deixa de oferecer essa troca. As outras trocas continuam como hoje.
2. **E-mail obrigatório:** sem e-mail válido na cliente, "Publicar" avisa "Cadastre o e-mail da cliente para enviar
   o convite." e não publica.
3. **Confirmação antes de publicar.** A tela mostra quantos serviços e quantas categorias estão cadastrados, com o
   aviso "Confira se os exemplos foram apagados". Mostra também quantos pedidos feitos na prévia serão apagados e o
   e-mail que vai receber o convite. Ter serviços ou categorias não impede a publicação, porque o Nathan pode ter
   cadastrado algo real. **Proposta (confirmar com o Nathan).**
4. **Ao confirmar, tudo acontece junto:** os pedidos recebidos enquanto a cliente estava em prévia são apagados
   (002, regra 11), o status vira ativo e o convite é enviado. A página pública passa a ser indexável (001, regra 10).
5. **Uma conta por negócio:** cada cliente tem um único acesso, ligado ao e-mail cadastrado no admin. Esse e-mail é
   o e-mail de login. Um e-mail que já pertence a outra conta (de outro negócio ou do admin) é recusado com "Este
   e-mail já é usado por outra conta." **Proposta (confirmar com o Nathan).**

### Convite
6. **Validade:** o link do convite vale 7 dias e só uma vez. **Proposta (confirmar com o Nathan).**
7. **Situação do acesso no admin:** "Sem acesso" (prévia), "Convite enviado em dd/mm, vale até dd/mm", "Convite
   expirado", "Acesso ativo, termos aceitos em dd/mm/aaaa hh:mm, último acesso em dd/mm".
8. **Reenviar convite:** disponível enquanto a senha não foi criada. Manda um link novo e invalida o anterior.
9. **Copiar link do convite:** o Nathan copia um link para mandar pelo WhatsApp, caso o e-mail caia no spam ou não
   chegue. Por segurança o sistema não guarda o link, então copiar gera um convite novo, com nova validade de 7 dias, e
   o link anterior deixa de valer. Vale o último link copiado ou enviado. (Decidido pelo Nathan em 04/12.)
10. **Envio que falha:** o admin mostra "Não foi possível enviar o e-mail" e oferece reenviar. A publicação continua
    feita.

### Troca de e-mail
11. **Antes de a senha ser criada:** o Nathan troca o e-mail no admin, o convite antigo deixa de valer e um convite
    novo vai automaticamente para o e-mail novo.
12. **Depois de a senha ser criada:** só o Nathan troca o e-mail, a pedido da cliente pelo suporte. O login passa a
    ser pelo e-mail novo, a senha continua a mesma e o e-mail antigo recebe um aviso da troca. A cliente não troca o
    próprio e-mail nesta versão. **Proposta (confirmar com o Nathan).**

### Senha, termos e login
13. **Senha:** de 8 a 128 caracteres, sem outras exigências de composição, com botão "mostrar". Não pode ser igual ao
    e-mail. **Proposta (confirmar com o Nathan).**
14. **Termos de uso:** o texto fica numa página pública fixa, escrita e mantida pelo Nathan; o conteúdo jurídico não
    faz parte desta spec. **Proposta (confirmar com o Nathan).** No primeiro acesso, logo depois de criar a senha, a
    cliente vê "Li e aceito os termos de uso", com link para essa página. Sem aceitar, ela não chega ao painel e só
    pode sair. O aceite grava data e hora e aparece no admin (regra 7). O texto final dos termos é escrito pelo Nathan
    antes da primeira publicação de uma cliente real. Quando o Nathan mudar os termos, a cliente precisa aceitar a
    versão nova no próximo acesso (task própria, depois da fase 2). (Decidido pelo Nathan em 04/12.)
15. **Entrar:** com e-mail e senha. Qualquer falha, inclusive e-mail sem conta, convite não aceito ou senha errada,
    mostra a mesma mensagem: "E-mail ou senha incorretos." Assim ninguém descobre quem é cliente.
16. **Tentativas:** depois de 5 senhas erradas em 15 minutos para o mesmo e-mail, novas tentativas ficam bloqueadas
    por 15 minutos com "Muitas tentativas. Tente de novo em 15 minutos ou redefina a senha." **Proposta (confirmar com o Nathan).**
17. **Sessão:** a cliente continua conectada no aparelho por 30 dias sem uso. "Sair" encerra a sessão naquele
    aparelho. **Proposta (confirmar com o Nathan).**
18. **Separação admin / cliente:** a cliente nunca acessa o admin e só vê os dados do próprio negócio.

### Recuperação de senha
19. **"Esqueci a senha":** pede o e-mail e sempre responde "Se houver uma conta com esse e-mail, enviamos um link."
    O link vale 1 hora e só uma vez. Pedir de novo invalida o link anterior. **Proposta (confirmar com o Nathan).**
20. **Se o convite ainda não foi aceito**, pedir recuperação envia um novo convite no lugar do link de redefinição.
21. **Ao redefinir a senha**, a cliente entra e as sessões abertas em outros aparelhos são encerradas.

### Painel e status
22. **Casca do painel:** cabeçalho com o nome do negócio, menu com Catálogo, Solicitações e Dados do negócio, que
    mostram "Em breve" até as specs 004 e 005. Também traz o link "Ver meu site", o e-mail de suporte e "Sair".
23. **Cliente suspensa:** entra normalmente. O aviso de pagamento e o que fica limitado são da spec 006.
24. **Cliente que volta para prévia:** a conta é mantida, mas ao entrar ela vê "Seu painel está temporariamente
    indisponível. Fale com o suporte: {e-mail}." e só pode sair. Ao publicar de novo, o acesso volta sem novo convite;
    se a senha nunca foi criada, um convite novo é enviado. **Proposta (confirmar com o Nathan).**
25. **E-mails:** em português, sem nenhuma senha no texto. Responder ao e-mail chega ao suporte. Enquanto o produto
    não tem nome, o e-mail de suporte (respostas) é o e-mail pessoal do Nathan, guardado na configuração e não no
    código nem nos documentos. O remetente usa o domínio do Nathan, `nathannolacio.dev`, por um subdomínio só para
    e-mails verificado no Resend (o Resend não envia em nome de um Gmail). Remetente: "Cardápios <contato@{subdomínio}>", porque a resposta chega de fato ao suporte. (Decidido pelo Nathan em 04/12.)
    Quando o produto ganhar nome e domínio próprio, o remetente muda sem mudar as regras. (Decidido pelo Nathan em 04/12.)

## Casos de borda
- **Vazio:** cliente sem e-mail → não publica (regra 2). Painel recém-liberado → itens do menu com "Em breve".
- **Erro:** link de convite ou de recuperação expirado, já usado ou adulterado → "Este link não vale mais.", com
  botão para pedir um novo pelo "Esqueci a senha". Falha no envio do e-mail → regra 10. Sem internet ao entrar →
  "Não foi possível conectar. Tente de novo."
- **Sem permissão:** cliente tenta abrir o admin → vai para o próprio painel. Pessoa sem login abre o painel → tela
  Entrar. Cliente em prévia (antes de publicar ou de volta à prévia) → não entra (regras 15 e 24). Cliente abre o link
  do convite já com a senha criada → "Este link não vale mais.", com o botão Entrar.
- **Muitos itens:** muitos pedidos de recuperação seguidos para o mesmo e-mail → no máximo 3 e-mails por hora; os
  pedidos seguintes recebem a mesma resposta neutra sem novo envio. **Proposta (confirmar com o Nathan).**
- **Convite aberto em dois aparelhos:** o primeiro que criar a senha usa o link; o outro vê "Este link não vale mais."
- **Fechou na tela de termos:** no próximo login ela volta à tela de termos até aceitar.
- **E-mail com maiúsculas ou espaços:** "Ana@Email.com " e "ana@email.com" são o mesmo e-mail.

## O que muda
- **Antes:** o status mudava livremente no formulário do admin; não havia envio de e-mail, login de cliente, termos
  nem painel da cliente. O Better Auth já tem o papel "cliente" e o vínculo com o negócio, sem uso.
- **Depois:** existe a ação Publicar, com a remoção dos pedidos da prévia. Passam a existir o envio de e-mail
  (convite, recuperação, aviso de troca), as telas de criar senha, termos, entrar e recuperar senha, a casca do
  painel da cliente e a página pública dos termos. O admin passa a mostrar a situação do acesso.
- **Dados novos:** data e hora do aceite dos termos e o último acesso da cliente.
- **Afeta:** 001 (indexação ao publicar), 002 (pedidos da prévia apagados), 004 e 005 (preenchem a casca),
  006 (aviso da suspensa). O e-mail da cliente no admin passa a ser também o e-mail de login.

## Fora desta versão
- Tutorial guiado no primeiro acesso (fase 4).
- Cliente trocar o próprio e-mail ou a senha de dentro do painel (troca de senha só pelo "Esqueci a senha").
- Mais de um login por negócio; Nathan "entrar como" a cliente.
- Login com Google, código por SMS ou WhatsApp, verificação em duas etapas.
- Status "desativada" e "cancelada" e a remoção do acesso nesses casos (fase 3).
- Agendar a publicação; despublicar com aviso automático à cliente.
- Cobrança e controle da mensalidade (manual; Asaas na fase 4).

## Pronto quando
- [ ] Em prévia, o admin mostra "Publicar"; em ativo ou suspensa, não mostra. O campo de status não permite mais passar de prévia para ativo.
- [ ] Sem e-mail cadastrado, "Publicar" mostra o aviso e nada muda.
- [ ] A confirmação mostra as quantidades de serviços, categorias e pedidos da prévia e o e-mail do convite.
- [ ] Depois de confirmar: status ativo, pedidos da prévia apagados (pedidos de antes de uma volta à prévia continuam), convite recebido no e-mail e página pública indexável.
- [ ] O link do convite leva a Criar senha; senha com menos de 8 caracteres ou igual ao e-mail é recusada.
- [ ] Depois de criar a senha, aparece a tela de termos; sem aceitar não se chega ao painel; ao aceitar, o admin mostra a data e a hora do aceite.
- [ ] O link do convite usado uma vez, aberto depois de 7 dias ou substituído por um reenvio mostra "Este link não vale mais.".
- [ ] "Reenviar convite" e "Copiar link do convite" geram um link que funciona e invalidam o anterior.
- [ ] Trocar o e-mail antes da senha criada manda convite ao e-mail novo e invalida o antigo; trocar depois faz o login funcionar só com o e-mail novo e manda um aviso ao antigo.
- [ ] E-mail já usado por outra conta é recusado com a mensagem da regra 5.
- [ ] Entrar com e-mail inexistente, senha errada ou convite não aceito mostra sempre "E-mail ou senha incorretos.".
- [ ] A 6ª senha errada em 15 minutos bloqueia novas tentativas por 15 minutos.
- [ ] "Esqueci a senha" responde a mesma frase para e-mail existente e inexistente; o link chega, vale 1 hora e uma vez, e um pedido novo invalida o anterior.
- [ ] Redefinir a senha encerra a sessão aberta em outro aparelho.
- [ ] "Sair" encerra a sessão; voltar ao painel pede login.
- [ ] A cliente vê a casca com o nome do negócio, o menu "Em breve", "Ver meu site" (abre a página dela) e o e-mail de suporte.
- [ ] A cliente que tenta abrir o admin não vê nada do admin; ela nunca vê dados de outro negócio.
- [ ] A cliente suspensa consegue entrar.
- [ ] A cliente que voltou para prévia vê "Seu painel está temporariamente indisponível…" e só pode sair; ao publicar de novo, entra com a mesma senha.
- [ ] A página dos termos de uso abre sem login.

## Histórico
- 2026-12-04: criada
- 2026-12-04: aprovada pelo Nathan, com as propostas como estão; suporte no e-mail pessoal dele até o produto ter nome
- 2026-12-04: Nathan revisou a spec: copiar link gera convite novo; remetente contato@; termos com versão e novo aceite (task depois da fase 2)
