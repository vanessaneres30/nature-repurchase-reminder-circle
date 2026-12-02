import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Order } from "@/lib/store";

const mocks = vi.hoisted(() => ({ addOrders: vi.fn(), removeOrder: vi.fn() }));
vi.mock("@/lib/store", () => ({
  actions: mocks,
  today: () => "2026-12-02",
  reminderDate: () => "2027-01-01",
  waLink: (phone: string, message: string) => `https://wa.me/55${phone}?text=${encodeURIComponent(message)}`,
}));
import { OrderEntry } from "./OrderEntry";

const clients = [{ id: "rose", name: "Rose", phone: "81999999999" }];
const catalog = [
  { id: "perfume", category: "Perfumes", name: "Perfume Floral", price: 89.9 },
  { id: "batom", category: "Batons", name: "Batom Rosa", price: 24.9 },
  { id: "pending", category: "Esmaltes", name: "Esmalte sem preço", price: null },
];
beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  mocks.addOrders.mockReset(); mocks.addOrders.mockResolvedValue(undefined);
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("New order selection", () => {
  it("requires opting in to edit and stores the manual price in totals and reports without changing the catalog", async () => {
    const { rerender } = render(<OrderEntry clients={clients} orders={[]} catalog={catalog} />);
    fireEvent.change(screen.getByLabelText("Cliente"), { target: { value: "rose" } });
    fireEvent.change(screen.getByLabelText("Produtos"), { target: { value: "perfume" } });
    expect(screen.getByLabelText("Valor")).toHaveAttribute("readonly");
    fireEvent.click(screen.getByRole("checkbox", { name: "Editar valor do pedido?" }));
    expect(screen.getByLabelText("Valor")).not.toHaveAttribute("readonly");
    fireEvent.change(screen.getByLabelText("Valor"), { target: { value: "79,90" } });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar produto" }));
    expect(screen.getByTestId("client-total")).toHaveTextContent("79,90");
    fireEvent.click(screen.getByRole("button", { name: "Registrar pedidos selecionados" }));
    const order: Order = { id: "manual", clientId: "rose", product: "Perfume Floral", value: 79.9, date: "2026-12-02", days: 30 };
    await waitFor(() => expect(mocks.addOrders).toHaveBeenCalledWith([{ clientId: order.clientId, product: order.product, value: 79.9, date: order.date, days: order.days }]));
    rerender(<OrderEntry clients={clients} orders={[order]} catalog={catalog} />);
    await waitFor(() => {
      const report = screen.getByLabelText("Relatório de pedidos registrados");
      expect(report instanceof HTMLTextAreaElement ? report.value : "").toContain("Perfume Floral — R$ 79,90");
    });
    expect(screen.getByTestId("client-total")).toHaveTextContent("79,90");
    expect(decodeURIComponent(screen.getByRole("link", { name: "Enviar relatório pelo WhatsApp" }).getAttribute("href") ?? "")).toContain("Valor Total: R$ 79,90");
    expect(catalog[0]?.price).toBe(89.9);
  });
  it("restores suggested prices when unchecked or another product is selected", () => {
    render(<OrderEntry clients={clients} orders={[]} catalog={catalog} />);
    fireEvent.change(screen.getByLabelText("Cliente"), { target: { value: "rose" } });
    fireEvent.change(screen.getByLabelText("Produtos"), { target: { value: "perfume" } });
    const checkbox = screen.getByRole("checkbox", { name: "Editar valor do pedido?" });
    fireEvent.click(checkbox);
    fireEvent.change(screen.getByLabelText("Valor"), { target: { value: "79,90" } });
    fireEvent.click(checkbox);
    expect(screen.getByLabelText("Valor")).toHaveValue("R$ 89,90");
    fireEvent.click(checkbox);
    fireEvent.change(screen.getByLabelText("Produtos"), { target: { value: "batom" } });
    expect(checkbox).not.toBeChecked();
    expect(screen.getByLabelText("Valor")).toHaveValue("R$ 24,90");
    expect(screen.getByLabelText("Valor")).toHaveAttribute("readonly");
  });
  it.each(["", "-1", "abc", "79,999", "Infinity"])("blocks invalid manual price %s", (value) => {
    render(<OrderEntry clients={clients} orders={[]} catalog={catalog} />);
    fireEvent.change(screen.getByLabelText("Cliente"), { target: { value: "rose" } });
    fireEvent.change(screen.getByLabelText("Produtos"), { target: { value: "perfume" } });
    fireEvent.click(screen.getByRole("checkbox", { name: "Editar valor do pedido?" }));
    fireEvent.change(screen.getByLabelText("Valor"), { target: { value } });
    expect(screen.getByRole("button", { name: "Adicionar produto" })).toBeDisabled();
    expect(mocks.addOrders).not.toHaveBeenCalled();
  });
  it.each(["0", "79.90"])("accepts valid manual price %s", (value) => {
    render(<OrderEntry clients={clients} orders={[]} catalog={catalog} />);
    fireEvent.change(screen.getByLabelText("Cliente"), { target: { value: "rose" } });
    fireEvent.change(screen.getByLabelText("Produtos"), { target: { value: "perfume" } });
    fireEvent.click(screen.getByRole("checkbox", { name: "Editar valor do pedido?" }));
    fireEvent.change(screen.getByLabelText("Valor"), { target: { value } });
    expect(screen.getByRole("button", { name: "Adicionar produto" })).toBeEnabled();
  });
  it("fills the fixed price, sums selections and registers both products", async () => {
    const { rerender } = render(<OrderEntry clients={clients} orders={[]} catalog={catalog} />);
    fireEvent.change(screen.getByLabelText("Cliente"), { target: { value: "rose" } });
    fireEvent.change(screen.getByLabelText("Produtos"), { target: { value: "perfume" } });
    expect(screen.getByLabelText("Valor")).toHaveValue("R$ 89,90");
    fireEvent.click(screen.getByRole("button", { name: "Adicionar produto" }));
    fireEvent.change(screen.getByLabelText("Produtos"), { target: { value: "batom" } });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar produto" }));
    expect(screen.getByTestId("client-total")).toHaveTextContent("114,80");
    fireEvent.click(screen.getByRole("button", { name: "Registrar pedidos selecionados" }));
    await waitFor(() => expect(mocks.addOrders).toHaveBeenCalledWith([
      { clientId: "rose", product: "Perfume Floral", value: 89.9, date: "2026-12-02", days: 30 },
      { clientId: "rose", product: "Batom Rosa", value: 24.9, date: "2026-12-02", days: 30 },
    ]));
    const registered: Order[] = [
      { id: "1", clientId: "rose", product: "Perfume Floral", value: 89.9, date: "2026-12-02", days: 30 },
      { id: "2", clientId: "rose", product: "Batom Rosa", value: 24.9, date: "2026-12-02", days: 30 },
    ];
    rerender(<OrderEntry clients={clients} orders={registered} catalog={catalog} />);
    await waitFor(() => {
      const report = screen.getByLabelText("Relatório de pedidos registrados");
      expect(report instanceof HTMLTextAreaElement ? report.value : "").toContain("Valor Total: R$ 114,80");
    });
    const link = screen.getByRole("link", { name: "Enviar relatório pelo WhatsApp" });
    expect(decodeURIComponent(link.getAttribute("href") ?? "")).toContain("Perfume Floral — R$ 89,90");
  });
  it("does not allow unpriced products to be added or registered", () => {
    render(<OrderEntry clients={clients} orders={[]} catalog={catalog} />);
    fireEvent.change(screen.getByLabelText("Cliente"), { target: { value: "rose" } });
    fireEvent.change(screen.getByLabelText("Produtos"), { target: { value: "pending" } });
    expect(screen.getByRole("button", { name: "Adicionar produto" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Registrar pedidos selecionados" })).toBeDisabled();
  });
  it("keeps selected products when saving fails", async () => {
    mocks.addOrders.mockRejectedValue(new Error("Falha ao registrar"));
    render(<OrderEntry clients={clients} orders={[]} catalog={catalog} />);
    fireEvent.change(screen.getByLabelText("Cliente"), { target: { value: "rose" } });
    fireEvent.change(screen.getByLabelText("Produtos"), { target: { value: "perfume" } });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar produto" }));
    fireEvent.click(screen.getByRole("button", { name: "Registrar pedidos selecionados" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Registrar pedidos selecionados" })).toBeEnabled());
    expect(screen.getByTestId("client-total")).toHaveTextContent("89,90");
  });
});