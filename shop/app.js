"use strict";

const products = [
  {
    id: "field-notes",
    name: "Field Notes Set",
    category: "Paper",
    description: "Three pocket-sized notebooks for ideas on the go.",
    price: 14,
    oldPrice: 18,
    rating: "4.9",
    icon: "📓",
    color: "#e7d8bd",
    badge: "BESTSELLER",
    featured: true,
  },
  {
    id: "ceramic-mug",
    name: "Sunday Ceramic Mug",
    category: "Desk",
    description: "A hand-feel favorite for slow coffee mornings.",
    price: 24,
    rating: "4.8",
    icon: "☕",
    color: "#dce4d5",
    badge: "SMALL BATCH",
    featured: true,
  },
  {
    id: "canvas-tote",
    name: "Everyday Canvas Tote",
    category: "Carry",
    description: "A sturdy, roomy carry-all for your daily loop.",
    price: 32,
    rating: "4.9",
    icon: "👜",
    color: "#eadbd1",
    badge: "",
    featured: true,
  },
  {
    id: "desk-tray",
    name: "Catchall Desk Tray",
    category: "Desk",
    description: "A little landing spot for all the small things.",
    price: 18,
    rating: "4.7",
    icon: "🪴",
    color: "#e3e3ce",
    badge: "",
    featured: false,
  },
  {
    id: "gel-pens",
    name: "Color Study Gel Pens",
    category: "Paper",
    description: "Smooth-writing pens in a set of five easy hues.",
    price: 12,
    rating: "4.8",
    icon: "🖊️",
    color: "#dbe2ed",
    badge: "STAFF PICK",
    featured: false,
  },
  {
    id: "water-bottle",
    name: "Daytrip Bottle",
    category: "Carry",
    description: "Insulated stainless steel, ready for the long way.",
    price: 38,
    rating: "4.9",
    icon: "🧴",
    color: "#d5e5e3",
    badge: "",
    featured: false,
  },
];

const productGrid = document.querySelector("#product-grid");
const categoryFilters = document.querySelector("#category-filters");
const productCount = document.querySelector("#product-count");
const emptyResults = document.querySelector("#empty-results");
const searchInput = document.querySelector("#search-input");
const sortSelect = document.querySelector("#sort-select");
const cartItems = document.querySelector("#cart-items");
const cartEmpty = document.querySelector("#cart-empty");
const cartSubtotal = document.querySelector("#cart-subtotal");
const cartShipping = document.querySelector("#cart-shipping");
const cartTotal = document.querySelector("#cart-total");
const shippingHint = document.querySelector("#shipping-hint");
const checkoutButton = document.querySelector("#checkout-button");
const checkoutDialog = document.querySelector("#checkout-dialog");
const checkoutItems = document.querySelector("#checkout-items");
const checkoutSubtotal = document.querySelector("#checkout-subtotal");
const checkoutShipping = document.querySelector("#checkout-shipping");
const checkoutTotal = document.querySelector("#checkout-total");
const statusMessage = document.querySelector("#status-message");

const cart = new Map();
let activeCategory = "All";
let statusTimer;

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

function formatMoney(amount) {
  return money.format(amount);
}

function getProduct(productId) {
  return products.find((product) => product.id === productId);
}

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function showStatus(message) {
  statusMessage.textContent = message;
  statusMessage.classList.add("is-visible");
  window.clearTimeout(statusTimer);
  statusTimer = window.setTimeout(() => {
    statusMessage.classList.remove("is-visible");
  }, 2400);
}

function renderCategories() {
  const categories = ["All", ...new Set(products.map((product) => product.category))];
  categoryFilters.replaceChildren();

  categories.forEach((category) => {
    const button = makeElement("button", "filter-button", category);
    button.type = "button";
    button.dataset.category = category;
    button.setAttribute("aria-pressed", String(category === activeCategory));
    categoryFilters.append(button);
  });
}

function getVisibleProducts() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const visibleProducts = products.filter((product) => {
    const matchesCategory = activeCategory === "All" || product.category === activeCategory;
    const matchesSearch = `${product.name} ${product.category} ${product.description}`
      .toLowerCase()
      .includes(searchTerm);
    return matchesCategory && matchesSearch;
  });

  switch (sortSelect.value) {
    case "price-low":
      visibleProducts.sort((first, second) => first.price - second.price);
      break;
    case "price-high":
      visibleProducts.sort((first, second) => second.price - first.price);
      break;
    case "name":
      visibleProducts.sort((first, second) => first.name.localeCompare(second.name));
      break;
    default:
      visibleProducts.sort((first, second) => Number(second.featured) - Number(first.featured));
  }

  return visibleProducts;
}

function createProductCard(product) {
  const card = makeElement("article", "product-card");
  const visual = makeElement("div", "product-visual");
  visual.style.setProperty("--product-bg", product.color);

  const icon = makeElement("span", "product-emoji", product.icon);
  icon.setAttribute("aria-hidden", "true");
  visual.append(icon);

  if (product.badge) {
    visual.append(makeElement("span", "product-badge", product.badge));
  }

  const info = makeElement("div", "product-info");
  const meta = makeElement("div", "product-meta");
  meta.append(makeElement("span", "", product.category));
  meta.append(makeElement("span", "product-rating", `★ ${product.rating}`));

  const name = makeElement("h3", "", product.name);
  const description = makeElement("p", "product-description", product.description);
  const purchase = makeElement("div", "product-purchase");
  const price = makeElement("span", "product-price", formatMoney(product.price));

  if (product.oldPrice) {
    price.append(makeElement("del", "", formatMoney(product.oldPrice)));
  }

  const addButton = makeElement("button", "add-button");
  addButton.type = "button";
  addButton.dataset.addProduct = product.id;
  addButton.setAttribute("aria-label", `Add ${product.name} to your bag`);
  addButton.append(document.createTextNode("Add to bag "));
  addButton.append(makeElement("span", "", "+"));

  purchase.append(price, addButton);
  info.append(meta, name, description, purchase);
  card.append(visual, info);
  return card;
}

function renderProducts() {
  const visibleProducts = getVisibleProducts();
  productGrid.replaceChildren(...visibleProducts.map(createProductCard));
  productCount.textContent = `${visibleProducts.length} ${visibleProducts.length === 1 ? "OBJECT" : "OBJECTS"}`;
  emptyResults.hidden = visibleProducts.length > 0;
}

function getCartEntries() {
  return [...cart.entries()]
    .map(([productId, quantity]) => ({ product: getProduct(productId), quantity }))
    .filter((entry) => entry.product);
}

function getCartTotals() {
  const subtotal = getCartEntries().reduce(
    (sum, entry) => sum + entry.product.price * entry.quantity,
    0,
  );
  const shipping = subtotal === 0 ? 0 : subtotal >= 50 ? 0 : 6;
  return { subtotal, shipping, total: subtotal + shipping };
}

function createCartItem({ product, quantity }) {
  const row = makeElement("div", "cart-item");
  const art = makeElement("span", "cart-item-art", product.icon);
  art.style.setProperty("--product-bg", product.color);
  art.setAttribute("aria-hidden", "true");

  const details = makeElement("div", "cart-item-details");
  details.append(makeElement("p", "cart-item-name", product.name));
  details.append(makeElement("p", "cart-item-price", formatMoney(product.price)));

  const quantityControl = makeElement("div", "quantity-control");
  const decrease = makeElement("button", "quantity-button", "−");
  decrease.type = "button";
  decrease.dataset.cartAction = "decrease";
  decrease.dataset.productId = product.id;
  decrease.setAttribute("aria-label", `Decrease ${product.name} quantity`);

  const number = makeElement("span", "quantity-number", String(quantity));
  number.setAttribute("aria-label", `Quantity ${quantity}`);

  const increase = makeElement("button", "quantity-button", "+");
  increase.type = "button";
  increase.dataset.cartAction = "increase";
  increase.dataset.productId = product.id;
  increase.setAttribute("aria-label", `Increase ${product.name} quantity`);

  quantityControl.append(decrease, number, increase);
  details.append(quantityControl);

  const end = makeElement("div", "cart-item-end");
  end.append(makeElement("span", "cart-line-total", formatMoney(product.price * quantity)));
  const remove = makeElement("button", "remove-item", "Remove");
  remove.type = "button";
  remove.dataset.cartAction = "remove";
  remove.dataset.productId = product.id;
  remove.setAttribute("aria-label", `Remove ${product.name} from your bag`);
  end.append(remove);

  row.append(art, details, end);
  return row;
}

function renderCart() {
  const entries = getCartEntries();
  const itemCount = entries.reduce((sum, entry) => sum + entry.quantity, 0);
  const { subtotal, shipping, total } = getCartTotals();

  document.querySelector("#header-cart-count").textContent = String(itemCount);
  document.querySelector("#cart-heading-count").textContent = `(${itemCount})`;
  cartItems.replaceChildren(...entries.map(createCartItem));
  cartEmpty.hidden = entries.length > 0;
  cartItems.hidden = entries.length === 0;

  cartSubtotal.textContent = formatMoney(subtotal);
  cartShipping.textContent = subtotal === 0 ? "—" : shipping === 0 ? "Free" : formatMoney(shipping);
  cartTotal.textContent = formatMoney(total);
  shippingHint.textContent = subtotal >= 50
    ? "Nice — your order ships free."
    : subtotal > 0
      ? `${formatMoney(50 - subtotal)} away from free shipping.`
      : "Free shipping on orders over $50.";
  checkoutButton.disabled = entries.length === 0;
}

function addToCart(productId) {
  const product = getProduct(productId);
  if (!product) return;

  cart.set(productId, (cart.get(productId) || 0) + 1);
  renderCart();
  showStatus(`${product.name} added to your bag.`);
}

function updateCart(productId, action) {
  const quantity = cart.get(productId);
  if (!quantity) return;

  if (action === "remove" || (action === "decrease" && quantity === 1)) {
    cart.delete(productId);
  } else if (action === "increase") {
    cart.set(productId, quantity + 1);
  } else if (action === "decrease") {
    cart.set(productId, quantity - 1);
  } else {
    return;
  }

  renderCart();
}

function createCheckoutItem({ product, quantity }) {
  const row = makeElement("div", "checkout-item");
  const art = makeElement("span", "checkout-item-art", product.icon);
  art.style.setProperty("--product-bg", product.color);
  art.setAttribute("aria-hidden", "true");

  const name = makeElement("span", "checkout-item-name", product.name);
  name.append(makeElement("span", "checkout-item-quantity", `× ${quantity}`));
  const total = makeElement("span", "checkout-item-price", formatMoney(product.price * quantity));
  row.append(art, name, total);
  return row;
}

function openCheckoutPreview() {
  const entries = getCartEntries();
  if (entries.length === 0) return;

  const { subtotal, shipping, total } = getCartTotals();
  checkoutItems.replaceChildren(...entries.map(createCheckoutItem));
  checkoutSubtotal.textContent = formatMoney(subtotal);
  checkoutShipping.textContent = shipping === 0 ? "Free" : formatMoney(shipping);
  checkoutTotal.textContent = formatMoney(total);
  checkoutDialog.showModal();
}

categoryFilters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;

  activeCategory = button.dataset.category;
  renderCategories();
  renderProducts();
});

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-add-product]");
  if (button) addToCart(button.dataset.addProduct);
});

cartItems.addEventListener("click", (event) => {
  const button = event.target.closest("[data-cart-action]");
  if (button) updateCart(button.dataset.productId, button.dataset.cartAction);
});

searchInput.addEventListener("input", renderProducts);
sortSelect.addEventListener("change", renderProducts);
checkoutButton.addEventListener("click", openCheckoutPreview);
document.querySelector("#close-checkout").addEventListener("click", () => checkoutDialog.close());
checkoutDialog.addEventListener("click", (event) => {
  if (event.target === checkoutDialog) checkoutDialog.close();
});
document.querySelector("#confirm-demo-order").addEventListener("click", () => {
  cart.clear();
  renderCart();
  checkoutDialog.close();
  showStatus("Demo order complete — thanks for stopping by!");
});

renderCategories();
renderProducts();
renderCart();
