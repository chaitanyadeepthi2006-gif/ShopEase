# ShopEase

ShopEase is a full-stack e-commerce web application built with Node.js, Express, MongoDB, HTML, and Bootstrap 5. It provides user authentication, a searchable product catalog with real product imagery, a persistent shopping cart, checkout with shipping address capture, and order history.

## Features

- **Authentication with bcrypt & JWT** — User registration and login with salted `bcryptjs` password hashing and 1-day `jsonwebtoken` Bearer tokens stored in `localStorage`.
- **Product Catalog with Real Product Images** — Displays products stored in MongoDB with INR (`₹`) pricing, stock counts, category badges, real Unsplash product photography (`object-fit: cover`), and a graceful fallback placeholder image.
- **Live Search & Category Filtering** — Client-side filtering above the product grid by name/description and dynamically populated category dropdown.
- **Shopping Cart with `+/-` Quantity Updates & Live Navbar Badge** — Add, increment/decrement (`-` / `+`), and remove cart items with real-time subtotal/total recalculation and a live Bootstrap `rounded-pill` count badge inside the `Cart` navbar button across `index.html`, `cart.html`, and `orders.html`.
- **Checkout with Shipping Address** — Collects and validates `fullName`, `address`, `city`, `state`, `pincode`, and `phone` on both frontend and backend before creating an order and clearing the cart.
- **Order History** — Dedicated `My Orders` page displaying each past order as a card with order ID, timestamp, status badge, itemized table, saved shipping address (when present), and total amount in INR.

## Tech Stack

- **Backend:** Node.js, Express 5, MongoDB, Mongoose 9, `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`
- **Frontend:** HTML5, Vanilla JavaScript (`fetch` API), Bootstrap 5 (CDN)

## Folder Structure

```text
ShopEase/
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
├── frontend/
│   ├── index.html           # Storefront, live search/filter & product cards
│   ├── login.html           # User login page
│   ├── register.html        # User registration page
│   ├── cart.html            # Shopping cart, +/- qty controls & checkout form
│   └── orders.html          # Order history page
└── README.md
```

## API Endpoints

Base URL: `http://localhost:5000`

Protected routes require the header: `Authorization: Bearer <token>`

| Group | Method | Endpoint | Auth | Description |
| --- | --- | --- | --- | --- |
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

## Local Setup

### 1. Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- A running [MongoDB](https://www.mongodb.com/) instance (local or Atlas)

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
