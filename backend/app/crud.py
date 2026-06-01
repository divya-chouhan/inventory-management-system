from typing import List

from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from . import models, schemas


def get_products(db: Session) -> List[models.Product]:
    return db.query(models.Product).order_by(models.Product.name).all()


def get_product(db: Session, product_id: int) -> models.Product | None:
    return db.query(models.Product).filter(models.Product.id == product_id).first()


def create_product(db: Session, product_in: schemas.ProductCreate) -> models.Product:
    product = models.Product(**product_in.dict())
    db.add(product)
    try:
        db.commit()
        db.refresh(product)
        return product
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Product SKU must be unique.")


def update_product(db: Session, product_id: int, product_in: schemas.ProductUpdate) -> models.Product:
    product = get_product(db, product_id)
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    for field, value in product_in.dict(exclude_unset=True).items():
        setattr(product, field, value)
    try:
        db.commit()
        db.refresh(product)
        return product
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Product SKU must be unique.")


def delete_product(db: Session, product_id: int) -> None:
    product = get_product(db, product_id)
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    db.delete(product)
    db.commit()


def get_customers(db: Session) -> List[models.Customer]:
    return db.query(models.Customer).order_by(models.Customer.name).all()


def get_customer(db: Session, customer_id: int) -> models.Customer | None:
    return db.query(models.Customer).filter(models.Customer.id == customer_id).first()


def create_customer(db: Session, customer_in: schemas.CustomerCreate) -> models.Customer:
    customer = models.Customer(**customer_in.dict())
    db.add(customer)
    try:
        db.commit()
        db.refresh(customer)
        return customer
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Customer email must be unique.")


def update_customer(db: Session, customer_id: int, customer_in: schemas.CustomerUpdate) -> models.Customer:
    customer = get_customer(db, customer_id)
    if not customer:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found.")
    for field, value in customer_in.dict(exclude_unset=True).items():
        setattr(customer, field, value)
    try:
        db.commit()
        db.refresh(customer)
        return customer
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Customer email must be unique.")


def delete_customer(db: Session, customer_id: int) -> None:
    customer = get_customer(db, customer_id)
    if not customer:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found.")
    db.delete(customer)
    db.commit()


def get_orders(db: Session) -> List[models.Order]:
    return db.query(models.Order).order_by(models.Order.created_at.desc()).all()


def get_order(db: Session, order_id: int) -> models.Order | None:
    return db.query(models.Order).filter(models.Order.id == order_id).first()


def create_order(db: Session, order_in: schemas.OrderCreate) -> models.Order:
    customer = get_customer(db, order_in.customer_id)
    if not customer:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found.")

    order_items: list[models.OrderItem] = []
    total_amount = 0.0
    product_quantities: dict[int, int] = {}

    for item in order_in.items:
        product = get_product(db, item.product_id)
        if not product:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail=f"Product ID {item.product_id} not found.")

        product_quantities[product.id] = product_quantities.get(product.id, 0) + item.quantity

    for product_id, quantity in product_quantities.items():
        product = get_product(db, product_id)
        if quantity > product.stock:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for product {product.name}. Requested {quantity}, available {product.stock}.",
            )

    for item in order_in.items:
        product = get_product(db, item.product_id)
        product.stock -= item.quantity
        line_total = float(product.price) * item.quantity
        total_amount += line_total
        order_items.append(
            models.OrderItem(product_id=product.id, quantity=item.quantity, unit_price=product.price)
        )

    order = models.Order(customer_id=customer.id, total_amount=total_amount, items=order_items)
    db.add(order)
    db.commit()
    db.refresh(order)
    return order


def get_inventory(db: Session) -> List[models.Product]:
    return get_products(db)
