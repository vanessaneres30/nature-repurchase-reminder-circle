const Box = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="space-y-2 rounded-2xl border bg-card p-4">
    <h2 className="font-display text-xl">{title}</h2>
    <div className="space-y-2 text-sm leading-relaxed">{children}</div>
  </section>
);

export function Guide() {
  return (
    <article className="space-y-4" aria-label="Guia da consultora">
      <p className="text-sm">Passo a passo para cadastrar clientes, registrar pedidos escolhendo produtos do catálogo, acompanhar o Valor Total e enviar o relatório pelo WhatsApp.</p>
      <Box title="1. Entrar na sua conta">
        <ol className="list-decimal space-y-1 pl-5">
          <li>Entre com seu <b>e-mail e sua senha</b> ou com sua <b>conta Google</b>. Na primeira vez, escolha <b>Criar conta</b>.</li>
          <li>Cada consultora vê <b>somente suas clientes e seus pedidos</b>.</li>
        </ol>
        <p>Na parte de baixo da tela ficam as cinco abas: <b>Hoje</b>, <b>Clientes</b>, <b>Pedidos</b>, <b>Guia</b> e <b>Perfil</b>.</p>
        <p>Dica: na aba <b>Perfil</b>, preencha seu nome e WhatsApp. Seu primeiro nome aparece nas mensagens às clientes.</p>
      </Box>
      <Box title="2. Cadastrar clientes">
        <ol className="list-decimal space-y-1 pl-5">
          <li>Toque na aba <b>Clientes</b> e em <b>+ Nova cliente</b>.</li>
          <li>Preencha <b>Nome</b> e <b>WhatsApp com DDD</b> (ex.: 11987654321, sem o +55). O campo <b>Observações</b> é opcional, como "gosta de perfumes florais" — deixa a mensagem mais pessoal.</li>
          <li>Toque em <b>Salvar</b>.</li>
        </ol>
        <p>Use <b>Buscar cliente</b> para encontrar alguém. Para excluir uma cliente, toque em <b>Excluir</b> e confirme. Os pedidos dela também são excluídos.</p>
      </Box>
      <Box title="3. Registrar pedidos">
        <ol className="list-decimal space-y-1 pl-5">
          <li>Na aba <b>Pedidos</b>, escolha a <b>Cliente</b> na lista.</li>
          <li>Em <b>Produtos</b>, escolha no catálogo com <b>100 produtos</b> separados por categoria: perfumes, batons, esmaltes, hidratantes, balms, protetores solares, shampoos, condicionadores, cremes de pentear, sombras, pós faciais, blushes, bases, máscaras de cílios, lápis de olho, óleos corporais, máscaras capilares, cuidados faciais, maquiagem e cuidados corporais.</li>
          <li>O <b>Valor</b> aparece automaticamente assim que o produto é escolhido. São preços sugeridos, em reais, que não correspondem a uma tabela oficial de fornecedores.</li>
          <li>Para usar um preço diferente, marque <b>Editar valor do pedido?</b> e digite o valor combinado no campo <b>Valor</b>, antes de tocar em <b>Adicionar produto</b>. Informe um valor igual ou maior que zero, com até duas casas decimais (ex.: 79,90). Ao desmarcar a opção, o preço sugerido é restaurado. Ao escolher outro produto, marque a opção novamente se quiser ajustar o preço dele.</li>
          <li>Confira a <b>Data</b> (já vem com a de hoje) e toque em <b>Dura quantos dias?</b> — 15, 30, 45, 60 ou 90.</li>
          <li>Confira <b>"Lembrete em …"</b> e toque em <b>Adicionar produto</b>.</li>
          <li>Repita a escolha para lançar <b>vários produtos no mesmo pedido</b>. A lixeira tira um item da seleção.</li>
          <li>Toque em <b>Registrar pedidos selecionados</b>.</li>
        </ol>
        <p><b>Data do pedido + dias de duração = dia do lembrete.</b> Ex.: pedido em 1º de março, dura 30 dias → lembrete em 31 de março.</p>
      </Box>
      <Box title="4. Valor Total e relatório">
        <p>Abaixo da lista de produtos, o resumo soma tudo automaticamente:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li><b>Pedidos registrados</b> — tudo o que a cliente já comprou antes.</li>
          <li><b>Produtos selecionados</b> — a soma dos produtos que você acabou de escolher e ainda não registrou.</li>
          <li><b>Valor Total</b> — a soma dos dois, ou seja, o acumulado daquela cliente. Ele muda a cada produto adicionado ou removido.</li>
        </ul>
        <p>Cada produto guardado mantém o preço do dia da venda: mudar um preço no catálogo não altera pedidos antigos.</p>
        <p>O valor informado manualmente entra na soma e, após o registro, no relatório da consultora e da cliente. A alteração vale somente para aquele produto no pedido; não muda o catálogo nem os pedidos anteriores.</p>
        <p><b>Relatório para a cliente:</b> no lado direito da aba <b>Pedidos</b>, escolha a cliente e toque em <b>Ver relatório</b>. O texto traz o nome da cliente, cada pedido com data, produto e valor, a quantidade de itens e o <b>Valor Total</b>.</p>
        <p>Toque em <b>Enviar relatório pelo WhatsApp</b> e o WhatsApp abre com o relatório pronto, no número da cliente. O relatório é enviado do <b>seu</b> número: revise o texto antes de tocar em enviar.</p>
        <p>O botão só funciona com <b>WhatsApp com DDD</b> cadastrado (ex.: 11987654321, sem o +55) e pelo menos um pedido já registrado. Produtos ainda não registrados não entram no relatório — registre-os primeiro.</p>
      </Box>
      <Box title="5. Usar a aba Hoje">
        <p><b>Ligar hoje</b> mostra quantas clientes precisam repor hoje ou estão com a reposição atrasada, e quantas precisarão repor nos próximos 7 dias.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li><b>Ligar</b> — abre a ligação.</li>
          <li><b>Zap</b> — mostra uma mensagem pronta e editável; <b>Enviar</b> abre o WhatsApp.</li>
          <li><b>Gerar mensagem com IA</b> — escreve uma mensagem carinhosa com nome, produto e observações.</li>
          <li><b>Feito</b> — marca como contatada e tira da lista.</li>
        </ul>
        <p><b>Rotina (menos de 5 minutos):</b> comece pelas atrasadas e, depois, pelas de hoje; mande o Zap ou ligue; toque em Feito. Quando a cliente comprar de novo, registre o novo pedido — o próximo lembrete é criado sozinho.</p>
      </Box>
      <Box title="6. Dúvidas comuns">
        <p><b>A cliente não aparece em Hoje.</b> Ela só aparece a partir de 7 dias antes do dia de repor e some depois que você toca em Feito.</p>
        <p><b>O WhatsApp abre com número errado.</b> Confira se o telefone tem DDD e não tem +55.</p>
        <p><b>O Valor Total não bate.</b> Ele soma os pedidos já registrados com os produtos ainda na seleção. Confira a lista de produtos selecionados e os pedidos registrados da cliente.</p>
        <p><b>O botão de enviar relatório está apagado.</b> O telefone da cliente é inválido, ela ainda não tem pedido registrado ou há produtos esperando para ser registrados.</p>
        <p><b>Funciona no iPhone?</b> Sim. No Safari, toque em Compartilhar → Adicionar à Tela de Início.</p>
      </Box>
    </article>
  );
}
