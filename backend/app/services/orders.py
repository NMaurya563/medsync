from collections import defaultdict
from decimal import Decimal
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Notification, Order, Product, User
from app.schemas.contracts import CheckoutIn

TRANSITIONS = {
    "Pending": {"Packing", "Cancelled"},
    "Packing": {"Out for delivery", "Cancelled"},
    "Out for delivery": {"Delivered"},
    "Delivered": set(),
    "Cancelled": set(),
}


def checkout(db: Session, user: User, data: CheckoutIn) -> list[Order]:
    quantities: dict[UUID, int] = defaultdict(int)
    for item in data.items:
        quantities[item.product_id] += item.quantity
    if any(quantity > 100 for quantity in quantities.values()):
        raise HTTPException(422, "Maximum quantity per product is 100.")
    products = db.scalars(
        select(Product)
        .where(Product.id.in_(quantities))
        .order_by(Product.id)
        .with_for_update()
    ).all()
    if len(products) != len(quantities):
        raise HTTPException(409, "One or more products are unavailable.")
    groups: dict[UUID, list[dict]] = defaultdict(list)
    totals: dict[UUID, Decimal] = defaultdict(lambda: Decimal("0.00"))
    for product in products:
        seller = db.get(User, product.seller_id)
        if (
            not product.active
            or seller is None
            or not seller.is_active
            or seller.deleted_at is not None
        ):
            raise HTTPException(409, "One or more products are unavailable.")
        if product.prescription_required:
            raise HTTPException(
                409,
                "Prescription checkout is unavailable until verified prescription review is implemented.",
            )
        quantity = quantities[product.id]
        if product.stock < quantity:
            raise HTTPException(409, f"Insufficient stock for {product.name}.")
        product.stock -= quantity
        groups[product.seller_id].append(
            {
                "product_id": str(product.id),
                "name": product.name,
                "unit_price": str(product.price),
                "quantity": quantity,
            }
        )
        totals[product.seller_id] += product.price * quantity
    orders = []
    for seller_id, items in groups.items():
        if totals[seller_id] > Decimal("9999999999.99"):
            raise HTTPException(422, "Order total exceeds the supported amount.")
        order = Order(
            user_id=user.id,
            seller_id=seller_id,
            items=items,
            delivery_address=data.delivery_address,
            total=totals[seller_id],
        )
        db.add(order)
        db.flush()
        orders.append(order)
        for recipient in (user.id, seller_id):
            db.add(
                Notification(
                    user_id=recipient,
                    title="Order placed",
                    message=f"Order {order.id} is pending. Payment: cash on delivery.",
                )
            )
    db.commit()
    return orders


def change_status(db: Session, seller: User, order_id: UUID, status: str) -> Order:
    order = db.scalar(
        select(Order)
        .where(Order.id == order_id, Order.seller_id == seller.id)
        .with_for_update()
    )
    if order is None:
        raise HTTPException(404, "Order not found.")
    if status not in TRANSITIONS.get(order.status, set()):
        raise HTTPException(409, "Invalid order-status transition.")
    if status == "Cancelled":
        quantities = {
            UUID(item["product_id"]): item["quantity"] for item in order.items
        }
        for product in db.scalars(
            select(Product)
            .where(Product.id.in_(quantities))
            .order_by(Product.id)
            .with_for_update()
        ):
            product.stock += quantities[product.id]
    order.status = status
    db.add(
        Notification(
            user_id=order.user_id,
            title="Order update",
            message=f"Order {order.id}: {status}.",
        )
    )
    db.commit()
    return order
