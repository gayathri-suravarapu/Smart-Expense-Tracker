import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import {
  addBudget,
  updateBudget,
  deleteBudget as deleteBudgetAPI,
} from "../services/api";

const budgetCategories = [
  "Food",
  "Travel",
  "Shopping",
  "Education",
  "Bills",
  "Health",
  "Other",
];

function Budgets({ budgets, setBudgets, transactions }) {
  const [category, setCategory] = useState("Food");
  const [amount, setAmount] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const currentMonth = new Date().toISOString().slice(0, 7);

  const handleAddBudget = async (e) => {
    e.preventDefault();
    setError("");

    const budgetAmount = Number(amount);

    if (!Number.isFinite(budgetAmount) || budgetAmount <= 0) {
      setError("Enter a valid budget amount.");
      return;
    }

    const existing = budgets.find(
      (b) => b.category === category && b.month === currentMonth
    );

    const budgetData = {
      category,
      amount: budgetAmount,
      month: currentMonth,
    };

    try {
      setSaving(true);

      let savedBudget;

      if (existing) {
        savedBudget = await updateBudget(existing.id, budgetData);

        setBudgets((prev) =>
          prev.map((b) =>
            b.id === existing.id ? savedBudget : b
          )
        );
      } else {
        savedBudget = await addBudget(budgetData);

        setBudgets((prev) => [...prev, savedBudget]);
      }

      setAmount("");
    } catch (err) {
      console.error("Budget save error:", err);
      setError("Unable to save budget. Please check your backend.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBudget = async (id) => {
    if (!window.confirm("Are you sure you want to delete this budget?")) {
      return;
    }

    setError("");

    try {
      await deleteBudgetAPI(id);

      setBudgets((prev) =>
        prev.filter((b) => b.id !== id)
      );
    } catch (err) {
      console.error("Budget delete error:", err);
      setError("Unable to delete budget.");
    }
  };

  const getSpent = (categoryName) => {
    const now = new Date();

    return transactions
      .filter((t) => {
        const date = new Date(`${t.date}T00:00:00`);

        return (
          t.type === "Expense" &&
          t.category === categoryName &&
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear()
        );
      })
      .reduce((sum, t) => sum + Number(t.amount), 0);
  };

  const currentBudgets = budgets.filter(
    (budget) => budget.month === currentMonth
  );

  return (
    <div className="page-content">
      <div className="welcome-section">
        <div>
          <h1>Budgets</h1>
          <p>Set monthly spending limits and monitor your expenses.</p>
        </div>
      </div>

      <div className="panel budget-form-panel">
        <h3>Create Monthly Budget</h3>

        <form className="budget-form" onSubmit={handleAddBudget}>
          <div>
            <label>Category</label>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {budgetCategories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label>Budget Amount (₹)</label>

            <input
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Enter budget"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="primary-button"
            disabled={saving}
          >
            <Plus size={18} />
            {saving ? "Saving..." : "Save Budget"}
          </button>
        </form>

        {error && <p className="expense-text">{error}</p>}
      </div>

      <div className="budget-grid">
        {currentBudgets.length === 0 ? (
          <div className="panel empty-state">
            No budgets created yet.
            <p>Create your first monthly budget above.</p>
          </div>
        ) : (
          currentBudgets.map((budget) => {
            const spent = getSpent(budget.category);
            const percentage =
              (spent / Number(budget.amount)) * 100;

            const progress = Math.min(percentage, 100);

            return (
              <div className="panel budget-card" key={budget.id}>
                <div className="budget-card-heading">
                  <div>
                    <h3>{budget.category}</h3>
                    <p>Monthly budget</p>
                  </div>

                  <button
                    className="delete-button"
                    onClick={() => handleDeleteBudget(budget.id)}
                    aria-label="Delete budget"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>

                <h2>₹{spent.toLocaleString("en-IN")}</h2>

                <p className="panel-subtitle">
                  of ₹{Number(budget.amount).toLocaleString("en-IN")}
                </p>

                <div className="progress-track">
                  <div
                    className={`progress-fill ${
                      percentage > 100 ? "over-budget" : ""
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <p
                  className={
                    percentage > 100 ? "expense-text" : "income-text"
                  }
                >
                  {percentage > 100
                    ? "Budget exceeded!"
                    : `${Math.round(percentage)}% used`}
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default Budgets;