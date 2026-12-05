# ADR-009: Previews da Vercel usam um banco de dev fixo, não uma branch do Neon por preview

- Data: 2026-12-05
- Status: proposta

## Contexto
A integração Vercel + Neon criava uma branch `preview/<branch do Git>` no Neon a cada branch com deploy de
Preview, como etapa obrigatória do deploy. Nada apagava essas branches. O plano Free do Neon aceita 10
branches por projeto; quando o limite encheu, todo deploy de Preview passou a falhar antes do build com
"Resource provisioning failed" (PRs #65 a #86). Produção não cria branch e seguiu funcionando.

## Decisão
- Production continua ligada ao Neon pela integração da Vercel (variáveis `DATABASE_*`, branch `main`).
- Preview usa um banco de dev fixo: um segundo banco Neon (`vitrinete-dev`) criado pela própria Vercel
  (Storage → Create Database → Neon), conectado só a Preview, com prefixo `DATABASE` e sem
  "Create database branch". No banco de produção, a conexão fica só em Production.
  Tudo é feito pela Vercel; não precisa de acesso ao Neon Console nem de chave de API.
- Development local segue no PGlite.

## Alternativas consideradas
- Branch por preview com limpeza automática (workflow que apaga `preview/<branch>` quando o PR fecha):
  isola cada PR, mas precisa de chave de API do Neon no GitHub e ainda bate no limite com mais de 9 PRs abertos.
- Desligar a branch por preview sem banco de dev: os previews usariam o banco de produção. Descartado.
- Branch fixa `dev` no projeto de produção: exige entrar no Neon Console pela org gerenciada da Vercel,
  o que não funcionou (o e-mail de verificação não chegou), e copia dados de produção para o dev.

## Consequências
- Os previews nunca mais falham por limite de branches, e não há workflow nem segredo extra.
- Todos os previews dividem o mesmo banco. Como o build roda as migrações, um PR com migração muda o schema
  do dev para os outros previews; dois PRs com migrações conflitantes podem quebrar um ao outro até o merge.
- O migrador do Drizzle só aplica migrações mais novas que a última registrada. Se a migração do PR B chegar
  ao dev antes da do PR A (gerada antes), o build do preview de A termina com sucesso sem aplicar a migração
  de A, e o preview roda com o schema incompleto. Se um preview com migração se comportar estranho, recriar
  o banco de dev (abaixo) ou testar um PR com migração por vez.
- O banco de dev nasce vazio: o build cria as tabelas pelas migrações, e o admin de teste é criado com
  `npm run criar-admin` usando a `DATABASE_URL` do banco dev.
- Para limpar, recriar o banco pela Vercel (conectado só a Preview, prefixo `DATABASE`). Depois, dar Redeploy
  em cada preview ativo (deploys antigos guardam a `DATABASE_URL` antiga), o que roda as migrações no banco
  novo, e recriar o admin de teste com `npm run criar-admin`. Links de previews antigos param de funcionar.
