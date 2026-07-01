// Simple cart stored in memory + localStorage-free (per session via sessionStorage is fine here)
const Cart = {
  key: "tabtin_cart",

  read() {
    try {
      return JSON.parse(sessionStorage.getItem(this.key)) || [];
    } catch {
      return [];
    }
  },

  write(items) {
    sessionStorage.setItem(this.key, JSON.stringify(items));
    Cart.updateBadge();
  },

  add(product, qty = 1) {
    const items = Cart.read();
    const existing = items.find((i) => i.id === product.id);
    if (existing) {
      existing.qty += qty;
    } else {
      items.push({ id: product.id, name: product.name, price: product.price, image: product.image, qty });
    }
    Cart.write(items);
  },

  setQty(id, qty) {
    let items = Cart.read();
    if (qty <= 0) {
      items = items.filter((i) => i.id !== id);
    } else {
      const item = items.find((i) => i.id === id);
      if (item) item.qty = qty;
    }
    Cart.write(items);
  },

  remove(id) {
    Cart.write(Cart.read().filter((i) => i.id !== id));
  },

  clear() {
    Cart.write([]);
  },

  total() {
    return Cart.read().reduce((sum, i) => sum + i.price * i.qty, 0);
  },

  count() {
    return Cart.read().reduce((sum, i) => sum + i.qty, 0);
  },

  updateBadge() {
    document.querySelectorAll(".cart-count").forEach((el) => {
      el.textContent = Cart.count();
    });
  },
};

document.addEventListener("DOMContentLoaded", () => Cart.updateBadge());
