import { useState, useEffect } from "react";

const API = "http://localhost:3000/api/orders";

function App() {
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    order_id: "",
    branch_id: "",
    amount: ""
  });

  async function fetchOrders() {
    try {
      const res = await fetch(API);
      if (!res.ok) throw new Error("Failed to fetch orders");
      setOrders(await res.json());
    } catch (err) {
      setMessage(err.message);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  async function createOrder(e) {
    e.preventDefault();

    try {
      const res = await fetch(API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(form)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || data.Msg || "Request failed");
      }

      setMessage("Order created successfully");
      setForm({ order_id: "", branch_id: "", amount: "" });
      fetchOrders();
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <div style={{ padding: "30px" }}>
      <h1>Billing Management System</h1>

      <h2>Create Order</h2>

      <form onSubmit={createOrder}>
        {Object.keys(form).map((field) => (
          <input
            key={field}
            type="number"
            step={field === "amount" ? "0.01" : "1"}
            placeholder={field}
            value={form[field]}
            required
            onChange={(e) =>
              setForm({ ...form, [field]: e.target.value })
            }
          />
        ))}

        <button type="submit">Create Order</button>
      </form>

      <p>{message}</p>

      <h2>All Orders</h2>

      <table border="1" cellPadding="10">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Branch ID</th>
            <th>Amount</th>
          </tr>
        </thead>

        <tbody>
          {orders.map((order) => (
            <tr key={order.order_id}>
              <td>{order.order_id}</td>
              <td>{order.branch_id}</td>
              <td>{order.amount}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;