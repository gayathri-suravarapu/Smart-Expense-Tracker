import { useMemo } from "react";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar, Doughnut } from "react-chartjs-2";

import {
  TrendingUp,
  TrendingDown,
  Wallet,
} from "lucide-react";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
);

function Analytics({ transactions }) {

  const totalIncome = transactions
    .filter((t) => t.type?.toLowerCase() === "income")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpense = transactions
    .filter((t) => t.type?.toLowerCase() === "expense")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const balance = totalIncome - totalExpense;

  // Category-wise expense calculation
  const categoryData = useMemo(() => {
    const categories = {};

    transactions
      .filter((t) => t.type?.toLowerCase() === "expense")
      .forEach((t) => {
        categories[t.category] =
          (categories[t.category] || 0) + Number(t.amount);
      });

    return {
      labels: Object.keys(categories),
      values: Object.values(categories),
    };
  }, [transactions]);

  // Monthly income and expense calculation
  const monthlyData = useMemo(() => {
    const months = [
      "Jan", "Feb", "Mar", "Apr",
      "May", "Jun", "Jul", "Aug",
      "Sep", "Oct", "Nov", "Dec",
    ];

    const income = Array(12).fill(0);
    const expense = Array(12).fill(0);

    transactions.forEach((t) => {
      const date = new Date(`${t.date}T00:00:00`);

      if (
        Number.isNaN(date.getTime()) ||
        date.getFullYear() !== new Date().getFullYear()
      ) {
        return;
      }

      const month = date.getMonth();

      if (t.type?.toLowerCase() === "income") {
        income[month] += Number(t.amount);
      } else if (t.type?.toLowerCase() === "expense") {
        expense[month] += Number(t.amount);
      }
    });

    return {
      labels: months,
      datasets: [
        {
          label: "Income",
          data: income,
          backgroundColor: "#22c55e",
          borderRadius: 6,
        },
        {
          label: "Expenses",
          data: expense,
          backgroundColor: "#ef4444",
          borderRadius: 6,
        },
      ],
    };
  }, [transactions]);

  const formatAmount = (amount) =>
    `₹${amount.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <main className="page-container">

      <div className="page-header">
        <div>
          <h1>Analytics</h1>
          <p>Understand your income and spending patterns.</p>
        </div>
      </div>

      {/* Financial Summary */}

      <div className="stats-grid">

        <div className="stat-card">
          <div className="stat-card-top">
            <span>Total Income</span>
            <div className="stat-icon green">
              <TrendingUp size={22} />
            </div>
          </div>
          <h2>{formatAmount(totalIncome)}</h2>
          <p>Total money received</p>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span>Total Expenses</span>
            <div className="stat-icon red">
              <TrendingDown size={22} />
            </div>
          </div>
          <h2>{formatAmount(totalExpense)}</h2>
          <p>Total money spent</p>
        </div>

        <div className="stat-card">
          <div className="stat-card-top">
            <span>Net Balance</span>
            <div className="stat-icon purple">
              <Wallet size={22} />
            </div>
          </div>
          <h2>{formatAmount(balance)}</h2>
          <p>Income minus expenses</p>
        </div>

      </div>

      {/* Monthly Comparison Chart */}

      <div className="chart-card">
        <div className="section-heading">
          <h2>Monthly Income vs Expenses</h2>
          <p>Financial comparison for the current year</p>
        </div>

        <div style={{ height: "320px" }}>
          <Bar
            data={monthlyData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  position: "top",
                },
              },
              scales: {
                y: {
                  beginAtZero: true,
                },
              },
            }}
          />
        </div>
      </div>

      {/* Category Breakdown */}

      <div className="chart-card">
        <div className="section-heading">
          <h2>Expenses by Category</h2>
          <p>Understand where your money goes</p>
        </div>

        {categoryData.values.length === 0 ? (
          <p className="empty-state">
            No expense data available yet.
          </p>
        ) : (
          <div style={{
            height: "320px",
            maxWidth: "450px",
            margin: "auto",
          }}>
            <Doughnut
              data={{
                labels: categoryData.labels,
                datasets: [
                  {
                    data: categoryData.values,
                    backgroundColor: [
                      "#6366f1",
                      "#22c55e",
                      "#f59e0b",
                      "#ef4444",
                      "#06b6d4",
                      "#a855f7",
                      "#ec4899",
                      "#64748b",
                    ],
                    borderWidth: 2,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: "bottom",
                  },
                },
              }}
            />
          </div>
        )}
      </div>

    </main>
  );
}

export default Analytics;