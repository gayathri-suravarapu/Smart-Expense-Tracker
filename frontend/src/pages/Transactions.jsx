import { useState } from "react";
import {
  Plus,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

import {
  addTransaction,
  updateTransaction,
  deleteTransaction,
} from "../services/api";

const initialForm = {
  title: "",
  amount: "",
  type: "Expense",
  category: "Food",
  date: new Date().toISOString().split("T")[0],
};

function Transactions({ transactions, setTransactions }) {
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const categories = [
    "Food",
    "Travel",
    "Shopping",
    "Education",
    "Bills",
    "Health",
    "Salary",
    "Other",
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const enteredAmount = form.amount.trim();
    const amount = Number(enteredAmount);

    if (
      !form.title.trim() ||
      !/^\d+(\.\d{1,2})?$/.test(enteredAmount) ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !form.date
    ) {
      setError("Please enter a valid amount and transaction details.");
      return;
    }

    const transactionData = {
      title: form.title.trim(),
      amount: amount,
      type: form.type,
      category: form.category,
      date: form.date,
    };

    console.log("Amount entered:", enteredAmount);
    console.log("Amount submitted:", transactionData.amount);

    try {
      setSaving(true);

      if (editingId !== null) {
        const updated = await updateTransaction(
          editingId,
          transactionData
        );

        setTransactions((previous) =>
          previous.map((item) =>
            item.id === editingId ? updated : item
          )
        );
      } else {
        const created = await addTransaction(transactionData);

        setTransactions((previous) => [
          ...previous,
          created,
        ]);
      }

      setForm(initialForm);
      setEditingId(null);
      setShowForm(false);

    } catch (err) {
      console.error("Transaction error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to save transaction. Please check your backend."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (transaction) => {
    setForm({
      title: transaction.title,
      amount: String(transaction.amount),
      type: transaction.type,
      category: transaction.category,
      date: transaction.date,
    });

    setEditingId(transaction.id);
    setShowForm(true);
    setError("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this transaction?")) {
      return;
    }

    try {
      await deleteTransaction(id);

      setTransactions((previous) =>
        previous.filter((item) => item.id !== id)
      );

    } catch (err) {
      console.error("Delete error:", err);
      setError("Unable to delete transaction.");
    }
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(initialForm);
    setError("");
  };

  return (
    <main className="page-container">

      <div className="page-header">
        <div>
          <h1>Transactions</h1>
          <p>Manage your income and expenses.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            setForm(initialForm);
            setEditingId(null);
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Add Transaction
        </button>
      </div>

      {showForm && (
        <div className="form-card">

          <div className="form-heading">
            <h2>
              {editingId !== null
                ? "Edit Transaction"
                : "New Transaction"}
            </h2>

            <button
              type="button"
              className="icon-button"
              onClick={closeForm}
            >
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="form-grid">

              <div className="form-group">
                <label>Title</label>

                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter title"
                  required
                />
              </div>

              <div className="form-group">
                <label>Amount (₹)</label>

                <input
                  name="amount"
                  type="text"
                  inputMode="decimal"
                  value={form.amount}
                  onChange={handleChange}
                  placeholder="Enter amount"
                  required
                />
              </div>

              <div className="form-group">
                <label>Type</label>

                <select
                  name="type"
                  value={form.type}
                  onChange={handleChange}
                >
                  <option value="Income">Income</option>
                  <option value="Expense">Expense</option>
                </select>
              </div>

              <div className="form-group">
                <label>Category</label>

                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Date</label>

                <input
                  name="date"
                  type="date"
                  value={form.date}
                  onChange={handleChange}
                  required
                />
              </div>

            </div>

            {error && (
              <p className="form-error">{error}</p>
            )}

            <div className="form-actions">

              <button
                type="button"
                className="secondary-button"
                onClick={closeForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId !== null
                    ? "Update Transaction"
                    : "Save Transaction"}
              </button>

            </div>

          </form>
        </div>
      )}

      {!showForm && error && (
        <p className="form-error">{error}</p>
      )}

      <div className="table-card">

        <div className="table-heading">
          <h2>All Transactions</h2>
          <span>{transactions.length} records</span>
        </div>

        <div className="table-wrapper">

          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Date</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {transactions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-state">
                    No transactions found. Add your first transaction!
                  </td>
                </tr>
              ) : (
                transactions.map((transaction) => (
                  <tr key={transaction.id}>

                    <td>{transaction.title}</td>

                    <td>{transaction.category}</td>

                    <td>{transaction.date}</td>

                    <td>
                      <span
                        className={`type-badge ${
                          transaction.type.toLowerCase()
                        }`}
                      >
                        {transaction.type}
                      </span>
                    </td>

                    <td>
                      ₹{Number(transaction.amount).toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </td>

                    <td>
                      <button
                        className="table-action edit"
                        onClick={() => handleEdit(transaction)}
                        title="Edit"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        className="table-action delete"
                        onClick={() => handleDelete(transaction.id)}
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>

        </div>
      </div>

    </main>
  );
}

export default Transactions;