from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from . import crud, database, models, schemas, config

models.Base.metadata.create_all(bind=database.engine)

app = FastAPI(title="Inventory & Order Management API")
settings = config.settings

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/products", response_model=list[schemas.ProductOut])
def list_products(db: Session = Depends(database.get_db)):
    return crud.get_products(db)


@app.post("/products", response_model=schemas.ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(product: schemas.ProductCreate, db: Session = Depends(database.get_db)):
    return crud.create_product(db, product)


@app.get("/products/{product_id}", response_model=schemas.ProductOut)
def read_product(product_id: int, db: Session = Depends(database.get_db)):
    product = crud.get_product(db, product_id)
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found.")
    return product


@app.put("/products/{product_id}", response_model=schemas.ProductOut)
def update_product(product_id: int, product_in: schemas.ProductUpdate, db: Session = Depends(database.get_db)):
    return crud.update_product(db, product_id, product_in)


@app.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(product_id: int, db: Session = Depends(database.get_db)):
    crud.delete_product(db, product_id)
    return None


@app.get("/customers", response_model=list[schemas.CustomerOut])
def list_customers(db: Session = Depends(database.get_db)):
    return crud.get_customers(db)


@app.post("/customers", response_model=schemas.CustomerOut, status_code=status.HTTP_201_CREATED)
def create_customer(customer: schemas.CustomerCreate, db: Session = Depends(database.get_db)):
    return crud.create_customer(db, customer)


@app.get("/customers/{customer_id}", response_model=schemas.CustomerOut)
def read_customer(customer_id: int, db: Session = Depends(database.get_db)):
    customer = crud.get_customer(db, customer_id)
    if not customer:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Customer not found.")
    return customer


@app.put("/customers/{customer_id}", response_model=schemas.CustomerOut)
def update_customer(customer_id: int, customer_in: schemas.CustomerUpdate, db: Session = Depends(database.get_db)):
    return crud.update_customer(db, customer_id, customer_in)


@app.delete("/customers/{customer_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_customer(customer_id: int, db: Session = Depends(database.get_db)):
    crud.delete_customer(db, customer_id)
    return None


@app.get("/orders", response_model=list[schemas.OrderOut])
def list_orders(db: Session = Depends(database.get_db)):
    orders = crud.get_orders(db)
    return [
        schemas.OrderOut(
            id=o.id,
            customer_id=o.customer_id,
            customer_name=o.customer.name,
            created_at=o.created_at,
            total_amount=float(o.total_amount),
            items=[
                schemas.OrderItemOut(
                    product_id=item.product_id,
                    product_name=item.product.name,
                    quantity=item.quantity,
                    unit_price=float(item.unit_price),
                )
                for item in o.items
            ],
        )
        for o in orders
    ]


@app.post("/orders", response_model=schemas.OrderOut, status_code=status.HTTP_201_CREATED)
def create_order(order_in: schemas.OrderCreate, db: Session = Depends(database.get_db)):
    order = crud.create_order(db, order_in)
    return schemas.OrderOut(
        id=order.id,
        customer_id=order.customer_id,
        customer_name=order.customer.name,
        created_at=order.created_at,
        total_amount=float(order.total_amount),
        items=[
            schemas.OrderItemOut(
                product_id=item.product_id,
                product_name=item.product.name,
                quantity=item.quantity,
                unit_price=float(item.unit_price),
            )
            for item in order.items
        ],
    )


@app.get("/orders/{order_id}", response_model=schemas.OrderOut)
def read_order(order_id: int, db: Session = Depends(database.get_db)):
    order = crud.get_order(db, order_id)
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found.")
    return schemas.OrderOut(
        id=order.id,
        customer_id=order.customer_id,
        customer_name=order.customer.name,
        created_at=order.created_at,
        total_amount=float(order.total_amount),
        items=[
            schemas.OrderItemOut(
                product_id=item.product_id,
                product_name=item.product.name,
                quantity=item.quantity,
                unit_price=float(item.unit_price),
            )
            for item in order.items
        ],
    )


@app.get("/inventory", response_model=list[schemas.ProductOut])
def inventory(db: Session = Depends(database.get_db)):
    return crud.get_inventory(db)
