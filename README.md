# 🛒 ShopEase

---

## 📖 Project Overview

<div align="justify">

**ShopEase** is a full-stack e-commerce web application built using **Node.js, Express 5, MongoDB, Mongoose 9, HTML5, Vanilla JavaScript, and Bootstrap 5**. It provides an interactive platform where users can register, log in, browse a searchable product catalog with real product imagery, manage a persistent shopping cart with live quantity updates, place orders with shipping address validation, and view their order history.

The application includes secure bcrypt & JWT authentication, RESTful API endpoints, live client-side search and category filtering, and a responsive user interface built with Bootstrap 5.

</div>

---

## 📂 Project Architecture

```text
ShopEase/
│
├── backend/
│   ├── models/
│   │   ├── Cart.js          # User shopping cart schema
│   │   ├── Order.js         # Order & shipping address schema
│   │   ├── Product.js       # Product catalog schema (includes imageUrl)
│   │   └── User.js          # User account schema
│   ├── routes/
│   │   ├── authRoutes.js    # /api/auth endpoints
│   │   ├── cartRoutes.js    # /api/cart endpoints
│   │   ├── orderRoutes.js   # /api/orders endpoints
│   │   └── productRoutes.js # /api/products endpoints
│   ├── .env                 # Local environment variables (gitignored)
│   ├── package.json
│   ├── seedProducts.js      # Seeds/updates 9 sample products with Unsplash imageUrls
│   └── server.js            # Express app entry point
│
├── frontend/
│   ├── index.html           # Storefront, live search/filter & product cards
│   ├── login.html           # User login page
│   ├── register.html        # User registration page
│   ├── cart.html            # Shopping cart, +/- qty controls & checkout form
│   └── orders.html          # Order history page
│
└── README.md
```

---

## 🔧 Technologies Used

- 🟢 Node.js
- 🚀 Express 5
- 🍃 MongoDB
- 🧩 Mongoose 9
- 🔐 bcryptjs & jsonwebtoken (JWT)
- ⚙️ cors & dotenv
- 💻 HTML5
- ⚡ Vanilla JavaScript (Fetch API)
- 🎨 Bootstrap 5 (CDN)

---

## ✨ Features

- 👤 **Authentication with bcrypt & JWT** — User registration and login with salted `bcryptjs` password hashing and 1-day `jsonwebtoken` Bearer tokens stored in `localStorage`.
- 🛍️ **Product Catalog with Real Product Images** — Displays products stored in MongoDB with INR (`₹`) pricing, stock counts, category badges, real Unsplash product photography (`object-fit: cover`), and a graceful fallback SVG placeholder image.
- 🔍 **Live Search & Category Filtering** — Client-side filtering above the product grid by name/description and a dynamically populated category dropdown.
- 🛒 **Shopping Cart with `+/-` Quantity Updates & Live Navbar Badge** — Add, increment/decrement (`-` / `+`), and remove cart items with real-time subtotal/total recalculation and a live Bootstrap `rounded-pill` count badge inside the `Cart` navbar button across `index.html`, `cart.html`, and `orders.html`.
- 📦 **Checkout with Shipping Address** — Collects and validates `fullName`, `address`, `city`, `state`, `pincode`, and `phone` on both frontend and backend before creating an order and clearing the cart.
- 📜 **Order History** — Dedicated `My Orders` page displaying each past order as a card with order ID, timestamp, status badge, itemized table, saved shipping address (when present), and total amount in INR (`₹`).
- 📱 **Responsive Design** — Clean, mobile-friendly layout powered by Bootstrap 5.

---

## 💫 Project Workflow

<div align="justify">

ShopEase follows a straightforward client–server flow where static Bootstrap 5 HTML pages communicate with the Express REST API, which persists all data in MongoDB.

</div>

### 1. User Registration & Login (`register.html` / `login.html` → `/api/auth`)
- On registration, the frontend sends `{ name, email, password }` to `POST /api/auth/register`. The backend checks for duplicate emails, hashes the password with a salted `bcryptjs` hash (`genSalt(10)`), and saves the `User` document in MongoDB.
- On login, `POST /api/auth/login` verifies the password with `bcrypt.compare()`, signs a JWT containing `{ id: user._id }` (valid for 1 day), and returns `{ token, user }`.
- The frontend saves `token` and `user` in `localStorage`. Every protected API request attaches `Authorization: Bearer <token>`, which `authMiddleware` verifies to set `req.userId`.

### 2. Browsing, Searching & Filtering Products (`index.html` → `GET /api/products`)
- When `index.html` loads, it fetches all products from `GET /api/products` (seeded via `backend/seedProducts.js` with verified Unsplash `imageUrl`s).
- Product cards render each photo at the top (`card-img-top`, `height: 200px`, `object-fit: cover`) with an automatic SVG fallback if an image fails to load, alongside INR (`₹`) pricing, category badge, and stock count.
- The category dropdown is populated dynamically from the unique sorted categories in MongoDB. Typing in the search box or changing the category triggers `filterProducts()`, which filters the in-memory product list live by name, description, and category without extra API calls.

### 3. Adding Items to the Cart (`index.html` → `POST /api/cart/add`)
- Clicking **Add to Cart** checks for a JWT in `localStorage` (warning the user if logged out) and sends `POST /api/cart/add` with `{ productId, quantity: 1 }` and the Bearer token.
- The backend looks up the user's `Cart` document in MongoDB, creates one if it doesn't exist, or increments the item's quantity if the product is already present, then saves and returns the populated cart.
- On success, `index.html` shows a confirmation alert and immediately refreshes the navbar cart count badge.

### 4. Live Quantity Updates & Navbar Cart Badge Sync (`cart.html` & Navbar → `/api/cart`)
- Across `index.html`, `cart.html`, and `orders.html`, the navbar calls `GET /api/cart` with the Bearer token when logged in, sums `item.quantity` across all cart items, and displays the total inside the Bootstrap `rounded-pill bg-danger` badge (hiding the badge when empty or logged out).
- On `cart.html`, each row displays `-` and `+` buttons around the quantity. Clicking either calls `updateQuantity(productId, newQuantity)` via `PUT /api/cart/update`.
- The backend validates the input, removes the item if `quantity <= 0` or updates its quantity otherwise, saves, and returns the populated cart. `cart.html` then reloads the cart via `loadCart()`, updating row subtotals, the grand total, and the navbar badge in sync. Clicking **Remove** calls `DELETE /api/cart/remove/:productId` and refreshes the same way.

### 5. Checkout & Shipping Address Validation (`cart.html` → `POST /api/orders`)
- When the cart has items, `cart.html` renders the **Shipping Address** form (`fullName`, `phone`, `address`, `city`, `state`, `pincode`) above the **Proceed to Checkout** button.
- Clicking **Proceed to Checkout** validates on the frontend that no field is empty (showing a Bootstrap danger alert if any are missing), then sends `POST /api/orders` with `{ shippingAddress }` and the Bearer token.
- The backend loads the user's populated cart (returning `400` if empty), re-validates and trims all 6 shipping address fields (`400` if any are missing), snapshots each item's product, name, price, and quantity, computes `totalAmount`, saves the new `Order` document in MongoDB, and clears `cart.items` back to `[]`.
- `cart.html` displays a Bootstrap success alert with the order total and reloads the cart (which now shows as empty and resets the navbar badge).

### 6. Viewing Order History (`orders.html` → `GET /api/orders`)
- Opening `orders.html` fetches `GET /api/orders` with the Bearer token. The backend queries `Order.find({ user: req.userId }).sort({ createdAt: -1 })` so the newest orders appear first.
- If logged out, a warning alert links to `login.html`; if no orders exist, an info alert links to `index.html`.
- Otherwise, each order renders as a Bootstrap card showing the order ID, formatted date/time, status badge, itemized table (name, price, quantity, subtotal), saved shipping address (skipped gracefully for older orders without one), and total amount in INR (`₹`).

```text
Register / Login ──► bcryptjs + JWT saved in localStorage
        │
        ▼
Browse Products (index.html) ──► GET /api/products (images, live search & filter)
        │
        ▼
Add to Cart ──► POST /api/cart/add (MongoDB Cart) ──► Navbar Badge Sync
        │
        ▼
Manage Cart (cart.html) ──► PUT /api/cart/update (+/-) | DELETE /api/cart/remove/:id
        │
        ▼
Checkout ──► Validate Shipping Address ──► POST /api/orders (Save Order & Clear Cart)
        │
        ▼
Order History (orders.html) ──► GET /api/orders (Newest first)
```

---

## 🗄 Database

MongoDB (via Mongoose 9) stores:
- **Users** (`User.js`) — Registered user accounts with hashed passwords
- **Products** (`Product.js`) — Product catalog with pricing, stock, category, and `imageUrl`
- **Carts** (`Cart.js`) — Persistent shopping carts linked to users
- **Orders** (`Order.js`) — Placed orders with itemized snapshots, totals, statuses, and shipping addresses

---

## 🔐 Authentication

The project uses salted `bcryptjs` password hashing and `jsonwebtoken` (JWT) Bearer tokens:
- Register (`POST /api/auth/register`)
- Login (`POST /api/auth/login`)
- Token Storage (`localStorage`)
- Protected Route Verification (`Authorization: Bearer <token>`)

---

## 🔌 API Endpoints

**Base URL:** `http://localhost:5000`

Protected routes require the header: `Authorization: Bearer <token>`

| Group | Method | Endpoint | Auth | Description |
| :--- | :---: | :--- | :---: | :--- |
| Health | `GET` | `/` | No | Returns `ShopEase API is running!` |
| Products | `GET` | `/api/products` | No | Fetch all products from MongoDB |
| Products | `POST` | `/api/products` | No | Create a new product |
| Auth | `POST` | `/api/auth/register` | No | Register a new user (`{ name, email, password }`) |
| Auth | `POST` | `/api/auth/login` | No | Log in and receive `{ token, user }` (`{ email, password }`) |
| Cart | `GET` | `/api/cart` | Yes | Fetch the logged-in user's populated cart |
| Cart | `POST` | `/api/cart/add` | Yes | Add an item or increment its quantity (`{ productId, quantity }`) |
| Cart | `PUT` | `/api/cart/update` | Yes | Update item quantity; removes item if `quantity <= 0` (`{ productId, quantity }`) |
| Cart | `DELETE` | `/api/cart/remove/:productId` | Yes | Remove a specific product from the cart |
| Orders | `POST` | `/api/orders` | Yes | Validate `{ shippingAddress }`, place order from cart, and clear the cart |
| Orders | `GET` | `/api/orders` | Yes | Fetch all past orders for the logged-in user (newest first) |

---

## 🚀 How to Run the Project

### 1. Prerequisites
- Node.js (v18+ recommended)
- A running MongoDB instance (local or Atlas)

### 2. Install Backend Dependencies
```bash
cd backend
npm install
```

### 3. Configure Environment Variables

Create `backend/.env` with the following variables:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/shopease
JWT_SECRET=your_jwt_secret_here
```

- `PORT` — Port for the Express server (defaults to `5000` if omitted).
- `MONGO_URI` — MongoDB connection string (required).
- `JWT_SECRET` — Secret used to sign and verify JWT tokens (optional; defaults to `shopease_secret_key` for local development).

### 4. Seed Sample Products

Run the idempotent seed script to insert/update 9 sample products (Electronics, Clothing, Accessories, and Home) with verified Unsplash product images:

```bash
node seedProducts.js
```

Re-running the script safely skips products that are already up to date and updates `imageUrl` if any existing product's image URL differs.

### 5. Start the Backend Server

From inside `backend/`:

```bash
node server.js
```

You should see:

```text
Server running on http://localhost:5000
Connected to MongoDB (shopease)
```

### 6. Open the Frontend

Open `frontend/index.html` directly in your browser (or serve the `frontend/` folder with a static server such as VS Code Live Server). Register an account or log in to add items to your cart, adjust quantities, place orders with a shipping address, and view your order history.

---

## 📈 Future Enhancements

- Payment Gateway Integration
- Product Reviews & Ratings
- Wishlist Feature
- Admin Dashboard for Product & Order Management
- Order Status Tracking & Email Notifications
- User Profile Page

---

## 🤝 Contributions

Contributions are welcome.

1. Fork this repository
2. Create a new branch
3. Commit your changes
4. Push the branch
5. Create a Pull Request

---

## 📬 Contact

- 📧 Email: chaitanyadeepthi2006@gmail.com
- 🐞 Issues: Open a GitHub Issue

---

## ⭐ Star This Repository

If you found this project useful, please give it a ⭐ on GitHub.

---

## 💼 Resume Description

<div align="justify">

Developed **ShopEase**, a full-stack e-commerce web application using Node.js, Express 5, MongoDB, Mongoose 9, HTML5, Vanilla JavaScript, and Bootstrap 5. Implemented secure user authentication with bcryptjs and JWT, a searchable product catalog with live category filtering and real product imagery, a persistent shopping cart with live quantity updates and navbar badge sync, checkout with shipping address validation, and an order history page.

</div>
---

## 👩‍💻 Author

- **Name:** Puttha Chaitanya Deepthi
- **GitHub:** [chaitanyadeepthi2006-gif](https://github.com/chaitanyadeepthi2006-gif)
- **Email:** chaitanyadeepthi2006@gmail.com
