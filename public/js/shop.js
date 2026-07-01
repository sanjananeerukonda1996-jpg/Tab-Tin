let ALL_PRODUCTS = [];
let ACTIVE_FAMILY = "All";

async function fetchProducts() {
  const res = await fetch("/api/products");
  ALL_PRODUCTS = await res.json();
  return ALL_PRODUCTS;
}

function familyList(products) {
  const set = new Set(products.map((p) => p.family));
  return ["All", ...Array.from(set)];
}

function renderFilters(products) {
  const bar = document.getElementById("filterTags");
  bar.innerHTML = familyList(products)
    .map((f) => `<button class="filter-tag ${f === ACTIVE_FAMILY ? "active" : ""}" data-family="${f}">${f}</button>`)
    .join("");

  bar.querySelectorAll(".filter-tag").forEach((btn) => {
    btn.addEventListener("click", () => {
      ACTIVE_FAMILY = btn.dataset.family;
      applyFilters();
    });
  });
}

function applyFilters() {
  const search = document.getElementById("searchBox").value.toLowerCase();
  let list = ALL_PRODUCTS;
  if (ACTIVE_FAMILY !== "All") list = list.filter((p) => p.family === ACTIVE_FAMILY);
  if (search) list = list.filter((p) => p.name.toLowerCase().includes(search));
  renderGrid(list);
  renderFilters(ALL_PRODUCTS);
}

function renderGrid(products) {
  const grid = document.getElementById("pinGrid");
  if (products.length === 0) {
    grid.innerHTML = `<div class="empty-state">No pins match that filter — try clearing the search.</div>`;
    return;
  }

  grid.innerHTML = products
    .map((p, idx) => {
      const soldOut = p.stock <= 0;
      const tagClass = p.tag === "Limited" ? "limited" : "";
      return `
      <div class="pin-card" data-id="${p.id}">
        <div class="pin-hang" style="--sway-delay:${(idx % 6) * 0.4}s">
          <div class="pin-thread"></div>
          <div class="pin-card-inner" tabindex="0">
            ${p.tag ? `<div class="pin-tag ${tagClass}">${p.tag}</div>` : ""}
            <div class="pin-image"><img src="${p.image}" alt="${p.name} pin" loading="lazy"></div>
            <div class="pin-name">${p.name}</div>
            <div class="pin-family">${p.family} · ${soldOut ? "Sold out" : p.stock + " left"}</div>
            <div class="pin-row">
              <span class="pin-price">₹${p.price}</span>
              <button class="pin-add" data-id="${p.id}" ${soldOut ? "disabled" : ""}>${soldOut ? "Sold out" : "+ Add"}</button>
            </div>
          </div>
        </div>
      </div>`;
    })
    .join("");

  attachTiltHandlers();
  attachAddHandlers();
  observeReveal();
}

// 3D tilt on hover/mousemove — different from a simple orbit; cards tilt toward the cursor like a pin swinging on its hook
function attachTiltHandlers() {
  document.querySelectorAll(".pin-card-inner").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `rotateY(${x * 18}deg) rotateX(${-y * 18}deg)`;
    });
    card.addEventListener("mouseleave", () => {
      card.style.transform = "rotateY(0deg) rotateX(0deg)";
    });
  });
}

function attachAddHandlers() {
  document.querySelectorAll(".pin-add").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const product = ALL_PRODUCTS.find((p) => p.id === btn.dataset.id);
      if (!product) return;
      Cart.add(product, 1);
      renderCartDrawer();
      openCart();
    });
  });
}

function observeReveal() {
  const cards = document.querySelectorAll(".pin-card");
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );
  cards.forEach((c) => io.observe(c));
}

// ---- Cart drawer ----
function renderCartDrawer() {
  const items = Cart.read();
  const container = document.getElementById("cartItems");
  if (items.length === 0) {
    container.innerHTML = `<div class="empty-state">Your bag has no pins yet.</div>`;
  } else {
    container.innerHTML = items
      .map(
        (i) => `
      <div class="cart-item" data-id="${i.id}">
        <img src="${i.image}" alt="${i.name}">
        <div class="ci-info">
          <div class="ci-name">${i.name}</div>
          <div class="ci-price">₹${i.price} x ${i.qty}</div>
        </div>
        <div class="qty-controls">
          <button class="qty-minus">-</button>
          <span>${i.qty}</span>
          <button class="qty-plus">+</button>
        </div>
      </div>`
      )
      .join("");

    container.querySelectorAll(".cart-item").forEach((row) => {
      const id = row.dataset.id;
      row.querySelector(".qty-plus").addEventListener("click", () => {
        const item = Cart.read().find((i) => i.id === id);
        Cart.setQty(id, item.qty + 1);
        renderCartDrawer();
      });
      row.querySelector(".qty-minus").addEventListener("click", () => {
        const item = Cart.read().find((i) => i.id === id);
        Cart.setQty(id, item.qty - 1);
        renderCartDrawer();
      });
    });
  }
  document.getElementById("cartTotal").textContent = "₹" + Cart.total();
}

function openCart() {
  document.getElementById("cartDrawer").classList.add("open");
  document.getElementById("cartOverlay").classList.add("open");
}
function closeCart() {
  document.getElementById("cartDrawer").classList.remove("open");
  document.getElementById("cartOverlay").classList.remove("open");
}

async function checkout() {
  const items = Cart.read();
  if (items.length === 0) return;

  const name = prompt("Name for this order:");
  if (!name) return;

  const res = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      items: items.map((i) => ({ id: i.id, qty: i.qty })),
      customer: { name },
    }),
  });

  if (res.ok) {
    const order = await res.json();
    alert(`Order confirmed! ID: ${order.id}\nTotal: ₹${order.total}`);
    Cart.clear();
    renderCartDrawer();
    closeCart();
    fetchProducts().then(() => applyFilters());
  } else {
    const err = await res.json();
    alert("Checkout failed: " + err.error);
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  await fetchProducts();
  renderFilters(ALL_PRODUCTS);
  renderGrid(ALL_PRODUCTS);
  renderCartDrawer();

  document.getElementById("searchBox").addEventListener("input", applyFilters);
  document.getElementById("cartOpenBtn").addEventListener("click", openCart);
  document.getElementById("cartCloseBtn").addEventListener("click", closeCart);
  document.getElementById("cartOverlay").addEventListener("click", closeCart);
  document.getElementById("checkoutBtn").addEventListener("click", checkout);
});
