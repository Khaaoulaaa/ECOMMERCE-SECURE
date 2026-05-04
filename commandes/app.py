import os
from pathlib import Path

import psycopg
from flask import Flask, jsonify, request
from prometheus_client import CONTENT_TYPE_LATEST, Counter, generate_latest

app = Flask(__name__)
ORDERS_CREATED = Counter("commandes_created_total", "Nombre de commandes créées")


def read_secret(name: str, default: str = "") -> str:
    secret_file = os.getenv(f"{name}_FILE")
    if secret_file and Path(secret_file).exists():
        return Path(secret_file).read_text(encoding="utf-8").strip()
    return os.getenv(name, default)


def dsn() -> str:
    password = read_secret("POSTGRES_PASSWORD")
    return (
        f"host={os.getenv('POSTGRES_HOST', 'postgres')} "
        f"dbname={os.getenv('POSTGRES_DB', 'commandes')} "
        f"user={os.getenv('POSTGRES_USER', 'ecommerce')} "
        f"password={password}"
    )


def init_db() -> None:
    with psycopg.connect(dsn()) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS orders (
              id SERIAL PRIMARY KEY,
              customer TEXT NOT NULL,
              total NUMERIC(10, 2) NOT NULL CHECK (total >= 0),
              created_at TIMESTAMPTZ NOT NULL DEFAULT now()
            )
            """
        )


@app.get("/health")
def health():
    return jsonify(service="commandes", status="ok")


@app.get("/orders")
def list_orders():
    with psycopg.connect(dsn()) as conn:
        rows = conn.execute(
            "SELECT id, customer, total::float, created_at FROM orders ORDER BY id DESC LIMIT 50"
        ).fetchall()
    return jsonify(
        [
            {"id": row[0], "customer": row[1], "total": row[2], "created_at": row[3].isoformat()}
            for row in rows
        ]
    )


@app.post("/orders")
def create_order():
    payload = request.get_json(silent=True) or {}
    customer = payload.get("customer")
    total = payload.get("total")
    if not customer or not isinstance(total, (int, float)):
        return jsonify(error="customer and numeric total are required"), 400

    with psycopg.connect(dsn()) as conn:
        order_id = conn.execute(
            "INSERT INTO orders (customer, total) VALUES (%s, %s) RETURNING id",
            (customer, total),
        ).fetchone()[0]
    ORDERS_CREATED.inc()
    return jsonify(id=order_id, customer=customer, total=total), 201


@app.get("/metrics")
def metrics():
    return generate_latest(), 200, {"Content-Type": CONTENT_TYPE_LATEST}


init_db()
