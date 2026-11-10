from contextlib import asynccontextmanager
import os
from typing import List

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from database import Base, SessionLocal, engine, get_db
import models
from schemas import ProductCreate, ProductResponse, ProductUpdate


def seed_db():
    db = SessionLocal()
    try:
        if db.query(models.Product).count() == 0:
            dummy_products = [
                models.Product(
                    name="Mechanical Keyboard",
                    description="RGB backlit mechanical keyboard with hot-swappable switches",
                    price=89.99,
                    quantity=24,
                ),
                models.Product(
                    name="Wireless Mouse",
                    description="Ergonomic 2.4GHz wireless mouse with dual-mode bluetooth",
                    price=34.50,
                    quantity=15,
                ),
                models.Product(
                    name="4K Monitor",
                    description="27-inch IPS panel with 144Hz refresh rate and HDR400",
                    price=349.99,
                    quantity=6,
                ),
                models.Product(
                    name="USB-C Hub",
                    description="6-in-1 adapter with HDMI, USB 3.0, and 100W PD charging",
                    price=24.99,
                    quantity=42,
                ),
                models.Product(
                    name="Noise Cancelling Headphones",
                    description="Over-ear wireless headphones with premium ANC and 40h battery life",
                    price=199.99,
                    quantity=0,
                ),
            ]
            db.add_all(dummy_products)
            db.commit()
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    seed_db()
    yield


app = FastAPI(title="Crate", lifespan=lifespan)

allowed_origins = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def greet():
    return {"message": "Welcome to Crate"}


@app.get("/products", response_model=List[ProductResponse])
def all_products(db: Session = Depends(get_db)):
    return db.query(models.Product).all()


@app.get("/products/{id}", response_model=ProductResponse)
def products_by_id(id: int, db: Session = Depends(get_db)):
    product = db.query(models.Product).filter(models.Product.id == id).first()
    if not product:
        raise HTTPException(status_code=404, detail=f"Product with id {id} not found!")
    return product


@app.post("/products", response_model=ProductResponse, status_code=201)
def add_products(product: ProductCreate, db: Session = Depends(get_db)):
    new_product = models.Product(**product.model_dump())
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    return new_product


@app.put("/products/{id}", response_model=ProductResponse)
def update_products(id: int, product_update: ProductUpdate, db: Session = Depends(get_db)):
    db_product = db.query(models.Product).filter(models.Product.id == id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail=f"Product with id {id} not found!")

    update_data = product_update.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_product, field, value)

    db.commit()
    db.refresh(db_product)
    return db_product


@app.delete("/products/{id}")
def delete_products(id: int, db: Session = Depends(get_db)):
    db_product = db.query(models.Product).filter(models.Product.id == id).first()
    if not db_product:
        raise HTTPException(status_code=404, detail=f"Product with id {id} not found!")

    db.delete(db_product)
    db.commit()
    return {"message": "Product deleted successfully"}


@app.post("/products/{id}/restock", response_model=ProductResponse)
def restock_products(id: int, amount: int = 10, db: Session = Depends(get_db)):
    db_product = db.query(models.Product).filter(models.Product.id == id).first()
    if db_product is None:
        raise HTTPException(status_code=404, detail=f"Product with id {id} not found!")
    if amount <= 0:
        raise HTTPException(status_code=400, detail="Amount must be greater than 0")

    db_product.quantity += amount
    db.commit()
    db.refresh(db_product)
    return db_product
