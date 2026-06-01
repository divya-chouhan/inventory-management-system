import { useEffect, useMemo, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

const fetchJson = async (url, options = {}) => {
  const response = await fetch(`${API_URL}${url}`, options);
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.detail || response.statusText || "Request failed.");
  }
  return response.json();
};

export default function App() {
  const [tab, setTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [productForm, setProductForm] = useState({ name: "", sku: "", price: "", stock: "" });
  const [customerForm, setCustomerForm] = useState({ name: "", email: "", phone: "", address: "" });
  const [orderForm, setOrderForm] = useState({ customer_id: "", items: [{ product_id: "", quantity: "" }] });

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [productsData, customersData, ordersData] = await Promise.all([
        fetchJson("/products"),
        fetchJson("/customers"),
        fetchJson("/orders"),
      ]);
      setProducts(productsData);
      setCustomers(customersData);
      setOrders(ordersData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateProduct = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await fetchJson("/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: productForm.name,
          sku: productForm.sku,
          description: "",
          price: parseFloat(productForm.price),
          stock: parseInt(productForm.stock, 10),
        }),
      });
      setProductForm({ name: "", sku: "", price: "", stock: "" });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateCustomer = async (event) => {
    event.preventDefault();
    setError("");
    try {
      await fetchJson("/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(customerForm),
      });
      setCustomerForm({ name: "", email: "", phone: "", address: "" });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateOrder = async (event) => {
    event.preventDefault();
    setError("");
    try {
      const items = orderForm.items
        .filter((item) => item.product_id && item.quantity)
        .map((item) => ({ product_id: parseInt(item.product_id, 10), quantity: parseInt(item.quantity, 10) }));
      if (!items.length) {
        throw new Error("Add at least one order item.");
      }
      await fetchJson("/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customer_id: parseInt(orderForm.customer_id, 10), items }),
      });
      setOrderForm({ customer_id: "", items: [{ product_id: "", quantity: "" }] });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const addOrderItem = () => {
    setOrderForm((prev) => ({ ...prev, items: [...prev.items, { product_id: "", quantity: "" }] }));
  };

  const updateOrderItem = (index, field, value) => {
    setOrderForm((prev) => {
      const nextItems = [...prev.items];
      nextItems[index] = { ...nextItems[index], [field]: value };
      return { ...prev, items: nextItems };
    });
  };

  const productOptions = useMemo(
    () => products.map((product) => ({ key: product.id, label: `${product.name} (${product.sku})`, value: product.id })),
    [products],
  );

  return (
  <div
    style={{
      fontFamily: "system-ui, sans-serif",
      padding: "24px",
      maxWidth: "1000px",
      margin: "0 auto",
      width: "100%",
      boxSizing: "border-box",
    }}
  >

      <nav style={{ display: "flex", gap: 12, marginBottom: 24 }}>
        {[
          { id: "products", label: "Products" },
          { id: "customers", label: "Customers" },
          { id: "orders", label: "Orders" },
          { id: "inventory", label: "Inventory" },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            style={{
              padding: "10px 16px",
              border: tab === item.id ? "2px solid #333" : "1px solid #ddd",
              background: tab === item.id ? "#f0f0f0" : "white",
              cursor: "pointer",
            }}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {error && (
        <div style={{ marginBottom: 16, padding: 12, border: "1px solid #d33", background: "#fee", color: "#900" }}>
          {error}
        </div>
      )}

      {loading ? (
        <div>Loading...</div>
      ) : tab === "products" ? (
        <section>
          <h2>Products</h2>
          <form onSubmit={handleCreateProduct} style={{ display: "grid", gap: 12, maxWidth: 480, marginBottom: 24 }}>
            <input
              placeholder="Name"
              value={productForm.name}
              onChange={(e) => setProductForm((prev) => ({ ...prev, name: e.target.value }))}
              required
            />
            <input
              placeholder="SKU"
              value={productForm.sku}
              onChange={(e) => setProductForm((prev) => ({ ...prev, sku: e.target.value }))}
              required
            />
            <input
              placeholder="Price"
              type="number"
              step="0.01"
              value={productForm.price}
              onChange={(e) => setProductForm((prev) => ({ ...prev, price: e.target.value }))}
              required
            />
            <input
              placeholder="Stock"
              type="number"
              min="0"
              value={productForm.stock}
              onChange={(e) => setProductForm((prev) => ({ ...prev, stock: e.target.value }))}
              required
            />
            <button type="submit">Create Product</button>
          </form>

          <table
            style={{
              width: "100%",
              maxWidth: "800px",
              borderCollapse: "collapse",
              marginTop: "16px",
           }}
         >
            <thead>
              <tr>
                <th style={{ borderBottom: "1px solid #ccc", textAlign: "left", padding: 8 }}>Name</th>
                <th style={{ borderBottom: "1px solid #ccc", padding: 8 }}>SKU</th>
                <th style={{ borderBottom: "1px solid #ccc", padding: 8 }}>Price</th>
                <th style={{ borderBottom: "1px solid #ccc", padding: 8 }}>Stock</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td style={{ padding: 8 }}>{product.name}</td>
                  <td style={{ padding: 8 }}>{product.sku}</td>
                  <td style={{ padding: 8 }}>${product.price.toFixed(2)}</td>
                  <td style={{ padding: 8 }}>{product.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : tab === "customers" ? (
        <section>
          <h2>Customers</h2>
          <form onSubmit={handleCreateCustomer} style={{ display: "grid", gap: 12, maxWidth: 480, marginBottom: 24 }}>
            <input
              placeholder="Name"
              value={customerForm.name}
              onChange={(e) => setCustomerForm((prev) => ({ ...prev, name: e.target.value }))}
              required
            />
            <input
              placeholder="Email"
              type="email"
              value={customerForm.email}
              onChange={(e) => setCustomerForm((prev) => ({ ...prev, email: e.target.value }))}
              required
            />
            <input
              placeholder="Phone"
              value={customerForm.phone}
              onChange={(e) => setCustomerForm((prev) => ({ ...prev, phone: e.target.value }))}
            />
            <input
              placeholder="Address"
              value={customerForm.address}
              onChange={(e) => setCustomerForm((prev) => ({ ...prev, address: e.target.value }))}
            />
            <button type="submit">Create Customer</button>
          </form>

          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ borderBottom: "1px solid #ccc", padding: 8 }}>Name</th>
                <th style={{ borderBottom: "1px solid #ccc", padding: 8 }}>Email</th>
                <th style={{ borderBottom: "1px solid #ccc", padding: 8 }}>Phone</th>
                <th style={{ borderBottom: "1px solid #ccc", padding: 8 }}>Address</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td style={{ padding: 8 }}>{customer.name}</td>
                  <td style={{ padding: 8 }}>{customer.email}</td>
                  <td style={{ padding: 8 }}>{customer.phone}</td>
                  <td style={{ padding: 8 }}>{customer.address}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : tab === "orders" ? (
        <section>
          <h2>Orders</h2>
          <form onSubmit={handleCreateOrder} style={{ display: "grid", gap: 12, maxWidth: 620, marginBottom: 24 }}>
            <select
              value={orderForm.customer_id}
              onChange={(e) => setOrderForm((prev) => ({ ...prev, customer_id: e.target.value }))}
              required
            >
              <option value="">Select Customer</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name} ({customer.email})
                </option>
              ))}
            </select>

            {orderForm.items.map((item, index) => (
              <div key={index} style={{ display: "grid", gap: 8, gridTemplateColumns: "1fr 1fr", alignItems: "end" }}>
                <select
                  value={item.product_id}
                  onChange={(e) => updateOrderItem(index, "product_id", e.target.value)}
                  required
                >
                  <option value="">Select Product</option>
                  {productOptions.map((product) => (
                    <option key={product.key} value={product.value}>
                      {product.label}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min="1"
                  placeholder="Quantity"
                  value={item.quantity}
                  onChange={(e) => updateOrderItem(index, "quantity", e.target.value)}
                  required
                />
              </div>
            ))}

            <button type="button" onClick={addOrderItem} style={{ width: 160 }}>
              Add Item
            </button>
            <button type="submit">Create Order</button>
          </form>

          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ borderBottom: "1px solid #ccc", padding: 8 }}>Order ID</th>
                <th style={{ borderBottom: "1px solid #ccc", padding: 8 }}>Customer</th>
                <th style={{ borderBottom: "1px solid #ccc", padding: 8 }}>Created At</th>
                <th style={{ borderBottom: "1px solid #ccc", padding: 8 }}>Total</th>
                <th style={{ borderBottom: "1px solid #ccc", padding: 8 }}>Items</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td style={{ padding: 8 }}>{order.id}</td>
                  <td style={{ padding: 8 }}>{order.customer_name}</td>
                  <td style={{ padding: 8 }}>{new Date(order.created_at).toLocaleString()}</td>
                  <td style={{ padding: 8 }}>${order.total_amount.toFixed(2)}</td>
                  <td style={{ padding: 8 }}>
                    {order.items.map((item) => (
                      <div key={`${order.id}-${item.product_id}`}>
                        {item.product_name} x {item.quantity}
                      </div>
                    ))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : (
        <section>
          <h2>Inventory</h2>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ borderBottom: "1px solid #ccc", padding: 8 }}>Product</th>
                <th style={{ borderBottom: "1px solid #ccc", padding: 8 }}>SKU</th>
                <th style={{ borderBottom: "1px solid #ccc", padding: 8 }}>Stock</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td style={{ padding: 8 }}>{product.name}</td>
                  <td style={{ padding: 8 }}>{product.sku}</td>
                  <td style={{ padding: 8 }}>{product.stock}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
