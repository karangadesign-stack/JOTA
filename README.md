# Jota Auto

Site com catálogo de veículos e painel da loja, em Next.js e React.

- **Site:** `/` (boas-vindas), `/catalogo`, `/veiculo/...` e `/privacidade`
- **Painel:** `/admin`

## Rodar no computador

Precisa do Node.js 22 ou mais novo (https://nodejs.org).

```bash
npm install
npm run dev
```

Abra http://localhost:3000. Na primeira vez, o comando cria o arquivo `.env.local` com o usuário e uma senha aleatória para o painel. Troque a senha em **Conta**.

O banco, as fotos e os documentos ficam em `dados/`. Para fazer uma cópia de segurança, pare o site e copie essa pasta.

## Publicar

Configure estas variáveis na hospedagem (veja `.env.example`):

| Variável | Valor |
| --- | --- |
| `SITE_URL` | Endereço do site, por exemplo `https://www.seudominio.com.br` |
| `ADMIN_USUARIO` e `ADMIN_SENHA` | Acesso inicial do painel |
| `DATABASE_URL` e `DATABASE_AUTH_TOKEN` | Banco Turso, se a hospedagem não guardar arquivos (caso da Vercel) |

Em servidor próprio (VPS), o arquivo local em `dados/` basta: `npm run build` e `npm start`.

## Dados privados

Valor de compra, gastos, documentos e observações de cada veículo só aparecem no painel. Ficam em tabelas separadas, lidas apenas por `src/lib/privado.ts`, e os documentos só abrem com a sessão do painel ativa. Não importe esse arquivo em páginas públicas.

## Onde fica cada coisa

- `src/app/(site)`: páginas públicas e `site.css`
- `src/app/admin`: painel, ações e `admin.css`
- `src/lib/formato.ts`: montagem dos links e mensagens do WhatsApp
- `src/lib/tipos.ts`: campos, validações e textos padrão
- `public/brand`: logos em SVG, extraídos da prancha aprovada
