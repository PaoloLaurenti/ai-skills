export function findProducts(products, words) {
  return products.filter((product) => !product.archived && product.name.includes(words));
}
