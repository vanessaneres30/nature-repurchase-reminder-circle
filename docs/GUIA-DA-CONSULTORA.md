# Guia da consultora — Naturê

Este guia explica, passo a passo, como usar o Naturê no dia a dia: cadastrar clientes, registrar pedidos e saber em poucos segundos para quem ligar hoje.

Aplicativo: https://nature-gilt.vercel.app/
Repositório: https://github.com/vanessaneres30/nature-repurchase-reminder-circle

---

## 1. Entrar na sua conta

1. Abra o app em **https://nature-gilt.vercel.app/** e toque em **Entrar**.
2. Entre com seu **e-mail e sua senha** ou com sua **conta Google**. Na primeira vez, escolha **Criar conta**.
3. Cada consultora vê **somente suas clientes e seus pedidos**. Ninguém mais tem acesso aos seus dados.

Dica: na aba **Perfil**, preencha seu nome e seu WhatsApp. Seu primeiro nome aparece nas mensagens enviadas às clientes.

Na parte de baixo da tela ficam as cinco abas: **Hoje**, **Clientes**, **Pedidos**, **Guia** e **Perfil**.

---

## 2. Cadastrar clientes

1. Toque na aba **Clientes**.
2. Toque em **+ Nova cliente**.
3. Preencha:
   - **Nome** — obrigatório.
   - **WhatsApp com DDD** — obrigatório. Exemplo: `11987654321` (sem o +55).
   - **Observações** — opcional. Exemplo: "gosta de perfumes florais". Essa informação deixa a mensagem de WhatsApp mais pessoal.
4. Toque em **Salvar**.

Para encontrar uma cliente, use o campo **Buscar cliente**. Cada cliente mostra o telefone e quantos pedidos já fez.

Para apagar uma cliente, toque em **Excluir** e confirme. Atenção: os pedidos dela também deixam de aparecer.

---

## 3. Registrar pedidos

1. Toque na aba **Pedidos**.
2. Em **Novo Pedido**, escolha a **Cliente** na lista (cadastre a cliente antes, se ainda não existir).
3. Em **Produtos**, escolha no catálogo com **100 produtos**, separados por categoria: perfumes, batons, esmaltes, hidratantes, balms, protetores solares, shampoos, condicionadores, cremes de pentear, sombras, pós faciais, blushes, bases, máscaras de cílios, lápis de olho, óleos corporais, máscaras capilares, cuidados faciais, maquiagem e cuidados corporais.
4. O **Valor** aparece automaticamente assim que o produto é escolhido. São preços sugeridos, em reais, e não correspondem a uma tabela oficial de fornecedores. Para usar outro preço, marque **Editar valor do pedido?** e digite o valor combinado no campo **Valor**, antes de tocar em **Adicionar produto**. Informe um valor igual ou maior que zero, com até duas casas decimais (ex.: `79,90`). Ao desmarcar a opção, o preço sugerido é restaurado. Ao escolher outro produto, marque a opção novamente se quiser ajustar o preço dele.
5. Confira a **Data** (já vem com a de hoje; mude se o pedido foi em outro dia) e toque em **Dura quantos dias?** — **15, 30, 45, 60 ou 90**.
6. Confira a frase **"Lembrete em …"**: é o dia em que a cliente deve precisar repor.
7. Toque em **Adicionar produto**. O item entra na lista de **produtos selecionados**, com data, lembrete e valor.
8. Repita os passos 3 a 7 para lançar **vários produtos no mesmo pedido**. A lixeira tira um item da seleção.
9. Toque em **Registrar pedidos selecionados**.

A conta é simples: **data do pedido + dias de duração = dia do lembrete**.
Exemplo: pedido em 1º de março, dura 30 dias → lembrete em 31 de março.

### Valor Total

Abaixo da lista de produtos aparece o resumo, somado automaticamente:

| Linha | O que mostra |
|---|---|
| **Pedidos registrados** | Tudo o que a cliente já comprou antes. |
| **Produtos selecionados** | A soma dos produtos que você acabou de escolher e ainda não registrou. |
| **Valor Total** | A soma dos dois — o acumulado daquela cliente. |

O **Valor Total** muda a cada produto adicionado ou removido. Cada produto guardado mantém o preço do dia da venda: mudar um preço no catálogo não altera pedidos antigos.

O valor informado manualmente entra na soma e, após o registro, no relatório da consultora e da cliente. A alteração vale somente para aquele produto no pedido; não muda o catálogo nem os pedidos anteriores.

---

## 4. Relatório de pedidos e envio pelo WhatsApp

No lado direito da aba **Pedidos** fica a área **Pedidos e relatório**, da cliente escolhida.

1. Escolha a cliente.
2. Toque em **Ver relatório**: o texto traz o nome da cliente, cada pedido com data, produto e valor, a quantidade de itens e o **Valor Total**.
3. Toque em **Enviar relatório pelo WhatsApp** — o WhatsApp abre com o relatório pronto, no número da cliente.

O relatório sai do **seu** número: revise o texto antes de tocar em enviar.

O botão só funciona quando a cliente tem **WhatsApp com DDD** cadastrado (ex.: `11987654321`, sem o +55) e já tem pelo menos um pedido registrado. Produtos ainda não registrados não entram no relatório — registre-os primeiro.

A lista abaixo mostra todos os pedidos da cliente, do mais recente para o mais antigo, com o dia de repor. Toque em **Excluir** para remover um pedido lançado por engano.

---

## 5. Usar a aba Hoje

É a primeira tela do app e responde à pergunta: **para quem eu ligo hoje?**

- **Ligar hoje** — o número grande mostra quantas clientes precisam repor hoje ou estão com a reposição atrasada. Ao lado, aparece o número de clientes que precisarão repor nos próximos 7 dias.
- **🔥 Hoje e atrasadas** — clientes para contatar agora. A etiqueta mostra "Hoje" ou há quantos dias a cliente está com a reposição atrasada.
- **📅 Próximos 7 dias** — clientes que vão precisar repor em breve, para você se planejar.

Em cada cartão de cliente:

| Botão | O que faz |
|---|---|
| **📞 Ligar** | Abre a ligação para o telefone da cliente. |
| **💬 Zap** | Mostra uma mensagem pronta, que você pode editar. Depois toque em **Enviar** para abrir o WhatsApp já com o texto. |
| **✨ Gerar mensagem com IA** | Aparece depois de tocar em Zap. Escreve uma mensagem nova e carinhosa usando o nome, o produto e as observações da cliente. Você pode editar antes de enviar. |
| **✓ Feito** | Marca a cliente como contatada. Ela sai da lista de Hoje. |

### Rotina sugerida (menos de 5 minutos por dia)

1. Abra a aba **Hoje**.
2. Comece pelas **atrasadas**, depois as de **hoje**.
3. Mande a mensagem pelo **Zap** ou ligue.
4. Toque em **Feito** em cada uma.
5. Quando a cliente comprar de novo, registre o **novo pedido** na aba Pedidos escolhendo os produtos no catálogo — o próximo lembrete e o **Valor Total** são atualizados sozinhos.

---

## 6. Dúvidas comuns

**A cliente não aparece em Hoje.** Ela só aparece a partir de 7 dias antes do dia de repor. Confira a data e a duração do pedido na aba Pedidos. Se você já tocou em **Feito**, ela também não aparece mais.

**O WhatsApp não abre com o número certo.** Verifique se o telefone foi cadastrado com DDD e sem o +55.

**O Valor Total não bate.** Ele soma os pedidos já registrados com os produtos ainda na seleção. Confira a lista de produtos selecionados e os pedidos registrados da cliente.

**O botão de enviar relatório está apagado.** O telefone da cliente é inválido, ela ainda não tem pedido registrado ou há produtos esperando para ser registrados.

**Posso usar outro preço?** Sim. Após escolher o produto, marque **Editar valor do pedido?** e altere o campo **Valor** antes de tocar em **Adicionar produto**. O preço informado fica guardado no pedido e aparece no total e no relatório, sem alterar o catálogo ou os pedidos anteriores.

**Usei o app antes sem conta.** As clientes salvas no aparelho são trazidas automaticamente para a sua conta no primeiro acesso.

**Funciona no celular, tablet e computador?** Sim. No iPhone, abra no Safari e toque em **Compartilhar → Adicionar à Tela de Início** para usar como um aplicativo.

---

© 2026 Vanessa Neres de Souza · Naturê
