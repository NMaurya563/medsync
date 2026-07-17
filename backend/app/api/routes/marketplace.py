from uuid import UUID

from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import select

from app.api.dependencies import DB, CurrentUser, Seller
from app.models import Order, Product, User
from app.repositories.common import record, replace_fields, save
from app.schemas.contracts import CheckoutIn, OrderStatusIn, ProductIn
from app.services.orders import change_status, checkout

router = APIRouter(tags=["marketplace"])


@router.get("/products")
def products(
    db: DB,
    search: str = Query("", max_length=160),
    category: str | None = None,
    offset: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
):
    query = (
        select(Product)
        .join(User, Product.seller_id == User.id)
        .where(
            Product.active.is_(True),
            User.is_active.is_(True),
            User.deleted_at.is_(None),
        )
    )
    if search:
        query = query.where(Product.name.icontains(search, autoescape=True))
    if category:
        query = query.where(Product.category == category)
    return [
        record(row)
        for row in db.scalars(
            query.order_by(Product.name, Product.id).offset(offset).limit(limit)
        )
    ]


@router.get("/products/{product_id}")
def product_detail(product_id: UUID, db: DB):
    product = db.scalar(
        select(Product)
        .join(User, Product.seller_id == User.id)
        .where(
            Product.id == product_id,
            Product.active.is_(True),
            User.is_active.is_(True),
            User.deleted_at.is_(None),
        )
    )
    if product is None:
        raise HTTPException(404, "Product not found.")
    return record(product)


@router.get("/seller/products")
def inventory(db: DB, seller: Seller):
    return [
        {**record(row), "low_stock": row.stock < row.low_stock_threshold}
        for row in db.scalars(
            select(Product)
            .where(Product.seller_id == seller.id)
            .order_by(Product.name)
            .limit(500)
        )
    ]


@router.post("/seller/products", status_code=201)
def add_product(data: ProductIn, db: DB, seller: Seller):
    return record(save(db, Product(seller_id=seller.id, **data.model_dump())))


@router.put("/seller/products/{product_id}")
def update_product(product_id: UUID, data: ProductIn, db: DB, seller: Seller):
    product = db.scalar(
        select(Product)
        .where(Product.id == product_id, Product.seller_id == seller.id)
        .with_for_update()
    )
    if product is None:
        raise HTTPException(404, "Product not found.")
    replace_fields(product, data.model_dump())
    return record(save(db, product))


@router.post("/orders", status_code=201)
def place_order(data: CheckoutIn, db: DB, user: CurrentUser):
    return [record(order) for order in checkout(db, user, data)]


@router.get("/orders")
def my_orders(db: DB, user: CurrentUser, offset: int = Query(0, ge=0)):
    return [
        record(row)
        for row in db.scalars(
            select(Order)
            .where(Order.user_id == user.id)
            .order_by(Order.created_at.desc())
            .offset(offset)
            .limit(50)
        )
    ]


@router.get("/seller/orders")
def seller_orders(db: DB, seller: Seller, offset: int = Query(0, ge=0)):
    return [
        record(row)
        for row in db.scalars(
            select(Order)
            .where(Order.seller_id == seller.id)
            .order_by(Order.created_at.desc())
            .offset(offset)
            .limit(50)
        )
    ]


@router.patch("/seller/orders/{order_id}/status")
def update_order(order_id: UUID, data: OrderStatusIn, db: DB, seller: Seller):
    return record(change_status(db, seller, order_id, data.status))
