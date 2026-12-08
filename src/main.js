import "./style.css";
import axios from "axios";
import { getProducts, getByCategory, searchProducts, getProduct, getCategories } from "./api/products.js";

const $ = (selector) => document.querySelector(selector);
const grid = $("#grid");
const statusText = $("#status");
const more = $("#more");
const search = $("#search");
const category = $("#category");
const dialog = $("#details");
const safe = (value) => String(value).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

let shown = 0;
let controller;

const card = ({ id, thumbnail, title, price, rating }) => `
  <li><button data-id="${id}" class="h-full w-full rounded-xl bg-white p-3 text-left hover:ring-4 hover:ring-cyan-300">
    <img src="${safe(thumbnail)}" alt="" class="aspect-square w-full object-contain">
    <h2 class="font-bold">${safe(title)}</h2>
    <p>$${safe(price)}</p>
    <p class="text-sm text-indigo-700">Rating: ${safe(rating)}</p>
  </button></li>`;

const skeleton = '<li class="h-56 animate-pulse rounded-xl bg-indigo-200"></li>'.repeat(8);

const fetchPage = (options) => {
  const q = search.value.trim();
  if (q) return searchProducts(q, options);
  if (category.value) return getByCategory(category.value, options);
  return getProducts(options);
};

// append = true is used by "Load more"
const load = async (append = false) => {
  controller?.abort(); // cancel the previous request
  controller = new AbortController();
  if (!append) {
    shown = 0;
    grid.innerHTML = skeleton;
  }
  more.hidden = true;
  statusText.textContent = "Loading…";
  try {
    const { products, total } = await fetchPage({ skip: shown, signal: controller.signal });
    if (!append) grid.innerHTML = "";
    grid.insertAdjacentHTML("beforeend", products.map(card).join(""));
    shown += products.length;
    statusText.textContent = total ? `Showing ${shown} of ${total}` : "No products found.";
    more.hidden = shown >= total;
  } catch (error) {
    if (axios.isCancel(error)) return;
    if (!append) grid.innerHTML = "";
    statusText.textContent = `Could not load products: ${error.message}. Please try again.`;
    more.hidden = !append;
  }
};

const loadCategories = async () => {
  try {
    const slugs = await getCategories();
    category.insertAdjacentHTML("beforeend",
      slugs.map((slug) => `<option value="${safe(slug)}">${safe(slug)}</option>`).join(""));
  } catch {
    category.options[0].textContent = "Categories unavailable";
  }
};

search.addEventListener("input", () => {
  category.value = "";
  load();
});
category.addEventListener("change", () => {
  search.value = "";
  load();
});
more.addEventListener("click", () => load(true));

// Product details
let selected;
grid.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-id]");
  if (!button) return;
  selected = button.dataset.id;
  const requested = selected;
  const body = $("#details-body");
  body.textContent = "Loading…";
  dialog.showModal();
  try {
    const { title, description, price, rating, stock, brand, category: type, images } = await getProduct(requested);
    if (requested !== selected) return;
    body.innerHTML = `
      <img src="${safe(images[0])}" alt="${safe(title)}" class="mx-auto h-48 object-contain">
      <h2 class="text-2xl font-bold">${safe(title)}</h2>
      <p class="my-2">${safe(description)}</p>
      <p>Price: $${safe(price)}</p>
      <p>Rating: ${safe(rating)}</p>
      <p>Stock: ${safe(stock)}</p>
      <p>Brand: ${safe(brand ?? "Not listed")}</p>
      <p>Category: ${safe(type)}</p>`;
  } catch (error) {
    if (requested === selected) body.textContent = `Could not load details: ${error.message}`;
  }
});

// Start both requests together (parallel)
Promise.all([loadCategories(), load()]);
