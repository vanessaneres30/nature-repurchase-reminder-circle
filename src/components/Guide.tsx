const Box = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="space-y-2 rounded-2xl border bg-card p-4">
    <h2 className="font-display text-xl">{title}</h2>
    <div className="space-y-2 text-sm leading-relaxed">{children}</div>
  </section>
);

export function Guide() {
  return (
    <article className="space-y-4" aria-label="Guia da consultora">
      <p className="text-sm">Passo a passo para cadastrar clientes, registrar pedidos e saber em poucos segundos para quem ligar hoje.</p>
      <Box title="1. Entrar na sua conta">
        <ol className="list-decimal space-y-1 pl-5">
          <li>Entre com seu <b>e-mail e senha</b> ou com sua <b>conta Google</b>. Na primeira vez, escolha <b>Criar conta</b>.</li>
          <li>Cada consultora vê <b>somente as próprias clientes e pedidos</b>.</li>
        </ol>
        <p>Dica: na aba <b>Perfil</b>, preencha seu nome e WhatsApp. Seu primeiro nome aparece nas mensagens às clientes.</p>
      </Box>
      <Box title="2. Cadastrar clientes">
        <ol className="list-decimal space-y-1 pl-5">
          <li>Toque na aba <b>Clientes</b> e em <b>+ Nova cliente</b>.</li>
          <li>Preencha <b>Nome</b> e <b>WhatsApp com DDD</b> (ex.: 11987654321, sem +55). <b>Observações</b> é opcional, como "gosta de perfumes florais" — deixa a mensagem mais pessoal.</li>
          <li>Toque em <b>Salvar</b>.</li>
        </ol>
        <p>Use <b>Buscar cliente</b> para encontrar alguém. Em <b>Excluir</b>, os pedidos dela também deixam de aparecer.</p>
      </Box>
      <Box title="3. Registrar pedidos">
        <ol className="list-decimal space-y-1 pl-5">
          <li>Na aba <b>Pedidos</b>, escolha a <b>Cliente</b>, o <b>Produto</b>, a <b>Data</b> e o <b>Valor</b>.</li>
          <li>Em <b>Dura quantos dias?</b>, toque em 15, 30, 45, 60 ou 90.</li>
          <li>Confira <b>"Lembrete em …"</b> e toque em <b>Registrar pedido</b>.</li>
        </ol>
        <p><b>Data do pedido + dias de duração = dia do lembrete.</b> Ex.: pedido em 1º de março, dura 30 dias → lembrete em 31 de março.</p>
      </Box>
      <Box title="4. Usar a aba Hoje">
        <p><b>Ligar hoje</b> mostra quantas clientes precisam repor hoje ou estão atrasadas, e quantas nos próximos 7 dias.</p>
        <ul className="list-disc space-y-1 pl-5">
          <li><b>Ligar</b> — abre a ligação.</li>
          <li><b>Zap</b> — mostra uma mensagem pronta e editável; <b>Enviar</b> abre o WhatsApp.</li>
          <li><b>Gerar mensagem com IA</b> — escreve uma mensagem carinhosa com nome, produto e observações.</li>
          <li><b>Feito</b> — marca como contatada e tira da lista.</li>
        </ul>
        <p><b>Rotina (menos de 5 minutos):</b> comece pelas atrasadas, depois as de hoje; mande o Zap ou ligue; toque em Feito. Quando a cliente comprar de novo, registre o novo pedido — o próximo lembrete é criado sozinho.</p>
      </Box>
      <Box title="5. Dúvidas comuns">
        <p><b>A cliente não aparece em Hoje.</b> Ela só aparece a partir de 7 dias antes do dia de repor, e some depois de Feito.</p>
        <p><b>O WhatsApp abre com número errado.</b> Confira se o telefone tem DDD e não tem +55.</p>
        <p><b>Funciona no iPhone?</b> Sim. No Safari, toque em Compartilhar → Adicionar à Tela de Início.</p>
      </Box>
    </article>
  );
}
