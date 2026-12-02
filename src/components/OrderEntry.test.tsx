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
beforeEach(() => { mocks.addOrders.mockReset(); mocks.addOrders.mockResolvedValue(undefined); });
afterEach(cleanup);

describe("New order selection", () => {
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