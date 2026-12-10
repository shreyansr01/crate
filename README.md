# Crate

> A minimal inventory management app and REST API built with FastAPI, PostgreSQL, and React.

| Dashboard | Inventory |
| :---: | :---: |
| ![Dashboard](docs/home_page.png) | ![Inventory](docs/all_product_page.png) |

| Product Details | Add / Edit Product |
| :---: | :---: |
| ![Product Details](docs/product_details_card.png) | ![Add / Edit Product](docs/add_product_page.png) |

## Features

- **Dashboard Overview**: Live totals for all products, low-stock alerts (`<= 10`), and out-of-stock items.
- **Inventory Controls**: Instant search, stock-status filters, column sorting, and one-click `+10 Restock`.
- **Safe API & Persistence**: Pydantic validation, numeric pricing, atomic SQL restocking, and auto-seeded starter data on first run.
- **Interactive Docs**: Built-in Swagger UI at `/docs`.

## Tech Stack

- **Backend**: Python, FastAPI, SQLAlchemy, PostgreSQL, Pydantic v2, Uvicorn
- **Frontend**: React 19, Vite, Lucide Icons

## API Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Health check |
| `GET` | `/products` | List products (ordered by ID) |
| `GET` | `/products/{id}` | Get product by ID |
| `POST` | `/products` | Create product |
| `PUT` | `/products/{id}` | Update product |
| `DELETE` | `/products/{id}` | Delete product |
| `POST` | `/products/{id}/restock?amount=10` | Atomically increment stock quantity |

## Getting Started

1. **Database** — Create `inventory_db` in PostgreSQL and configure `backend/.env` from [`backend/.env.example`](backend/.env.example):
   ```sql
   CREATE DATABASE inventory_db;
   ```

2. **Backend** (`http://localhost:8000`, docs at `/docs`):
   ```bash
   cd backend
   python -m venv .venv
   source .venv/bin/activate  # Windows: .venv\Scripts\activate
   pip install -r requirements.txt
   uvicorn main:app --reload
   ```

3. **Frontend** (`http://localhost:5173`, optional `frontend/.env` from [`frontend/.env.example`](frontend/.env.example)):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

**Shreyan Sardar** — [Portfolio](https://shreyansr.vercel.app/) · [GitHub](https://github.com/shreyansr01) · [LinkedIn](https://www.linkedin.com/in/shreyansardar/)
