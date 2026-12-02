export type CatalogProduct = { id: string; category: string; name: string; price: number | null };

// Suggested retail prices, not an official supplier price list. Stored orders keep their original prices.
const groups: { category: string; names: string[] }[] = [
  { category: "Perfumes", names: ["Perfume Floral 50 ml", "Perfume Amadeirado 50 ml", "Perfume Cítrico 50 ml", "Perfume Oriental 50 ml", "Perfume Frutal 50 ml"] },
  { category: "Batons", names: ["Batom Matte Vermelho", "Batom Cremoso Rosa", "Batom Nude", "Batom Vinho", "Batom Coral"] },
  { category: "Esmaltes", names: ["Esmalte Vermelho", "Esmalte Rosa", "Esmalte Nude", "Esmalte Vinho", "Esmalte Branco"] },
  { category: "Hidratantes", names: ["Hidratante Corporal de Algodão 200 ml", "Hidratante Corporal de Karité 200 ml", "Hidratante Facial 50 g", "Hidratante para Mãos 50 g", "Hidratante para Pés 80 g"] },
  { category: "Balms", names: ["Balm Labial de Cacau", "Balm Labial de Morango", "Balm Labial de Menta", "Balm Labial de Baunilha", "Balm Labial sem Fragrância"] },
  { category: "Protetores solares", names: ["Protetor Facial FPS 30 50 g", "Protetor Facial FPS 50 50 g", "Protetor Facial FPS 70 50 g", "Protetor Corporal FPS 50 200 ml", "Protetor Labial FPS 30"] },
  { category: "Shampoos", names: ["Shampoo Hidratante 300 ml", "Shampoo para Cachos 300 ml", "Shampoo Antirresíduos 300 ml", "Shampoo para Cabelos Coloridos 300 ml", "Shampoo Nutritivo 300 ml"] },
  { category: "Condicionadores", names: ["Condicionador Hidratante 300 ml", "Condicionador para Cachos 300 ml", "Condicionador Reparador 300 ml", "Condicionador para Cabelos Coloridos 300 ml", "Condicionador Nutritivo 300 ml"] },
  { category: "Cremes de pentear", names: ["Creme de Pentear para Cachos 250 g", "Creme de Pentear para Ondas 250 g", "Creme de Pentear Antifrizz 250 g", "Creme de Pentear Nutritivo 250 g", "Creme de Pentear Reparador 250 g"] },
  { category: "Sombras", names: ["Sombra Marrom Matte", "Sombra Dourada", "Sombra Rosé", "Sombra Bronze", "Sombra Pérola"] },
  { category: "Pós faciais", names: ["Pó Facial Translúcido", "Pó Facial Claro", "Pó Facial Médio", "Pó Facial Escuro", "Pó Facial Banana"] },
  { category: "Blushes", names: ["Blush Rosa", "Blush Pêssego", "Blush Coral", "Blush Malva", "Blush Terracota"] },
  { category: "Bases", names: ["Base Líquida Tom 01 30 ml", "Base Líquida Tom 02 30 ml", "Base Líquida Tom 03 30 ml", "Base Líquida Tom 04 30 ml", "Base Líquida Tom 05 30 ml"] },
  { category: "Máscaras de cílios", names: ["Máscara de Cílios Volume", "Máscara de Cílios Alongadora", "Máscara de Cílios à Prova d’Água", "Máscara de Cílios Curvadora", "Máscara de Cílios Marrom"] },
  { category: "Lápis de olho", names: ["Lápis de Olho Preto", "Lápis de Olho Marrom", "Lápis de Olho Nude", "Lápis de Olho Azul", "Lápis de Olho Verde"] },
  { category: "Óleos corporais", names: ["Óleo Corporal de Amêndoas 100 ml", "Óleo Corporal de Lavanda 100 ml", "Óleo Corporal de Maracujá 100 ml", "Óleo Corporal de Coco 100 ml", "Óleo Corporal de Semente de Uva 100 ml"] },
  { category: "Máscaras capilares", names: ["Máscara Capilar de Karité 250 g", "Máscara Capilar de Argan 250 g", "Máscara Capilar de Coco 250 g", "Máscara Capilar Reconstrutora 250 g", "Máscara Capilar para Cachos 250 g"] },
  { category: "Cuidados faciais", names: ["Sérum Facial de Vitamina C 30 ml", "Sérum Facial de Ácido Hialurônico 30 ml", "Gel de Limpeza Facial 150 ml", "Água Micelar 200 ml", "Tônico Facial 150 ml"] },
  { category: "Maquiagem", names: ["Delineador Preto", "Iluminador Champagne", "Corretivo Claro", "Corretivo Médio", "Corretivo Escuro"] },
  { category: "Cuidados corporais", names: ["Esfoliante Corporal de Maracujá 200 g", "Sabonete Líquido de Erva-doce 200 ml", "Desodorante Natural de Lavanda 50 ml", "Gel de Banho de Verbena 200 ml", "Creme Corporal de Aveia 200 g"] },
];

const suggestedPrices: readonly (readonly number[])[] = [
  [89.9, 99.9, 84.9, 109.9, 89.9], // Perfumes
  [24.9, 22.9, 24.9, 26.9, 22.9], // Batons
  [9.9, 9.9, 10.9, 10.9, 9.9], // Esmaltes
  [34.9, 39.9, 49.9, 19.9, 24.9], // Hidratantes
  [14.9, 14.9, 15.9, 14.9, 16.9], // Balms
  [49.9, 59.9, 69.9, 74.9, 19.9], // Protetores solares
  [29.9, 32.9, 27.9, 34.9, 32.9], // Shampoos
  [29.9, 32.9, 34.9, 34.9, 32.9], // Condicionadores
  [29.9, 29.9, 32.9, 34.9, 34.9], // Cremes de pentear
  [19.9, 22.9, 22.9, 22.9, 19.9], // Sombras
  [34.9, 32.9, 32.9, 32.9, 34.9], // Pós faciais
  [29.9, 29.9, 29.9, 32.9, 32.9], // Blushes
  [49.9, 49.9, 49.9, 49.9, 49.9], // Bases
  [34.9, 34.9, 39.9, 36.9, 34.9], // Máscaras de cílios
  [14.9, 14.9, 16.9, 16.9, 16.9], // Lápis de olho
  [34.9, 39.9, 34.9, 32.9, 39.9], // Óleos corporais
  [39.9, 44.9, 39.9, 49.9, 42.9], // Máscaras capilares
  [69.9, 74.9, 34.9, 29.9, 32.9], // Cuidados faciais
  [24.9, 34.9, 29.9, 29.9, 29.9], // Maquiagem
  [34.9, 24.9, 29.9, 27.9, 39.9], // Cuidados corporais
];

export const productCatalog: CatalogProduct[] = groups.flatMap((group, g) =>
  group.names.map((name, i) => {
    const price = suggestedPrices[g]?.[i];
    if (price === undefined || price <= 0) throw new Error(`Preço não definido: ${name}`);
    return { id: `produto-${g * 5 + i + 1}`, category: group.category, name, price };
  }),
);

export const catalogCategories = groups.map((group) => group.category);