import { describe, expect, it } from "vitest";
import { productCatalog } from "./product-catalog";
import { clientOrders, ordersTotal, orderReport } from "./order-summary";
import type { Order } from "./store";

const orders: Order[] = [
  { id: "1", clientId: "a", product: "Perfume Floral", date: "2026-12-02", days: 30, value: 89.9 },
  { id: "2", clientId: "a", product: "Batom Rosa", date: "2026-12-02", days: 30, value: 24.9 },
  { id: "3", clientId: "b", product: "Shampoo", date: "2026-12-02", days: 30, value: 50 },
];

describe("Catalog and customer order totals", () => {
  it("contains exactly 100 distinct products", () => {
    expect(productCatalog).toHaveLength(100);
    expect(new Set(productCatalog.map((product) => product.id)).size).toBe(100);
    expect(new Set(productCatalog.map((product) => product.name)).size).toBe(100);
  });
  it("provides a positive preset price for all 100 products", () => {
    expect(productCatalog.filter((product) => product.price !== null && product.price > 0)).toHaveLength(100);
    expect(productCatalog.find((product) => product.id === "produto-1")?.price).toBe(89.9);
    expect(productCatalog.find((product) => product.id === "produto-6")?.price).toBe(24.9);
    expect(productCatalog.find((product) => product.id === "produto-100")?.price).toBe(39.9);
  });
  it("sums only the selected customer's registered orders", () => {
    expect(ordersTotal(clientOrders(orders, "a"))).toBe(114.8);
  });
  it("includes selected products in the accumulated total with cent precision", () => {
    expect(ordersTotal([...clientOrders(orders, "a"), { value: 0.1 }, { value: 0.2 }])).toBe(115.1);
  });
  it("reports the customer's products, amounts and total without other customers", () => {
    const report = orderReport({ id: "a", name: "Rose", phone: "81999999999" }, orders);
    expect(report).toContain("Perfume Floral — R$ 89,90");
    expect(report).toContain("Batom Rosa — R$ 24,90");
    expect(report).toContain("Valor Total: R$ 114,80");
    expect(report).not.toContain("Shampoo");
  });
});