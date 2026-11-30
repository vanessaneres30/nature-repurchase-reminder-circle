# Acessibilidade no Naturê

**Autora:** Vanessa Neres de Souza · **Ano:** 2026
**Commit:** `dd1dcd9` — *Melhora a acessibilidade: rótulos, títulos, foco visível, contraste e leitores de tela*

O objetivo foi deixar o app utilizável por quem usa leitor de tela (TalkBack no Android, VoiceOver no iPhone), quem navega só pelo teclado e quem enxerga pouco. As mudanças estão em 4 arquivos:

| Arquivo | O que recebeu |
| --- | --- |
| `src/styles.css` | Foco visível, contraste, alvos de toque, movimento reduzido, placeholder |
| `src/routes/index.tsx` | `<main>`, `<h1>`, emoji decorativo, rodapé |
| `src/routes/auth.tsx` | Rótulos de campo, avisos falados, `<main>`, `<h1>` |
| `src/routes/_authenticated/painel.tsx` | Atalho de teclado, títulos, `aria-label` nos botões, navegação, `aria-live` |

---

## 1. Estrutura semântica: `<main>`, `<h1>`, `<h2>`, `<h3>`

Antes, títulos eram parágrafos e a tela era uma `<div>` genérica. O leitor de tela não conseguia listar os títulos nem pular direto ao conteúdo.

**`src/routes/index.tsx` (tela inicial)**

```diff
-    <div className="flex min-h-screen flex-col items-center justify-center bg-hero px-6 text-center text-primary-foreground">
-      <p className="font-display text-5xl">Naturê</p>
+    <main className="flex min-h-dvh flex-col items-center justify-center bg-hero px-6 text-center text-primary-foreground">
+      <h1 className="font-display text-5xl">Naturê</h1>
```

**`src/routes/auth.tsx` (tela de entrar)**

```diff
-    <div className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-5 py-10">
-      <p className="text-center font-display text-4xl text-primary">Naturê</p>
+    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-5 py-10">
+      <h1 className="text-center font-display text-4xl text-primary">Naturê</h1>
```

**`src/routes/_authenticated/painel.tsx` (painel)**

```diff
-        <p className="font-display text-3xl">Naturê</p>
+        <h1 className="font-display text-3xl">Naturê</h1>

-        <p className="text-sm font-semibold uppercase tracking-wide">Ligar hoje</p>
+        <h2 className="text-sm font-semibold uppercase tracking-wide">Ligar hoje</h2>

-          <p className="text-lg font-bold">{c.name}</p>
+          <h3 className="text-lg font-bold">{c.name}</h3>
```

Cada tela tem exatamente **um** `<main>`; o `id="conteudo"` dele é o destino do atalho de teclado do item 6.

---

## 2. Rótulo visível em todo campo de preenchimento

Antes, o nome do campo só existia como `placeholder` — some quando se digita e não é anunciado de forma confiável. Agora cada campo tem um `<label>` visível, e o `placeholder` virou apenas uma dica.

**Painel — cadastro de cliente**

```diff
-          <input className="field" placeholder="Nome" value={name} onChange={(e) => setName(e.target.value)} />
-          <input className="field" placeholder="WhatsApp com DDD" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
-          <input className="field" placeholder="Observações (opcional)" value={notes} onChange={(e) => setNotes(e.target.value)} />
+          <label className="block text-sm font-semibold">Nome<input className="field" required autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} /></label>
+          <label className="block text-sm font-semibold">WhatsApp com DDD<input className="field" required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
+          <label className="block text-sm font-semibold">Observações (opcional)<input className="field" value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
```

**Painel — novo pedido**

```diff
-        <select className="field" value={clientId} onChange={(e) => setClientId(e.target.value)}>
+        <label className="block text-sm font-semibold">Cliente<select className="field" required value={clientId} onChange={(e) => setClientId(e.target.value)}>
           <option value="">Escolha a cliente</option>
           {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
-        </select>
-        <input className="field" placeholder="Produto" value={product} onChange={(e) => setProduct(e.target.value)} />
+        </select></label>
+        <label className="block text-sm font-semibold">Produto<input className="field" required value={product} onChange={(e) => setProduct(e.target.value)} /></label>

-          <label className="text-xs text-muted-foreground">Data<input type="date" className="field" value={date} onChange={(e) => setDate(e.target.value)} /></label>
-          <label className="text-xs text-muted-foreground">Valor (R$)<input className="field" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} /></label>
+          <label className="text-sm font-semibold">Data<input type="date" className="field" value={date} onChange={(e) => setDate(e.target.value)} /></label>
+          <label className="text-sm font-semibold">Valor (R$)<input className="field" inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} /></label>
```

**Painel — meu perfil**

```diff
-        <input className="field" placeholder="Seu nome" value={name} onChange={(e) => setName(e.target.value)} />
-        <input className="field" placeholder="Seu WhatsApp com DDD" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
+        <label className="block text-sm font-semibold">Seu nome<input className="field" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></label>
+        <label className="block text-sm font-semibold">Seu WhatsApp com DDD<input className="field" type="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} /></label>
```

**Tela de entrar**

```diff
-        {mode === "up" && <input className="field" placeholder="Seu nome" value={name} onChange={(e) => setName(e.target.value)} required />}
-        <input className="field" type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required />
-        <input className="field" type="password" placeholder="Senha (mín. 6)" minLength={6} value={pass} onChange={(e) => setPass(e.target.value)} required />
+        {mode === "up" && <label className="block text-sm font-semibold">Seu nome<input className="field" autoComplete="name" placeholder="Seu nome" value={name} onChange={(e) => setName(e.target.value)} required /></label>}
+        <label className="block text-sm font-semibold">E-mail<input className="field" type="email" autoComplete="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
+        <label className="block text-sm font-semibold">Senha<input className="field" type="password" autoComplete={mode === "in" ? "current-password" : "new-password"} placeholder="Senha (mín. 6)" minLength={6} value={pass} onChange={(e) => setPass(e.target.value)} required /></label>
```

O `autoComplete` (`name`, `email`, `current-password`, `new-password`, `tel`) ajuda o gerenciador de senhas do celular e funciona junto com o autofill do Android/iOS.

---

## 3. Botões que dizem o que fazem e para quem

Um botão "Ligar" ou "Excluir" repetido 20 vezes na tela não diz nada para quem ouve a lista de botões. Cada um passou a carregar o nome da cliente.

**Painel — card de contato (aba Hoje)**

```diff
-        <a href={`tel:${c.phone}`} className="btn-outline">📞 Ligar</a>
-        {open ? <a href={waLink(c.phone, msg)} target="_blank" rel="noreferrer" className="btn-primary">Enviar</a>
-          : <button onClick={() => setOpen(true)} className="btn-primary">💬 Zap</button>}
-        <button onClick={() => actions.toggleContacted(o.id).catch(fail)} className="btn-outline">✓ Feito</button>
+        <a href={`tel:${c.phone}`} className="btn-outline" aria-label={`Ligar para ${c.name}`}><span aria-hidden="true">📞</span>&nbsp;Ligar</a>
+        {open ? <a href={waLink(c.phone, msg)} target="_blank" rel="noreferrer" className="btn-primary" aria-label={`Enviar mensagem no WhatsApp para ${c.name} (abre em nova janela)`}>Enviar</a>
+          : <button type="button" onClick={() => setOpen(true)} className="btn-primary" aria-label={`Escrever mensagem de WhatsApp para ${c.name}`}><span aria-hidden="true">💬</span>&nbsp;Zap</button>}
+        <button type="button" onClick={() => actions.toggleContacted(o.id).catch(fail)} className="btn-outline" aria-label={`Marcar ${c.name} como contatada`}><span aria-hidden="true">✓</span>&nbsp;Feito</button>
```

**Painel — excluir**

```diff
-          <button onClick={() => confirm(`Excluir ${c.name}?`) && actions.removeClient(c.id).catch(fail)} className="text-sm text-destructive">Excluir</button>
+          <button type="button" onClick={() => confirm(`Excluir ${c.name}?`) && actions.removeClient(c.id).catch(fail)} aria-label={`Excluir ${c.name}`} className="min-h-11 shrink-0 px-2 text-sm font-semibold text-destructive">Excluir</button>

-          <button onClick={() => actions.removeOrder(o.id).catch(fail)} className="mt-1 text-xs text-destructive">Excluir</button>
+          <button type="button" onClick={() => actions.removeOrder(o.id).catch(fail)} aria-label={`Excluir pedido ${o.product} de ${byId[o.clientId]!.name}`} className="mt-1 min-h-11 text-sm font-semibold text-destructive">Excluir</button>
```

**Painel — caixa de mensagem da IA**

```diff
-      {open && <textarea aria-label="Mensagem" value={msg} onChange={(e) => setMsg(e.target.value)} rows={5} className="mt-3 w-full rounded-xl border bg-background p-3 text-sm" />}
+      {open && <textarea aria-label={`Mensagem para ${c.name}`} value={msg} onChange={(e) => setMsg(e.target.value)} rows={5} className="mt-3 w-full rounded-xl border bg-background p-3 text-sm" />}
```

**Painel — busca de cliente**

```diff
-      <input className="field" placeholder="🔍 Buscar cliente" value={q} onChange={(e) => setQ(e.target.value)} />
+      <input className="field" type="search" aria-label="Buscar cliente" placeholder="Buscar cliente" value={q} onChange={(e) => setQ(e.target.value)} />
```

---

## 4. Emojis decorativos deixam de ser lidos em voz alta

O `aria-hidden="true"` esconde o emoji do leitor de tela, mas ele continua aparecendo na tela.

```diff
-        <p className="text-sm opacity-85">Olá, {profile.name ? profile.name.split(" ")[0] : "consultora"} 🌿</p>
+        <p className="text-sm">Olá, {profile.name ? profile.name.split(" ")[0] : "consultora"} <span aria-hidden="true">🌿</span></p>

-            <span className="text-xl">{i}</span>{l}
+            <span aria-hidden="true" className="text-xl">{i}</span>{l}
```

O mesmo foi feito no emoji da tela inicial (`🌿`) e nos ícones dos botões Ligar / Zap / Feito.

---

## 5. Contorno de foco bem visível para quem usa teclado

Antes o campo de preenchimento usava `outline-none` e um anel fino só no `focus`. Agora o anel é mais grosso e aparece no `focus-visible` (teclado), e há uma regra global para qualquer elemento.

**`src/styles.css`**

```diff
-  .field { @apply mt-1 w-full rounded-xl border bg-background px-3 py-3 text-base text-foreground outline-none focus:ring-2 focus:ring-ring; }
+  .field { @apply mt-1 w-full rounded-xl border bg-background px-3 py-3 text-base text-foreground outline-hidden focus-visible:ring-3 focus-visible:ring-ring; }
+  .field::placeholder { color: var(--muted-foreground); }
+  :focus-visible { outline: 3px solid var(--ring); outline-offset: 2px; }
```

---

## 6. Atalho "Pular para o conteúdo"

Quem navega pelo teclado atravessa a barra de navegação inteira antes de chegar ao conteúdo. O atalho só aparece quando se aperta `Tab`.

**`src/routes/_authenticated/painel.tsx`**

```diff
+    <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-50 focus:rounded-xl focus:bg-card focus:p-3">Pular para o conteúdo</a>
     <div className="mx-auto flex min-h-dvh max-w-md flex-col bg-background pb-24 md:max-w-3xl lg:max-w-5xl">
...
-      <main className="flex-1 px-4 py-4 md:px-8">
+      <main id="conteudo" tabIndex={-1} className="flex-1 px-4 py-4 md:px-8">
```

---

## 7. Avisos que o leitor de tela fala sozinho

Mudanças na tela que a pessoa não pediu (uma mensagem de erro, uma contagem que muda) precisam ser anunciadas.

| Situação | Atributo |
| --- | --- |
| Mensagem de erro | `role="alert"` |
| Confirmação / recado | `role="status"` |
| Contagem que muda sozinha | `aria-live="polite"` |
| Botão trabalhando | `aria-busy` |

**Tela de entrar**

```diff
-        {err && <p className="text-sm text-destructive">{err}</p>}
-        {msg && <p className="text-sm text-primary">{msg}</p>}
-        <button disabled={busy} className="btn-primary w-full">{busy ? "Aguarde..." : mode === "in" ? "Entrar" : "Criar conta"}</button>
+        {err && <p role="alert" className="text-sm text-destructive">{err}</p>}
+        {msg && <p role="status" className="text-sm text-primary">{msg}</p>}
+        <button disabled={busy} aria-busy={busy} className="btn-primary w-full">{busy ? "Aguarde..." : mode === "in" ? "Entrar" : "Criar conta"}</button>
```

**Painel**

```diff
-  if (!ready) return <div className="min-h-screen bg-background" />;
+  if (!ready) return <div className="min-h-dvh bg-background" role="status" aria-live="polite"><span className="sr-only">Carregando…</span></div>;

-        {error && <p className="mb-3 rounded-xl bg-destructive p-3 text-sm text-destructive-foreground">{error}</p>}
+        {error && <p role="alert" className="mb-3 rounded-xl bg-destructive p-3 text-sm text-destructive-foreground">{error}</p>}

-      <div className="rounded-2xl bg-accent p-5 text-accent-foreground shadow-soft">
+      <div aria-live="polite" className="rounded-2xl bg-accent p-5 text-accent-foreground shadow-soft">

-      {open && <button onClick={ai} disabled={loading} className="btn-outline mt-3 w-full">{loading ? "✨ Escrevendo..." : "✨ Gerar mensagem com IA"}</button>}
+      {open && <button type="button" onClick={ai} disabled={loading} aria-busy={loading} className="btn-outline mt-3 w-full">{loading ? "✨ Escrevendo..." : "✨ Gerar mensagem com IA"}</button>}

-      <p className="text-sm text-muted-foreground">{clients.length} clientes</p>
+      <p className="text-sm text-muted-foreground" aria-live="polite">{list.length} de {clients.length} clientes</p>

-        <p className="text-sm">Lembrete em <b>{fmt(addDaysSafe(date, days))}</b></p>
+        <p className="text-sm" aria-live="polite">Lembrete em <b>{fmt(addDaysSafe(date, days))}</b></p>
```

---

## 8. Barra de baixo: nome da seção e aba atual

```diff
-      <nav className="fixed inset-x-0 bottom-0 mx-auto grid max-w-md grid-cols-4 border-t bg-card pb-[env(safe-area-inset-bottom)] md:max-w-3xl lg:max-w-5xl">
+      <nav aria-label="Seções do painel" className="fixed inset-x-0 bottom-0 mx-auto grid max-w-md grid-cols-4 border-t bg-card pb-[env(safe-area-inset-bottom)] md:max-w-3xl lg:max-w-5xl">
         {([["hoje", "📞", "Hoje"], ["clientes", "👩", "Clientes"], ["pedidos", "🛍️", "Pedidos"], ["perfil", "🌿", "Perfil"]] as const).map(([k, i, l]) => (
-          <button key={k} onClick={() => setTab(k)} className={`flex flex-col items-center py-3 text-sm font-semibold ${tab === k ? "text-primary" : "text-muted-foreground"}`}>
+          <button key={k} type="button" aria-current={tab === k ? "page" : undefined} onClick={() => setTab(k)} className={`flex flex-col items-center py-3 text-sm font-semibold ${tab === k ? "text-primary" : "text-muted-foreground"}`}>
```

---

## 9. Contraste: o cinza ficou mais escuro

O texto cinza usado em subtítulos e no rodapé não atingia o mínimo de 4,5:1 sobre o fundo claro.

**`src/styles.css`**

```diff
   --muted: oklch(0.94 0.015 95);
-  --muted-foreground: oklch(0.5 0.03 150);
+  --muted-foreground: oklch(0.42 0.03 150);
```

Nos textos que dependiam de `opacity` para ficar cinza, a opacidade foi removida (o cinza agora vem da cor do tema, que já tem contraste suficiente):

```diff
-        <p className="text-sm opacity-85">Olá, ...</p>
+        <p className="text-sm">Olá, ...</p>

-      <p className="mt-3 max-w-xs opacity-90">Suas clientes, seus pedidos ...</p>
+      <p className="mt-3 max-w-xs ">Suas clientes, seus pedidos ...</p>

-      <footer className="mt-auto pt-10 text-[11px] opacity-70">© 2026 Vanessa Neres de Souza · Naturê</footer>
+      <footer className="mt-auto pt-10 text-xs">© 2026 Vanessa Neres de Souza · Naturê</footer>
```

Os rodapés do painel e da tela de entrar também saíram de `text-[11px]` para `text-xs`.

---

## 10. Alvos de toque de pelo menos 44 px

Botões pequenos e de texto exigiam mira precisa no celular. Todos ganharam altura mínima de 44 px (`min-h-11`) e os desativados ficaram visualmente claros.

**`src/styles.css`**

```diff
-  .btn-primary { @apply flex items-center justify-center rounded-xl bg-primary px-3 py-3 text-sm font-bold text-primary-foreground active:scale-95 transition; }
-  .btn-outline { @apply flex items-center justify-center rounded-xl border bg-background px-3 py-3 text-sm font-bold text-foreground active:scale-95 transition; }
+  .btn-primary { @apply flex items-center justify-center rounded-xl bg-primary px-3 py-3 text-sm font-bold text-primary-foreground active:scale-95 transition min-h-11 disabled:opacity-60; }
+  .btn-outline { @apply flex items-center justify-center rounded-xl border bg-background px-3 py-3 text-sm font-bold text-foreground active:scale-95 transition min-h-11 disabled:opacity-60; }
```

Também receberam `min-h-11`: o botão "Excluir" de cliente e de pedido, os botões de duração (15/30/45/60/90 dias) e o botão "Ainda não tem conta? Criar conta".

---

## 11. Movimento respeita o pedido do aparelho

Para quem configura "reduzir movimento" no Android ou iOS, animações e transições praticamente desaparecem.

**`src/styles.css`**

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

---

## 12. Ajustes menores de semântica

| Ajuste | Onde | Para quê |
| --- | --- | --- |
| `min-h-screen` → `min-h-dvh` | todas as telas | altura correta na barra de endereço do celular |
| `type="button"` em todos os botões | painel e entrar | evita enviar formulário sem querer |
| `aria-expanded={show}` | botão "+ Nova cliente" | diz se o formulário está aberto |
| `role="group"` + `aria-labelledby="dur-label"` | botões de duração | agrupa as opções sob uma pergunta |
| `aria-pressed={days === n}` | botões de duração | diz qual duração está escolhida |
| `aria-label="Pedidos registrados"` | lista de pedidos | nomeia a lista |
| `aria-label="Nova cliente"` | formulário de cliente | nomeia o formulário |
| `type="search"` | campo de busca | teclado e leitor de tela tratados como busca |
| `type="tel"` | campos de telefone | teclado numérico no celular |
| `min-w-0` no bloco do nome | lista de clientes | nome grande quebra em vez de estourar a tela |

---

## Como conferir

1. Abra o app e aperte `Tab` repetidamente: o contorno deve aparecer em cada botão e campo, e o atalho "Pular para o conteúdo" deve surgir primeiro.
2. Ligue o TalkBack (Android) ou o VoiceOver (iPhone) e navegue pela aba **Hoje**: cada botão deve anunciar o nome da cliente.
3. Digite em um campo: o rótulo deve continuar visível acima dele.
4. Ative "Reduzir movimento" no sistema e veja se as transições somem.

## O que ainda não foi verificado

A conformidade completa com as WCAG 2.2 AA não foi atestada: não houve teste com um leitor de tela real, nem varredura automática de acessibilidade. Vale testar no aparelho antes de mostrar às consultoras.

## Referência

- WCAG 2.2 — 1.3.1 Informações e Relações, 1.4.3 Contraste Mínimo, 2.1.1 Teclado, 2.4.1 Pular Blocos, 2.4.6 Títulos e Rótulos, 2.4.7 Foco Visível, 2.5.5 Alvo de Toque, 2.3.3 Animação por Interação.
