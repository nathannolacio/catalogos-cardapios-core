# Template do front do cliente

App Next.js que consome a API pública do core (`GET /api/catalogo/{cliente}`) e mostra a página do catálogo e a solicitação pelo WhatsApp. Cada cliente recebe uma cópia deste template; o que muda de uma cliente para outra é só o tema.

## 1. Subir uma prévia na Vercel

1. Na Vercel, **Add New > Project** e importe este repositório (`catalogos-cardapios-core`).
2. Em **Root Directory**, escolha `template`. O framework (Next.js) é detectado sozinho.
3. Em **Environment Variables**, crie (em Production e Preview):
   - `NEXT_PUBLIC_CORE_API_URL`: URL do core, sem barra no final (ex.: `https://core.exemplo.com.br`).
   - `NEXT_PUBLIC_CLIENTE`: slug da cliente no core (ex.: `demo-beleza`).
4. A região de funções vem de `template/vercel.json` (`gru1`, São Paulo). Não precisa configurar nada na tela.
5. **Deploy**. O core precisa estar no ar antes: o build busca o catálogo uma vez.

Obs.: `NEXT_PUBLIC_*` é lida no build e no servidor; ao trocar o valor, faça um novo deploy.

## 2. Front personalizado de uma cliente

1. Crie um repositório para a cliente e copie o conteúdo de `template/` para a raiz dele.
2. Altere **só** `src/app/tema.css` (cores, raios, espaçamentos) e a fonte (em `src/app/layout.tsx`) para aplicar o design system da cliente. Os componentes usam apenas os tokens do tema.
3. Crie o projeto na Vercel apontando para o repositório da cliente (Root Directory vazio) com as mesmas duas variáveis, `NEXT_PUBLIC_CLIENTE` com o slug dela.

## 3. Rodar local contra o core

```bash
# terminal 1, na raiz do repositório (core, usa PGlite se DATABASE_URL estiver vazio)
npm run db:migrate && npm run seed            # demo-beleza
npm run seed -- --volume                      # demo-volume (20 categorias, 150 serviços)
npm run dev -- -p 4100

# terminal 2, em template/
npm ci
NEXT_PUBLIC_CORE_API_URL=http://localhost:4100 NEXT_PUBLIC_CLIENTE=demo-volume npm run dev -- -p 4200
```

Abra `http://localhost:4200`. Troque `NEXT_PUBLIC_CLIENTE` para `demo-beleza` para ver o catálogo pequeno.

## 4. O que esperar

- **Cache:** a página é regenerada a cada 30 s (ISR) e a CDN guarda mais 30 s. Uma alteração feita no painel aparece em até cerca de 60 s; a primeira visita depois do prazo ainda pode mostrar a versão antiga (recarregue).
- **API fora do ar:** a página continua mostrando a última versão boa; nada quebra para quem visita. Se o core cair durante o **build** (sem versão boa), a página mostra o estado "fora do ar" até a próxima revalidação bem-sucedida.
- **Cliente inexistente ou suspensa:** a página mostra o estado "não encontrado" ou "indisponível".
