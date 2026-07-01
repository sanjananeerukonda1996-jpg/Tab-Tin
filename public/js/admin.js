function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2200);
}

function switchTab(name) {
  document.querySelectorAll(".admin-tab").forEach((b) => b.classList.toggle("active", b.dataset.tab === name));
  document.querySelectorAll(".admin-panel").forEach((p) => p.classList.toggle("active", p.id === "panel-" + name));
}

async function loadProducts() {
  const res = await fetch("/api/products");
  const products = await res.json();
  const tbody = document.getElementById("productRows");
  tbody.innerHTML = products
    .map(
      (p) => `
    <tr data-id="${p.id}">
      <td><img src="${p.image}" alt=""></td>
      <td>${p.name}</td>
      <td>${p.family}</td>
      <td>₹${p.price}</td>
      <td>${p.stock}</td>
      <td>${p.tag || "-"}</td>
      <td class="row-actions">
        <button class="edit-btn">Edit</button>
        <button class="danger delete-btn">Delete</button>
      </td>
    </tr>`
    )
    .join("");

  tbody.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      const id = e.target.closest("tr").dataset.id;
      if (!confirm("Delete this product?")) return;
      await fetch("/api/products/" + id, { method: "DELETE" });
      showToast("Product deleted");
      loadProducts();
    });
  });

  tbody.querySelectorAll(".edit-btn").forEach((btn) => {
    btn.addEventListener("click", async (e) => {
      const id = e.target.closest("tr").dataset.id;
      const product = products.find((p) => p.id === id);
      fillForm(product);
    });
  });
}

function fillForm(p) {
  const form = document.getElementById("productForm");
  form.dataset.editingId = p.id;
  form.name.value = p.name;
  form.family.value = p.family;
  form.price.value = p.price;
  form.stock.value = p.stock;
  form.tag.value = p.tag;
  form.colorway.value = p.colorway;
  form.image.value = p.image;
  form.description.value = p.description;
  document.getElementById("formTitle").textContent = "Editing: " + p.name;
}

function resetForm() {
  const form = document.getElementById("productForm");
  form.reset();
  delete form.dataset.editingId;
  document.getElementById("formTitle").textContent = "Add a new pin";
}

async function loadOrders() {
  const res = await fetch("/api/orders");
  const orders = await res.json();
  const tbody = document.getElementById("orderRows");
  if (orders.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5">No orders yet.</td></tr>`;
    return;
  }
  tbody.innerHTML = orders
    .slice()
    .reverse()
    .map(
      (o) => `
    <tr>
      <td>${o.id}</td>
      <td>${o.customer?.name || "-"}</td>
      <td>${o.items.map((i) => `${i.name} x${i.qty}`).join(", ")}</td>
      <td>₹${o.total}</td>
      <td>${new Date(o.createdAt).toLocaleString()}</td>
    </tr>`
    )
    .join("");
}

document.addEventListener("DOMContentLoaded", () => {
  loadProducts();
  loadOrders();

  document.querySelectorAll(".admin-tab").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  document.getElementById("productForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const payload = {
      name: form.name.value,
      family: form.family.value,
      price: Number(form.price.value),
      stock: Number(form.stock.value),
      tag: form.tag.value,
      colorway: form.colorway.value,
      image: form.image.value || "/images/pins/cherry-crush.svg",
      description: form.description.value,
    };

    const editingId = form.dataset.editingId;
    const url = editingId ? "/api/products/" + editingId : "/api/products";
    const method = editingId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      showToast(editingId ? "Product updated" : "Product added");
      resetForm();
      loadProducts();
    } else {
      const err = await res.json();
      showToast("Error: " + err.error);
    }
  });

  document.getElementById("resetFormBtn").addEventListener("click", resetForm);
});
