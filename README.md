<div align="center">

<!-- Animated Wave Header -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:DF1111,50:FF4D4D,100:111111&height=200&section=header&text=Foodly%20Ecosystem&fontSize=56&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Full-Stack%20Food%20Delivery%20Platform%20%E2%80%A2%20Customer%20Storefront%20%26%20Restaurant%20Portal&descAlignY=62&descSize=16" width="100%" alt="Foodly Banner" />

<!-- Animated Typing SVG -->
<a href="https://github.com/Araf1011/Food-Delivery-Ecosystem-">
  <img src="https://readme-typing-svg.demolab.com?font=Plus+Jakarta+Sans&weight=700&size=22&duration=3000&pause=1000&color=DF1111&center=true&vCenter=true&width=680&lines=Order+Fresh.+Track+Live.+Deliver+Fast.;React+19+%2B+Tailwind+CSS+v4+%2B+Django+REST+Framework;PostgreSQL+(Supabase)+%2B+JWT+Auth+%2B+SSLCommerz+Payments" alt="Typing SVG" />
</a>

<br/>

<!-- Status & Tech Badges -->
![React](https://img.shields.io/badge/React-19.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Django](https://img.shields.io/badge/Django-6.1-092E20?style=for-the-badge&logo=django&logoColor=white)
![DRF](https://img.shields.io/badge/DRF-REST_API-ff1709?style=for-the-badge&logo=django&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Supabase-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![SSLCommerz](https://img.shields.io/badge/Payments-SSLCommerz-00A859?style=for-the-badge&logo=contactlesspayment&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-SimpleJWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

</div>

---

## 🛠️ Tech Stack & Tools

<div align="center">

<!-- Skill Icons -->
<img src="https://skillicons.dev/icons?i=react,vite,tailwind,js,python,django,postgres,git,github,vscode&perline=10" alt="Tech Stack Icons" />

</div>

| Layer | Technologies Used |
| :--- | :--- |
| **Frontend** | ![React](https://img.shields.io/badge/-React_19-20232A?style=flat-square&logo=react) ![Vite](https://img.shields.io/badge/-Vite_6-20232A?style=flat-square&logo=vite) ![Tailwind](https://img.shields.io/badge/-Tailwind_CSS_v4-20232A?style=flat-square&logo=tailwindcss) ![JavaScript](https://img.shields.io/badge/-JavaScript_ES2024-20232A?style=flat-square&logo=javascript) ![Axios](https://img.shields.io/badge/-Axios-20232A?style=flat-square&logo=axios) ![Leaflet](https://img.shields.io/badge/-Leaflet_Maps-20232A?style=flat-square&logo=leaflet) `Lucide Icons` |
| **Backend** | ![Python](https://img.shields.io/badge/-Python_3.13-20232A?style=flat-square&logo=python) ![Django](https://img.shields.io/badge/-Django_6-20232A?style=flat-square&logo=django) `Django REST Framework` `SimpleJWT (Access + Refresh + Blacklist)` `django-cors-headers` `sslcommerz-python` |
| **Database** | ![PostgreSQL](https://img.shields.io/badge/-PostgreSQL_/_Supabase-20232A?style=flat-square&logo=postgresql) |
| **Payments** | `SSLCommerz Sandbox & Live Gateway` `Cash on Delivery (COD)` |

---

## ✨ Key Features

### 🛍️ Customer Storefront
- **Smart Discovery & Filtering** — Browse featured restaurants, filter by food categories (`Burger`, `Pizza`, `Chicken`, `Noodles`, `Sandwich`, `Dessert`, `Coffee`, `Healthy`), or search dishes & cuisines live.
- **Interactive Location Picker** — Built-in **Leaflet** map integration for selecting delivery addresses.
- **Cart, Promo Codes & Checkout Flow** — Slide-out cart drawer with safe clear-cart confirmation, live quantity controls, promo codes (`FOODLY20` for 20% off, `WELCOME10` for 10% off) linked to the Offer Flash Card, unified **`৳` (BDT)** pricing, **SSLCommerz Online Payment** or **Cash on Delivery (COD)**, and a final confirmation dialog before placing orders.
- **Payment Verification & Result Pages** — Server-side transaction validation via SSLCommerz Validation API (`val_id`), automatic payment status updates (`paid`), and dedicated `#/payment/success` and `#/payment/failed` result views.
- **Live Order Tracking** — Floating tracker pill & modal with **10s auto-refresh**, restaurant & prep-time details, assigned rider name, rider arrival notes, and real-time status progression (`Order Placed` → `Confirmed` → `Preparing Your Order` → `On Rider` → `Delivered`).
- **Ratings & Reviews** — Automatic post-delivery pop-up (skippable & accessible anytime from Profile Order History) to rate both **Food/Restaurant** and **Delivery Rider** with star ratings, quick-pick tags, and custom comments. Each restaurant page displays its **latest 3 reviews**.
- **Live Partner Restaurants** — Approved & active restaurants registered through the Restaurant Portal automatically appear on the customer storefront alongside their custom dishes.

### 🍽️ Restaurant Partner Portal (`#/restaurant-portal`)
- **Dedicated Role-Based Portal** — Restaurant owners (`role=RESTAURANT`) sign up or log in directly into an isolated kitchen dashboard.
- **Live Order Management** — Incoming, Active, and History tabs with **15s auto-refresh**, optional **sound alert chimes**, prep-time selector (`15m`, `25m`, `35m`, `45m`), one-click **Confirm** / **Decline** / **Ready for Pickup (Notify Rider)** actions, and live rider arrival notes.
- **Full Menu CRUD** — Add, edit, delete dishes, toggle `In Stock / Out of Stock`, and pick from **Quick Pick Category pills** matching storefront categories.
- **Earnings & Store Settings** — Track Today's Paid Revenue, Online Paid vs. COD Collected/Pending, toggle Open/Closed store status, and edit restaurant profile & opening hours.

### 🛵 Rider Portal (`#/rider-portal`)
- **Dedicated Rider Dashboard** — Riders (`role=RIDER`) can register, sign in, and monitor **Available Pickups**, **My Active**, and **History** tabs with **15s auto-refresh** and new-order notification banners.
- **Step-by-Step Delivery Workflow** — **Accept / Reject** orders as soon as they are placed, mark **Arrived at Restaurant** (notifying both customer & kitchen), click **Picked Up • Start Delivery**, and complete with **Mark Delivered & Cash Collected** for COD orders.
- **Navigation & Contact** — Direct Google Maps links (using pinned coordinates or delivery address) and clickable `tel:` customer phone links.

### 🔐 Security, Auth & Admin Controls
- **JWT Authentication with Token Rotation** — Axios interceptor refreshes expired access tokens, persists rotated refresh tokens, and enforces authenticated checkout on both frontend and backend.
- **Forgot Password & Google Sign-In** — Full email-token password reset flow (`#/reset-password/<uid>/<token>`), case-insensitive username/email login, and Google Identity Services OAuth endpoint (`/api/accounts/google/`).
- **Admin Approval Gate** — Newly registered restaurants start with `is_approved=False` and appear on the public storefront once approved in Django Admin.
- **Server-Side Payment Validation** — Online payments are verified against SSLCommerz's Validation API before marking orders as `paid`; failed or cancelled sessions automatically clean up unpaid orders.

---

## 🔄 SSLCommerz Online Payment Flow

```mermaid
sequenceDiagram
    participant U as Customer (React)
    participant B as Django Backend
    participant S as SSLCommerz Gateway

    U->>B: POST /api/orders/payment/initiate/
    B->>B: Create Order (unpaid)
    B->>S: SSLCSession.init_payment()
    S-->>B: GatewayPageURL
    B-->>U: { gateway_url }
    U->>S: Redirect to Hosted Checkout
    S->>B: POST /api/orders/payment/success/ (val_id)
    B->>S: Validation.validate_transaction(val_id)
    S-->>B: VALIDATED
    B->>B: Mark Order payment_status = "paid"
    B-->>U: Redirect to /#/payment/success/<orderCode>/<amount>
```

---

## 📸 Screenshots

<div align="center">

### Customer Storefront
<img src="docs/screenshots/storefront.png" width="90%" alt="Foodly Customer Storefront" />

<br/><br/>

### Live Order Tracking
<img src="docs/screenshots/order-tracking.png" width="80%" alt="Live Order Tracking Modal" />

<br/><br/>

### Restaurant Partner Portal
<img src="docs/screenshots/restaurant-portal.png" width="90%" alt="Foodly Restaurant Partner Portal" />

</div>

---

## 📁 Project Structure

```text
Food Delivery/
├── backend/                  # Django 6 + DRF Backend
│   ├── accounts/             # Custom User model, JWT login/register, Google OAuth & password reset
│   ├── restaurants/          # Restaurant, MenuItem & RestaurantReview models, Partner Portal & Public APIs
│   ├── orders/               # Order & OrderItem models, promo codes, checkout, status tracking & SSLCommerz payment_views.py
│   ├── deliveries/           # Rider registration, pickup claiming, arrival & delivery completion APIs
│   ├── menu/                 # Menu app
│   ├── dashboard/            # Dashboard app
│   ├── config/               # Django settings & root URL routing
│   └── manage.py
├── frontend/                 # React 19 + Vite 6 + Tailwind CSS v4
│   ├── src/
│   │   ├── api/              # Axios client with JWT auto-refresh & rotation interceptor
│   │   ├── components/       # Storefront, RestaurantPortal, RiderPortal, Checkout, ReviewOrderModal, ResetPassword, etc.
│   │   ├── data/             # Static catalog + DB restaurant/menu merger
│   │   ├── services/         # Auth, Order, Delivery, and Restaurant API service layers
│   │   └── utils/            # Shared promo code calculation helpers
│   └── package.json
└── docs/
    └── screenshots/          # README UI screenshots
```

---

## 🚀 Getting Started

### 1. Backend Setup (Django + PostgreSQL / Supabase)

```bash
cd backend
python -m venv venv
.\venv\Scripts\activate
python -m pip install django djangorestframework djangorestframework-simplejwt django-cors-headers psycopg2-binary python-dotenv requests
python -m pip install sslcommerz-python --no-deps
```

Configure `backend/.env` with your PostgreSQL/Supabase and SSLCommerz credentials:

```env
DB_NAME=postgres
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_HOST=your_db_host
DB_PORT=5432
DB_SSLMODE=require

SSLCOMMERZ_STORE_ID=your_sandbox_store_id
SSLCOMMERZ_STORE_PASS=your_sandbox_store_password
SSLCOMMERZ_SANDBOX=True
BACKEND_URL=http://localhost:8000
FRONTEND_URL=http://localhost:5173
```

Then run migrations and start the server:

```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```
> Backend API runs at `http://127.0.0.1:8000` • Django Admin at `http://127.0.0.1:8000/admin/`

### 2. Frontend Setup (React + Vite)

```bash
cd frontend
npm install
npm run dev
```
> Frontend runs at `http://localhost:5173`

---

## 🔗 Core API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/accounts/register/` & `/api/accounts/login/` | Customer registration & JWT login (case-insensitive username or email) |
| `POST` | `/api/accounts/google/` | Google OAuth ID-token login/registration |
| `POST` | `/api/accounts/password-reset/` & `/confirm/` | Password reset email link & token confirmation |
| `POST` | `/api/restaurants/register/` | Restaurant owner + restaurant registration |
| `GET` | `/api/restaurants/public/` | Public list of approved & active restaurants with menus |
| `GET` / `POST` | `/api/restaurants/reviews/` | Public latest 3 reviews & customer post-delivery review submission |
| `GET` / `PATCH` | `/api/restaurants/me/` | Restaurant owner profile & Open/Closed toggle |
| `GET` / `POST` | `/api/restaurants/menu/` | List or create dishes for the owner's restaurant |
| `GET` | `/api/restaurants/orders/` | List orders scoped to the owner's restaurant |
| `POST` | `/api/restaurants/orders/<id>/{confirm,ready,decline}/` | Restaurant order workflow actions |
| `POST` | `/api/deliveries/register/` | Rider registration (`role=RIDER`) |
| `GET` | `/api/deliveries/orders/` | List available pickups, active deliveries & rider history |
| `POST` | `/api/deliveries/orders/<id>/{accept,arrived,pickup,deliver}/` | Rider delivery lifecycle actions |
| `GET` / `POST` | `/api/orders/` | Authenticated customer order history & COD checkout creation |
| `POST` | `/api/orders/payment/initiate/` | Create order & initialize SSLCommerz payment session |
| `POST` | `/api/orders/payment/success/` | SSLCommerz callback — validates `val_id` & marks order paid |
| `POST` | `/api/orders/payment/fail/` & `/cancel/` | SSLCommerz callbacks — cleans up unpaid order & redirects |

---

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:111111,50:DF1111,100:FF4D4D&height=110&section=footer" width="100%" alt="Footer Wave" />

</div>
