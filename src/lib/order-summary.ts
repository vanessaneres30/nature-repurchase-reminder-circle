import type { Client, Order } from "@/lib/store";

export const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export function ordersTotal(orders: ReadonlyArray<{ value: number }>) {
  return orders.reduce((cents, order) => cents + Math.round(order.value * 100), 0) / 100;
}

export function clientOrders(orders: readonly Order[], clientId: string) {
  return orders.filter((order) => order.clientId === clientId).sort((a, b) => a.date.localeCompare(b.date) || a.product.localeCompare(b.product));
}

export function orderReport(client: Client, orders: readonly Order[]) {
  const rows = clientOrders(orders, client.id);
  const lines = rows.map((order) => {
    const date = order.date.split("-").reverse().join("/");
    return `${date} · ${order.product} — ${money(order.value)}`;
  });
  return [`Naturê — Relatório de pedidos registrados`, `Cliente: ${client.name}`, "", ...lines, "", `Itens registrados: ${rows.length}`, `Valor Total: ${money(ordersTotal(rows))}`].join("\n");
}