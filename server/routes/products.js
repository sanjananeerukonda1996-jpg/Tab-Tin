const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();
const DATA_FILE = path.join(__dirname, "..", "data", "products.json");

function readProducts() {
  const raw = fs.readFileSync(DATA_FILE, "utf-8");
  return JSON.parse(raw);
}

function writeProducts(products) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(products, null, 2));
}

// GET /api/products  -> list all, optional ?family= filter, ?search=
router.get("/", (req, res) => {
  let products = readProducts();
  const { family, search } = req.query;

  if (family && family !== "All") {
    products = products.filter((p) => p.family === family);
  }
  if (search) {
    const q = search.toLowerCase();
    products = products.filter((p) => p.name.toLowerCase().includes(q));
  }
  res.json(products);
});

// GET /api/products/:id
router.get("/:id", (req, res) => {
  const products = readProducts();
  const product = products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json(product);
});

// POST /api/products  -> create (admin)
router.post("/", (req, res) => {
  const products = readProducts();
  const { name, family, price, stock, tag, colorway, image, description } = req.body;

  if (!name || !price) {
    return res.status(400).json({ error: "name and price are required" });
  }

  const id = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  if (products.some((p) => p.id === id)) {
    return res.status(409).json({ error: "A product with this name already exists" });
  }

  const newProduct = {
    id,
    name,
    family: family || "Classic",
    price: Number(price),
    stock: Number(stock) || 0,
    tag: tag || "",
    colorway: colorway || "#C41E2A",
    image: image || "/images/pins/cherry-crush.svg",
    description: description || "",
  };

  products.push(newProduct);
  writeProducts(products);
  res.status(201).json(newProduct);
});

// PUT /api/products/:id -> update (admin)
router.put("/:id", (req, res) => {
  const products = readProducts();
  const idx = products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Product not found" });

  products[idx] = { ...products[idx], ...req.body, id: products[idx].id };
  writeProducts(products);
  res.json(products[idx]);
});

// DELETE /api/products/:id -> remove (admin)
router.delete("/:id", (req, res) => {
  const products = readProducts();
  const idx = products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Product not found" });

  const [removed] = products.splice(idx, 1);
  writeProducts(products);
  res.json(removed);
});

module.exports = router;
