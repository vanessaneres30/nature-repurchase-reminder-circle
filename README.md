# Naturê — Lembretes de recompra para consultoras

Aplicativo web para consultoras autônomas de cosméticos naturais organizarem **clientes, pedidos e lembretes de recompra** — e saberem, em segundos, **para quem ligar hoje**.

Autora: **Vanessa Neres de Souza** · 2026

Repositório: **https://github.com/vanessaneres30/nature-repurchase-reminder-circle**

Aplicativo no ar: **https://nature-gilt.vercel.app/**

---

## O problema

A marca vende por meio de consultoras autônomas. Cada uma anota clientes, produtos e datas em um caderno, e acaba esquecendo quando cada cliente vai precisar repor um produto. A venda de recompra se perde por falta de lembrete, não por falta de cliente.

## A solução

Um app leve, que abre no celular como um aplicativo, em que cada consultora:

1. cadastra suas clientes;
2. registra os pedidos (produto, data, valor e duração do produto);
3. recebe a data de recompra calculada automaticamente;
4. abre a aba **Hoje** e vê exatamente quem deve ser contatada agora;
5. gera uma mensagem de WhatsApp personalizada com IA e envia com um toque.

## Funcionalidades

| Aba | O que faz |
| --- | --- |
| **Hoje** 📞 | Mostra quantas clientes devem ser contatadas hoje, além das atrasadas e das próximas da semana. Cada cliente tem botões para ligar, abrir o WhatsApp e marcar o contato como feito. |
| **Clientes** 👩 | Cadastro, busca, edição e exclusão de clientes (nome, telefone, observações). |
| **Pedidos** 🛍️ | Registro de pedido com produto, data, valor e duração do produto em dias (15 a 90). |
| **Perfil** 🌿 | Nome e telefone da consultora, além da saída da conta. |

**IA:** o botão "Gerar mensagem com IA" escreve uma mensagem curta e carinhosa em português do Brasil, com o nome da cliente, o produto que está acabando e a oferta de reposição. O texto aparece em um campo editável — a consultora ajusta e então abre o WhatsApp.

**Login por consultora:** entrada com e-mail e senha ou com o Google. Cada consultora vê **somente** suas clientes e seus pedidos — o isolamento é feito por regras no servidor (RLS), não apenas na tela.

**Funciona em:** celular Android (Chrome → "Adicionar à tela inicial"), iPhone (Safari → "Adicionar à Tela de Início"), tablet e computador. O layout se adapta a todos os tamanhos.

## Como a data de recompra é calculada

```
data de recompra = data do pedido + duração do produto (em dias)
```

- dias negativos → **atrasada** (precisa de contato imediato);
- dias iguais a zero → **hoje**;
- dias até 7 → **desta semana**.

## Tecnologias

- **JavaScript/TypeScript** · React 19
- **TanStack Start** (rotas por arquivo, renderização no navegador e no servidor)
- **Tailwind CSS v4**
- **Vite**
- Backend (banco, login e regras de privacidade): **Lovable Cloud** — tabelas e políticas em `drizzle/migrations/`
- IA: modelo **OpenAI** acessado pelo gateway do projeto, via **Vercel AI SDK**
- Testes: **Vitest**

## Como rodar

Pré-requisito: Node.js 22.

```sh
git clone https://github.com/vanessaneres30/nature-repurchase-reminder-circle.git
cd nature-repurchase-reminder-circle
bun install        # ou: npm install
bun run dev        # ou: npm run dev
```

Abra o endereço que aparecer no terminal (por padrão `http://localhost:8080`).

Outros comandos:

```sh
bun run build      # gera a versão de produção
bun run preview    # roda a versão gerada
bun run test       # roda os testes
bun run lint       # verifica o código
```

## Variáveis de ambiente

Crie um arquivo `.env` na raiz com:

```env
VITE_SUPABASE_URL="https://<endereco-do-seu-backend>"
VITE_SUPABASE_PUBLISHABLE_KEY="<chave-publica>"
VITE_SUPABASE_PROJECT_ID="<identificacao-publica>"

SUPABASE_URL="https://<endereco-do-seu-backend>"
SUPABASE_PUBLISHABLE_KEY="<chave-publica>"

LOVABLE_API_KEY="<chave-de-ia-do-servidor>"
```

- As variáveis `VITE_` são usadas pelo navegador; as demais, pelas funções no servidor.
- `LOVABLE_API_KEY` é necessária **só** para o botão de IA. Sem ela, o resto do app funciona normalmente.
- Não publique chaves secretas no repositório.

## Estrutura

```
.
├── src
│   ├── routes
│   │   ├── __root.tsx              # moldura do site, fontes, metadados
│   │   ├── index.tsx               # entrada: /
│   │   ├── auth.tsx                # tela de entrar / criar conta
│   │   └── _authenticated
│   │       ├── route.tsx           # proteção da área com login
│   │       └── painel.tsx          # o app: Hoje, Clientes, Pedidos, Perfil
│   ├── lib
│   │   ├── store.ts                # dados: clientes, pedidos, perfis, ações
│   │   └── ai-message.functions.ts # geração da mensagem de WhatsApp com IA
│   └── styles.css                  # cores, fontes e classes do Naturê
├── public
│   └── manifest.webmanifest        # instalação como aplicativo
├── drizzle/migrations/             # tabelas e regras de privacidade do banco
├── docs/VERCEL.md                  # guia de publicação na Vercel
├── docs/GUIA-DA-CONSULTORA.md      # como usar o app no dia a dia
├── vercel.json
└── LICENSE
```

## Publicar

O projeto já vem configurado para a Vercel (Node.js 22), mantendo o backend atual. O passo a passo completo — importação do repositório https://github.com/vanessaneres30/nature-repurchase-reminder-circle, variáveis, autorização do endereço para login e conferências antes de usar com consultoras — está em **[docs/VERCEL.md](docs/VERCEL.md)**.

## Privacidade

- Cada conta só lê e escreve os próprios registros, por regras aplicadas no servidor.
- A área com login redireciona para a tela de entrada quando não há sessão ativa.
- A geração de mensagem com IA exige sessão de login.

## Licença

Copyright © 2026 **Vanessa Neres de Souza** — Todos os direitos reservados.

Nenhuma parte deste projeto pode ser reproduzida, distribuída, modificada, publicada, traduzida, vendida ou usada para criar trabalhos derivados, no todo ou em parte, sem autorização prévia e por escrito da titular. Veja o arquivo [LICENSE](LICENSE).
