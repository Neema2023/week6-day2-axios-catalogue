import { dummy } from "./client.js";

// Each list function returns { products, total, skip, limit }
export async function getProducts({ limit = 12, skip = 0, signal } = {}) {
  const { data } = await dummy.get("/products", { params: { limit, skip }, signal });
  return data;
}

export async function getByCategory(slug, { limit = 12, skip = 0, signal } = {}) {
  const { data } = await dummy.get(`/products/category/${slug}`, { params: { limit, skip }, signal });
  return data;
}

export async function searchProducts(q, { limit = 12, skip = 0, signal } = {}) {
  const { data } = await dummy.get("/products/search", { params: { q, limit, skip }, signal });
  return data;
}

export async function getProduct(id) {
  const { data } = await dummy.get(`/products/${id}`);
  return data;
}

export async function getCategories() {
  const { data } = await dummy.get("/products/category-list");
  return data;
}
