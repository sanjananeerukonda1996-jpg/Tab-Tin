const express = require("express");
const path = require("path");

const productsRouter = require("./routes/products");
const ordersRouter = require("./routes/orders");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Serve the frontend
app.use(express.static(path.join(__dirname, "..", "public")));

// API routes
app.use("/api/products", productsRouter);
app.use("/api/orders", ordersRouter);

// Fallback 404 for unknown API routes
app.use("/api", (req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.listen(PORT, () => {
  console.log(`Tab & Tin running at http://localhost:${PORT}`);
});
