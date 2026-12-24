/* Products whose name or category contains the text. Empty text matches nothing. */
export function matchProducts(products, query) {
  const text = query.trim().toLowerCase();
  if (!text) return [];
  return products.filter(p =>
    p.name.toLowerCase().includes(text) || p.category?.toLowerCase().includes(text));
}
