# Tab & Tin — Bag Pins from Recycled Cans

A small e-commerce site for bag pins hand-cut from recycled soda cans, with a
Node/Express backend and a vanilla HTML/CSS/JS frontend (no build step needed).

## Project structure

```
cancraft-pins/
├── package.json
├── README.md
├── server/
│   ├── server.js            # Express app entry point
│   ├── routes/
│   │   ├── products.js      # GET/POST/PUT/DELETE /api/products
│   │   └── orders.js        # GET/POST /api/orders
│   └── data/
│       ├── products.json    # product catalog (file-based DB)
│       └── orders.json      # placed orders (file-based DB)
└── public/
    ├── index.html           # Home page — simple, static, no motion
    ├── shop.html             # Shop page — 3D pegboard product showcase
    ├── admin.html            # Admin panel — product & order management
    ├── css/
    │   ├── base.css          # shared design tokens, nav, footer, buttons
    │   ├── home.css          # home page styles
    │   ├── shop.css          # pegboard + 3D tilt + cart drawer styles
    │   └── admin.css         # admin panel styles
    ├── js/
    │   ├── cart.js           # shared cart logic (sessionStorage-backed)
    │   ├── shop.js           # fetches products, filters, 3D tilt, checkout
    │   └── admin.js          # product CRUD + order list, talks to the API
    └── images/
        └── pins/              # 12 hand-designed SVG pin illustrations
```

## Run it in VS Code

1. Open the `cancraft-pins` folder in VS Code.
2. Open a terminal (`` Ctrl+` ``) and install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
   (or `npm run dev` to auto-restart on file changes)
4. Open **http://localhost:3000** in your browser.

That's it — no build tools, no bundler. Editing any file in `public/` and
refreshing the browser is enough while you're developing.

## What's on each page

- **Home (`/`)** — Static intro: hero, stats strip, "how it's made" steps,
  and a small preview grid. Deliberately motion-free so it loads fast and
  reads clean.
- **Shop (`/shop.html`)** — All 12 pins hanging on a pegboard wall. Pins sway
  gently on their hook, tilt in 3D toward your cursor on hover, and reveal
  with a staggered fade as you scroll. Filter by family, search by name, add
  to your bag, and check out.
- **Admin (`/admin.html`)** — Add, edit, or delete products, and see every
  order that's been placed. Everything writes straight to the JSON files in
  `server/data/`.

## API reference

| Method | Route                | Description                          |
|--------|-----------------------|---------------------------------------|
| GET    | `/api/products`       | List products (`?family=`, `?search=`)|
| GET    | `/api/products/:id`   | Get one product                       |
| POST   | `/api/products`       | Create a product                      |
| PUT    | `/api/products/:id`   | Update a product                      |
| DELETE | `/api/products/:id`   | Delete a product                      |
| GET    | `/api/orders`         | List all orders                       |
| POST   | `/api/orders`         | Place an order (decrements stock)     |

## Notes

- Data persists to `server/data/*.json` — no database setup required. Swap
  in a real database later by rewriting the two route files; the frontend
  won't need to change since it only talks to `/api/...`.
- All 12 pin designs are original SVG illustrations generated for this
  project, styled after generic soda-can colorways rather than reproducing
  any specific brand's logo.
