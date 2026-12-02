# Hospedar o Naturê na Vercel

Repositório: **https://github.com/vanessaneres30/nature-repurchase-reminder-circle** (clone: `https://github.com/vanessaneres30/nature-repurchase-reminder-circle.git`)

Aplicativo no ar: **https://nature-gilt.vercel.app/**

## Alcance

As telas e as funções do aplicativo são preparadas para a Vercel com Node.js 22. O login, os clientes e os pedidos continuam no Lovable Cloud existente; esta etapa não migra nem apaga dados. Hospedar na Vercel não elimina essa dependência.

O LICENSE, a meta de autora e os avisos de copyright são preservados. O GitHub guarda o código; a Vercel hospeda o aplicativo.

## Publicar

1. O repositório de destino é **https://github.com/vanessaneres30/nature-repurchase-reminder-circle** (clone: `git clone https://github.com/vanessaneres30/nature-repurchase-reminder-circle.git`). Antes de importar, confira que ele contém `vercel.json` e a configuração atual de `vite.config.ts` deste projeto. Receber o link não conecta a sincronização: a conexão é feita no menu Git da Lovable e cria um repositório novo, não vincula um já existente. Se este repositório foi preenchido manualmente, atualize-o com o código preparado aqui.
2. Entre em https://vercel.com/new, conecte sua conta do GitHub e importe `vanessaneres30/nature-repurchase-reminder-circle`.
3. Use **Framework Preset: Other** e **Node.js: 22.x**. Os comandos estão em `vercel.json`.
4. **Não configure Output Directory.** O adaptador gera o formato completo da Vercel, incluindo as funções. Não use uma regra que mande todas as páginas para `index.html`.
5. Cadastre as variáveis abaixo em **Settings → Environment Variables**, para Production e Preview. Os valores públicos de conexão estão no `.env` do projeto; copie-os diretamente, sem alterar o endereço ou a chave.

| Variável | Finalidade |
| --- | --- |
| `VITE_SUPABASE_URL` | Conexão do navegador ao Lovable Cloud |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Chave pública usada pelo navegador |
| `VITE_SUPABASE_PROJECT_ID` | Identificação pública da conexão |
| `SUPABASE_URL` | Conexão das funções ao mesmo Lovable Cloud |
| `SUPABASE_PUBLISHABLE_KEY` | Chave pública usada pelas funções |
| `LOVABLE_API_KEY` | Segredo necessário para gerar mensagens com IA |

Não coloque segredos no GitHub nem use o prefixo `VITE_` para a chave de IA. Não é necessária uma chave administrativa do banco.

**IA:** a chave usada na hospedagem Lovable não é transferida automaticamente para a Vercel. A geração de mensagens depende de configurar uma credencial válida e autorizada para o gateway no ambiente da Vercel; se ela não estiver disponível, essa parte da implantação fica pendente. Não substitua por uma chave de outro provedor sem adaptar a integração.

6. Clique em **Deploy** e guarde o endereço HTTPS atribuído pela Vercel. O endereço já publicado é **https://nature-gilt.vercel.app/**.
7. Autorize esse endereço nas URLs de retorno do login do Lovable Cloud. O Google usa a integração de autenticação da Lovable: confirme também que ela aceita o novo domínio. A confirmação por e-mail e o Google devem ser testados no domínio novo antes de trocar o endereço divulgado.

## Conferência antes de usar com consultoras

- Abrir `/`, `/auth` e `/painel` diretamente e atualizar cada 0ágina.
- Confirmar que `/painel` sem login leva à tela de entrada.
- Entrar com uma conta existente e conferir os clientes e pedidos.
- Cadastrar um cliente de teste, registrar um pedido e conferir que aparecem após atualizar.
- Entrar com outra conta e confirmar que ela não vê os dados da primeira.
- Testar login Google e confirmação por e-mail no domínio Vercel.
- Gerar uma mensagem com IA e conferir a abertura do WhatsApp. O envio final é confirmado no WhatsApp.
- Verificar em celular, tablet e computador.

Esta preparação não representa publicação na Vercel: é necessário autorizar as contas, configurar as variáveis e validar a implantação real. Não envie a pasta local `.vercel` ao GitHub, pois ela contém configurações da conta.

Referências: https://docs.lovable.dev/tips-tricks/external-deployment-hosting e https://nitro.build/deploy/providers/vercel