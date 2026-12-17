# Crate

> Lightweight inventory tracker and REST API built with FastAPI, PostgreSQL, and React.

| Dashboard | Inventory |
| :---: | :---: |
| ![Dashboard](docs/home_page.png) | ![Inventory](docs/all_product_page.png) |

| Product details | Add / edit product |
| :---: | :---: |
| ![Product details](docs/product_details_card.png) | ![Add / edit product](docs/add_product_page.png) |

## Features

- **Dashboard**: Live totals for all products, low stock (`<= 10`), and out-of-stock items, plus a restock alert list.
- **Inventory**: Instant search (name, description, or ID), stock-status filters, column sorting, and one-click `Restock +10`.
- **Validation & Persistence**: Pydantic validation, numeric pricing, atomic SQL restocking, and starter data seeded on first boot.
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
| `POST` | `/products/{id}/restock?amount=10` | Add stock units (atomic update) |

## Getting Started

1. **Database**: Create `inventory_db` in PostgreSQL and configure `backend/.env` from [`backend/.env.example`](backend/.env.example):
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

**Shreyan Sardar** · [Portfolio](https://shreyansr.vercel.app/) · [GitHub](https://github.com/shreyansr01) · [LinkedIn](https://www.linkedin.com/in/shreyansardar/)
