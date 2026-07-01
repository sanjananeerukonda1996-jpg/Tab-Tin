const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();
const ORDERS_FILE = path.join(__dirname, "..", "data", "orders.json");
const PRODUCTS_FILE = path.join(__dirname, "..", "data", "products.json");

function readJSON(file) {
  return JSON.parse(fs.readFileSync(file, "utf-8"));
}
function writeJSON(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// GET /api/orders -> list all (admin)
router.get("/", (req, res) => {
  res.json(readJSON(ORDERS_FILE));
});

// POST /api/orders -> place an order, decrements stock
router.post("/", (req, res) => {
  const { items, customer } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Order must include at least one item" });
  }

  const products = readJSON(PRODUCTS_FILE);
  let total = 0;
  const orderItems = [];

  for (const item of items) {
    const product = products.find((p) => p.id === item.id);
    if (!product) {
      return res.status(404).json({ error: `Product ${item.id} not found` });
    }
    if (product.stock < item.qty) {
      return res.status(409).json({ error: `Not enough stock for ${product.name}` });
    }
    product.stock -= item.qty;
    total += product.price * item.qty;
    orderItems.push({ id: product.id, name: product.name, price: product.price, qty: item.qty });
  }

  writeJSON(PRODUCTS_FILE, products);

  const orders = readJSON(ORDERS_FILE);
  const order = {
    id: "ORD-" + Date.now(),
    items: orderItems,
    total,
    customer: customer || {},
    status: "Confirmed",
    createdAt: new Date().toISOString(),
  };
  orders.push(order);
  writeJSON(ORDERS_FILE, orders);

  res.status(201).json(order);
});

module.exports = router;
