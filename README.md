# Salão de Festas — Condomínio Vale do Poente

Cloudflare Pages (site) + Functions (API) + D1 (banco). Tudo grátis.
URL: `https://vale-do-poente.pages.dev`

## Regras
- Todos veem o calendário, com nome e apartamento.
- Só o síndico (senha) cria e cancela reservas.
- 2 horários por dia: 12h e 18h. O banco impede reserva dupla.
- Aviso na tela: uso R$ 50 no boleto; limpeza R$ 50 paga direto a quem limpa.

## Configuração única (conta Cloudflare)
1. Instale e entre: `npm i -g wrangler && wrangler login`
2. Banco: `wrangler d1 create salao` → copie o `database_id` para `wrangler.toml`.
3. Tabela: `wrangler d1 execute salao --remote --file=schema.sql`
4. Projeto: `wrangler pages project create vale-do-poente --production-branch=master`
5. Segredos do site:
   - `wrangler pages secret put SINDICO_SENHA --project-name=vale-do-poente`
   - `wrangler pages secret put SESSION_SECRET --project-name=vale-do-poente` (texto aleatório longo)
6. Segredos do GitHub (Settings → Secrets and variables → Actions):
   - `CLOUDFLARE_API_TOKEN`: token com permissões *Cloudflare Pages: Edit* e *D1: Edit*
   - `CLOUDFLARE_ACCOUNT_ID`: ID da conta (painel Cloudflare, barra lateral direita)

Depois disso, todo push na `master` publica sozinho (`.github/workflows/deploy.yml`).

## Mudar valores
Edite o bloco `.aviso` em `public/index.html` e dê push.
