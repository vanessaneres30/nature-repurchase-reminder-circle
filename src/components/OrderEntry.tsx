import { useState } from "react";
import { Plus, Trash2, Send, FileText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { actions, today, reminderDate, waLink, type Client, type Order } from "@/lib/store";
import { productCatalog, catalogCategories, type CatalogProduct } from "@/lib/product-catalog";
import { clientOrders, money, ordersTotal, orderReport } from "@/lib/order-summary";

type SelectedItem = { key: number; product: string; value: number; date: string; days: number };
const shortDate = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString("pt-BR");
const failure = (error: unknown) => toast.error(error instanceof Error ? error.message : "Não foi possível salvar. Tente novamente.");

export function OrderEntry({ clients, orders, catalog = productCatalog }: { clients: Client[]; orders: Order[]; catalog?: CatalogProduct[] }) {
  const [clientId, setClientId] = useState("");
  const [productId, setProductId] = useState("");
  const [editValue, setEditValue] = useState(false);
  const [manualValue, setManualValue] = useState("");
  const [date, setDate] = useState(today());
  const [days, setDays] = useState(30);
  const [items, setItems] = useState<SelectedItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const client = clients.find((row) => row.id === clientId);
  const product = catalog.find((row) => row.id === productId);
  const validManualValue = /^\d+(?:[,.]\d{1,2})?$/.test(manualValue.trim());
  const value = editValue ? (validManualValue ? Number(manualValue.trim().replace(",", ".")) : null) : product?.price;
  const validValue = value !== null && value !== undefined && Number.isFinite(value) && value >= 0;
  const registered = client ? clientOrders(orders, client.id) : [];
  const selectedTotal = ordersTotal(items);
  const total = ordersTotal([...registered, ...items]);
  const categories = [...new Set([...catalogCategories, ...catalog.map((row) => row.category)])];
  const pendingPrices = catalog.some((row) => row.price === null);
  const report = client ? orderReport(client, orders) : "";
  const validPhone = Boolean(client && client.phone.replace(/\D/g, "").length >= 10);
  const changeClient = (id: string) => {
    if (items.length && !window.confirm("Trocar a cliente e descartar os produtos ainda não registrados?")) return;
    setClientId(id); setItems([]); setReportOpen(false); setProductId(""); setEditValue(false); setManualValue("");
  };
  const add = () => {
    if (!client || !product || product.price === null || !date || !validValue || value === null || value === undefined) return;
    setItems((rows) => [...rows, { key: (rows.at(-1)?.key ?? 0) + 1, product: product.name, value, date, days }]);
    setProductId(""); setEditValue(false); setManualValue("");
  };
  const save = async () => {
    if (!client || items.length === 0 || saving) return;
    setSaving(true);
    try {
      await actions.addOrders(items.map((item) => ({ clientId: client.id, product: item.product, value: item.value, date: item.date, days: item.days })));
      setItems([]); setProductId(""); setReportOpen(true);
      toast.success("Pedidos registrados; relatório atualizado");
    } catch (error) { failure(error); }
    finally { setSaving(false); }
  };
  return (
    <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
      <form aria-label="Novo Pedido" className="space-y-4" onSubmit={(event) => { event.preventDefault(); void save(); }}>
        <h2 className="font-display text-2xl">Novo Pedido</h2>
        <label className="block text-sm font-semibold">Cliente<select aria-label="Cliente" className="field" required disabled={saving} value={clientId} onChange={(event) => changeClient(event.target.value)}>
          <option value="">Escolha a cliente</option>
          {clients.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}
        </select></label>
        {pendingPrices && <p role="status" className="text-sm text-muted-foreground">Catálogo com 100 produtos. Valores aguardando definição; produtos sem preço não podem ser registrados.</p>}
        {!pendingPrices && <p className="text-sm text-muted-foreground">Preços sugeridos em reais; não correspondem a uma tabela oficial de fornecedores.</p>}
        <label className="block text-sm font-semibold">Produtos<select aria-label="Produtos" className="field" disabled={!client || saving} value={productId} onChange={(event) => { setProductId(event.target.value); setEditValue(false); setManualValue(""); }}>
          <option value="">Selecione um produto</option>
          {categories.map((category) => {
            const products = catalog.filter((row) => row.category === category);
            return products.length ? <optgroup label={category} key={category}>{products.map((row) => <option key={row.id} value={row.id}>{row.name}{row.price === null ? " — preço pendente" : ` — ${money(row.price)}`}</option>)}</optgroup> : null;
          })}
        </select></label>
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm font-semibold">Data<input type="date" required disabled={saving} className="field" value={date} onChange={(event) => setDate(event.target.value)} /></label>
          <label className="text-sm font-semibold">Valor<input className="field" readOnly={!editValue} disabled={saving} inputMode="decimal" aria-invalid={editValue && !validValue} aria-describedby={editValue ? "order-value-help" : undefined} value={editValue ? manualValue : product?.price !== null && product?.price !== undefined ? money(product.price) : "—"} onChange={(event) => setManualValue(event.target.value)} /></label>
        </div>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold">
          <Checkbox checked={editValue} disabled={!product || product.price === null || saving} onCheckedChange={(checked) => { setEditValue(checked === true); setManualValue(product?.price?.toFixed(2).replace(".", ",") ?? ""); }} />
          Editar valor do pedido?
        </label>
        {editValue && <p id="order-value-help" className={validValue ? "text-sm text-muted-foreground" : "text-sm text-destructive"} role={validValue ? "status" : "alert"}>{validValue ? "Informe o valor em reais. A alteração vale apenas para este produto no pedido." : "Informe um valor igual ou maior que zero, com até duas casas decimais (ex.: 79,90)."}</p>}
        <fieldset disabled={saving}>
          <legend className="mb-2 text-sm font-semibold">Dura quantos dias?</legend>
          <div className="grid grid-cols-5 gap-2">{[15, 30, 45, 60, 90].map((value) => <Button type="button" key={value} aria-pressed={days === value} variant={days === value ? "default" : "outline"} className="h-11 px-1" onClick={() => setDays(value)}>{value}</Button>)}</div>
        </fieldset>
        <p className="text-sm" aria-live="polite">Lembrete em <b>{shortDate(reminderDate({ date: date || today(), days }))}</b></p>
        <Button type="button" className="min-h-11 w-full" variant="outline" disabled={!client || !product || product.price === null || !date || !validValue || saving} onClick={add}><Plus />Adicionar produto</Button>
        {items.length > 0 && <ul aria-label="Produtos selecionados" className="divide-y border-y">{items.map((item) => <li key={item.key} className="flex items-center gap-3 py-3">
          <div className="min-w-0 flex-1"><p className="break-words text-sm font-semibold">{item.product}</p><p className="text-xs text-muted-foreground">{shortDate(item.date)} · lembrete em {item.days} dias</p><p className="text-sm">{money(item.value)}</p></div>
          <Button type="button" size="icon" variant="ghost" className="h-11 w-11 shrink-0 text-destructive" disabled={saving} aria-label={`Remover ${item.product} da seleção`} title="Remover produto" onClick={() => setItems((rows) => rows.filter((row) => row.key !== item.key))}><Trash2 /></Button>
        </li>)}</ul>}
        <dl className="space-y-2 border-y py-4" aria-live="polite">
          <div className="flex justify-between gap-3 text-sm"><dt>Pedidos registrados</dt><dd>{money(ordersTotal(registered))}</dd></div>
          <div className="flex justify-between gap-3 text-sm"><dt>Produtos selecionados</dt><dd>{money(selectedTotal)}</dd></div>
          <div className="flex justify-between gap-3 text-lg font-bold"><dt>Valor Total</dt><dd data-testid="client-total">{money(total)}</dd></div>
          {client && <p className="text-xs text-muted-foreground">Total acumulado de {client.name}</p>}
        </dl>
        <Button className="min-h-11 w-full" disabled={!client || !items.length || saving} aria-busy={saving}>{saving ? "Registrando…" : "Registrar pedidos selecionados"}</Button>
      </form>
      <section className="min-w-0 space-y-4" aria-label="Relatório da cliente">
        <h2 className="font-display text-2xl">Pedidos e relatório</h2>
        {!client ? <p className="text-sm text-muted-foreground">Nenhuma cliente selecionada.</p> : <>
          <h3 className="break-words text-lg font-bold">{client.name}</h3>
          <p className="text-sm">{registered.length} {registered.length === 1 ? "item registrado" : "itens registrados"} · <b>{money(ordersTotal(registered))}</b></p>
          <Button type="button" variant="outline" className="min-h-11 w-full" disabled={!registered.length || saving} aria-expanded={reportOpen} onClick={() => setReportOpen(!reportOpen)}><FileText />{reportOpen ? "Fechar relatório" : "Ver relatório"}</Button>
          {reportOpen && <textarea readOnly aria-label="Relatório de pedidos registrados" value={report} rows={10} className="field text-sm" />}
          <Button asChild variant="default" className="min-h-11 w-full whitespace-normal" disabled={!validPhone || !registered.length || saving || items.length > 0}>
            <a href={validPhone && registered.length && !saving && !items.length ? waLink(client.phone, report) : undefined} aria-disabled={!validPhone || !registered.length || saving || items.length > 0} target="_blank" rel="noreferrer" onClick={(event) => { if (!validPhone || !registered.length || saving || items.length) event.preventDefault(); }}><Send />Enviar relatório pelo WhatsApp</a>
          </Button>
          {!validPhone && <p className="text-sm text-muted-foreground">Cliente sem WhatsApp válido cadastrado.</p>}
          {items.length > 0 && <p className="text-sm text-muted-foreground">Há produtos selecionados que ainda não foram registrados. Registre-os antes de enviar o relatório.</p>}
          <ul aria-label="Pedidos registrados" className="grid gap-3">{[...registered].reverse().map((order) => <li key={order.id} className="rounded-lg border bg-card p-4">
            <div className="flex items-start justify-between gap-3"><p className="min-w-0 break-words font-semibold">{order.product}</p><p className="shrink-0 font-semibold">{money(order.value)}</p></div>
            <p className="mt-1 text-sm text-muted-foreground">{shortDate(order.date)} · repor {shortDate(reminderDate(order))}{order.contacted ? " · contatada" : ""}</p>
            <Button type="button" variant="ghost" className="mt-1 min-h-11 text-destructive" aria-label={`Excluir pedido ${order.product} de ${client.name}`} onClick={() => { if (window.confirm(`Excluir o pedido ${order.product}?`)) void actions.removeOrder(order.id).catch(failure); }}><Trash2 />Excluir</Button>
          </li>)}</ul>
        </>}
      </section>
    </div>
  );
}