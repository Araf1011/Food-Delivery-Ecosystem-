<div align="center">

<!-- Animated Wave Header -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=0:DF1111,50:FF4D4D,100:111111&height=200&section=header&text=Foodly%20Ecosystem&fontSize=56&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Full-Stack%20Food%20Delivery%20Platform%20%E2%80%A2%20Customer%20Storefront%20%26%20Restaurant%20Portal&descAlignY=62&descSize=16" width="100%" alt="Foodly Banner" />

<!-- Animated Typing SVG -->
<a href="https://github.com/Araf1011/Food-Delivery-Ecosystem-">
  <img src="https://readme-typing-svg.demolab.com?font=Plus+Jakarta+Sans&weight=700&size=22&duration=3000&pause=1000&color=DF1111&center=true&vCenter=true&width=680&lines=Order+Fresh.+Track+Live.+Deliver+Fast.;React+19+%2B+Tailwind+CSS+v4+%2B+Django+REST+Framework;PostgreSQL+%2B+JWT+Auth+%2B+Real-Time+Order+Workflows" alt="Typing SVG" />
</a>

<br/>

<!-- Status & Tech Badges -->
![React](https://img.shields.io/badge/React-19.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Django](https://img.shields.io/badge/Django-6.1-092E20?style=for-the-badge&logo=django&logoColor=white)
![DRF](https://img.shields.io/badge/DRF-REST_API-ff1709?style=for-the-badge&logo=django&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-19-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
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
| **Backend** | ![Python](https://img.shields.io/badge/-Python_3.13-20232A?style=flat-square&logo=python) ![Django](https://img.shields.io/badge/-Django_6-20232A?style=flat-square&logo=django) `Django REST Framework` `SimpleJWT (Access + Refresh + Blacklist)` `django-cors-headers` |
| **Database** | ![PostgreSQL](https://img.shields.io/badge/-PostgreSQL-20232A?style=flat-square&logo=postgresql) |

---

## ✨ Key Features

### 🛍️ Customer Storefront
- **Smart Discovery & Filtering** — Browse featured restaurants, filter by food categories (`Burger`, `Pizza`, `Chicken`, `Noodles`, `Sandwich`, `Dessert`, `Coffee`, `Healthy`), or search dishes & cuisines live.
- **Interactive Location Picker** — Built-in **Leaflet** map integration for selecting delivery addresses.
- **Cart & Checkout Flow** — Slide-out cart drawer, live quantity controls, Online Payment / Cash on Delivery options, and order placement.
- **Live Order Tracking** — Floating tracker pill & modal showing real-time status progression (`Order Placed` → `Confirmed` → `Preparing Your Order` → `On Rider` → `Delivered`).
- **Live Partner Restaurants** — Approved & active restaurants registered through the Restaurant Portal automatically appear on the customer storefront alongside their custom dishes.

### 🍽️ Restaurant Partner Portal (`#/restaurant-portal`)
- **Dedicated Role-Based Portal** — Restaurant owners (`role=RESTAURANT`) sign up or log in directly into an isolated kitchen dashboard.
- **Live Order Management** — Incoming, Active, and History tabs with **15s auto-refresh**, optional **sound alert chimes**, prep-time selector (`15m`, `25m`, `35m`, `45m`), and one-click status actions (`Confirm`, `Start Preparing`, `Ready for Rider`, `Decline`).
- **Full Menu CRUD** — Add, edit, delete dishes, toggle `In Stock / Out of Stock`, and pick from **Quick Pick Category pills** matching storefront categories.
- **Earnings & Store Settings** — Track Today's Paid Revenue, Online Paid vs. COD Collected/Pending, toggle Open/Closed store status, and edit restaurant profile & opening hours.

### 🔐 Security & Admin Controls
- **JWT Authentication with Auto-Refresh** — Axios interceptor automatically refreshes expired access tokens using the refresh token and queues concurrent requests cleanly.
- **Admin Approval Gate** — Newly registered restaurants start with `is_approved=False` and appear on the public storefront once approved in Django Admin.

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
│   ├── accounts/             # Custom User model, JWT login/register/profile
│   ├── restaurants/          # Restaurant & MenuItem models, Partner Portal & Public APIs
│   ├── orders/               # Order & OrderItem models, checkout & status tracking
│   ├── menu/                 # Menu app
│   ├── deliveries/           # Deliveries app
│   ├── dashboard/            # Dashboard app
│   ├── config/               # Django settings & root URL routing
│   └── manage.py
├── frontend/                 # React 19 + Vite 6 + Tailwind CSS v4
│   ├── src/
│   │   ├── api/              # Axios client with JWT auto-refresh interceptor
│   │   ├── components/       # Storefront, RestaurantPortal, Checkout, OrderTrackerModal, etc.
│   │   ├── data/             # Static catalog + DB restaurant/menu merger
│   │   └── services/         # Auth, Order, and Restaurant API service layers
│   └── package.json
└── docs/
    └── screenshots/          # README UI screenshots
```

---

## 🚀 Getting Started

### 1. Backend Setup (Django + PostgreSQL)

```bash
cd backend
python -m venv venv
.\venv\Scripts\activate
python -m pip install django djangorestframework djangorestframework-simplejwt django-cors-headers psycopg2-binary python-dotenv
```

Configure `backend/.env` with your PostgreSQL credentials (`DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`), then run migrations and start the server:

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
| `POST` | `/api/accounts/register/` & `/api/accounts/login/` | Customer registration & JWT login |
| `POST` | `/api/restaurants/register/` | Restaurant owner + restaurant registration |
| `GET` | `/api/restaurants/public/` | Public list of approved & active restaurants with menus |
| `GET` / `PATCH` | `/api/restaurants/me/` | Restaurant owner profile & Open/Closed toggle |
| `GET` / `POST` | `/api/restaurants/menu/` | List or create dishes for the owner's restaurant |
| `GET` | `/api/restaurants/orders/` | List orders scoped to the owner's restaurant |
| `POST` | `/api/restaurants/orders/<id>/{confirm,prepare,ready,decline}/` | Restaurant order workflow actions |
| `GET` / `POST` | `/api/orders/` | Customer order history & checkout creation |

---

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:111111,50:DF1111,100:FF4D4D&height=110&section=footer" width="100%" alt="Footer Wave" />

</div>
