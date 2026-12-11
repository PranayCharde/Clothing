const apiBase = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export async function fetchCatalog() {
  const response = await fetch(`${apiBase}/api/products?limit=48&sort=newest`, { signal: AbortSignal.timeout(3500) });
  if (!response.ok) throw new Error('Could not load the catalog.');
  const { items } = await response.json();
  return items.map(product => ({ id: product._id, name: product.name, category: product.category, type: product.type, price: product.price, old: product.compareAtPrice || null, tag: product.tags?.[0]?.toUpperCase() || 'MADE TO TREASURE', color: '#c8a293', image: product.images?.[0]?.url || '', detail: product.description, stock: product.stock }));
}

export const productImage = (product, width=800) => product.image?.startsWith('http') ? product.image : `https://images.unsplash.com/${product.image}?auto=format&fit=crop&w=${width}&q=85`;
