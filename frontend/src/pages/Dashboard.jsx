import { useMemo } from "react";

import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Receipt,
  PiggyBank,
} from "lucide-react";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar } from "react-chartjs-2";

import StatCard from "../components/StatCard";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
);

function Dashboard({ transactions = [], budgets = [] }) {

  const today = new Date();
  const currentMonth = today.getFullYear() + "-" +
    String(today.getMonth() + 1).padStart(2, "0");

  const currentYear = today.getFullYear();

  // Overall income
  const totalIncome = transactions
    .filter((t) => t.type?.toLowerCase() === "income")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  // Overall expenses
  const totalExpense = transactions
    .filter((t) => t.type?.toLowerCase() === "expense")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  // Overall balance
  const balance = totalIncome - totalExpense;

  // Current month transactions
  const monthlyTransactions = transactions.filter(
    (t) => t.date?.slice(0, 7) === currentMonth
  );

  const monthlyIncome = monthlyTransactions
    .filter((t) => t.type?.toLowerCase() === "income")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const monthlyExpense = monthlyTransactions
    .filter((t) => t.type?.toLowerCase() === "expense")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  // Current month budgets
  const monthlyBudgets = budgets.filter(
    (b) => b.month === currentMonth
  );

  const totalBudget = monthlyBudgets.reduce(
    (sum, b) => sum + Number(b.amount || 0), 0
  );

  const remainingBudget = totalBudget - monthlyExpense;

  const budgetPercentage = totalBudget > 0
    ? (monthlyExpense / totalBudget) * 100
    : 0;

  // Chart data
  const chartData = useMemo(() => {

    const months = [
      "Jan", "Feb", "Mar", "Apr",
      "May", "Jun", "Jul", "Aug",
      "Sep", "Oct", "Nov", "Dec",
    ];

    const income = Array(12).fill(0);
    const expense = Array(12).fill(0);

    transactions.forEach((t) => {

      if (!t.date) return;

      const date = new Date(t.date + "T00:00:00");

      if (Number.isNaN(date.getTime())) return;

      if (date.getFullYear() !== currentYear) return;

      const month = date.getMonth();

      if (t.type?.toLowerCase() === "income") {
        income[month] += Number(t.amount || 0);
      }

      if (t.type?.toLowerCase() === "expense") {
        expense[month] += Number(t.amount || 0);
      }

    });

    return {
      labels: months,
      datasets: [
        {
          label: "Income",
          data: income,
          backgroundColor: "#22c55e",
          borderRadius: 5,
        },
        {
          label: "Expenses",
          data: expense,
          backgroundColor: "#ef4444",
          borderRadius: 5,
        },
      ],
    };

  }, [transactions, currentYear]);

  // Recent transactions
  const recentTransactions = [...transactions]
    .sort((a, b) => {
      return new Date(b.date) - new Date(a.date);
    })
    .slice(0, 5);

  return (

    <main className="page-container">

      {/* Dashboard Heading */}
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back! Here's your financial overview.</p>
        </div>
      </div>

      {/* Overall Statistics */}
      <div className="stats-grid">

        <StatCard
          title="Total Balance"
          amount={balance}
          icon={<Wallet size={22} />}
          color="purple"
          subtitle="Your available balance"
        />

        <StatCard
          title="Total Income"
          amount={totalIncome}
          icon={<TrendingUp size={22} />}
          color="green"
          subtitle="Total money received"
        />

        <StatCard
          title="Total Expenses"
          amount={totalExpense}
          icon={<TrendingDown size={22} />}
          color="red"
          subtitle="Total money spent"
        />

        <StatCard
          title="Transactions"
          amount={transactions.length}
          icon={<Receipt size={22} />}
          color="blue"
          subtitle="Total recorded transactions"
        />

      </div>

      {/* Monthly Summary */}
      <div className="chart-card">

        <div className="section-heading">
          <h2>Monthly Summary</h2>
          <p>
            {today.toLocaleString("en-IN", {
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>

        <div className="stats-grid">

          <StatCard
            title="Monthly Income"
            amount={monthlyIncome}
            icon={<TrendingUp size={22} />}
            color="green"
            subtitle="Income this month"
          />

          <StatCard
            title="Monthly Expenses"
            amount={monthlyExpense}
            icon={<TrendingDown size={22} />}
            color="red"
            subtitle="Expenses this month"
          />

        </div>

      </div>

      {/* Monthly Budget Overview */}
      <div className="chart-card">

        <div className="section-heading">
          <h2>Monthly Budget Overview</h2>
          <p>Track your spending against your monthly budget.</p>
        </div>

        <div className="stats-grid">

          <StatCard
            title="Total Budget"
            amount={totalBudget}
            icon={<PiggyBank size={22} />}
            color="purple"
            subtitle="Your monthly budget"
          />

          <StatCard
            title="Remaining Budget"
            amount={remainingBudget}
            icon={<Wallet size={22} />}
            color="green"
            subtitle="Budget remaining"
          />

        </div>

        {totalBudget > 0 ? (

          <div style={{ marginTop: "20px" }}>

            <p>
              Budget Used: {Math.round(budgetPercentage)}%
            </p>

            <div
              style={{
                width: "100%",
                height: "12px",
                backgroundColor: "#e5e7eb",
                borderRadius: "10px",
                overflow: "hidden",
                marginTop: "10px",
              }}
            >

              <div
                style={{
                  width: `${Math.min(budgetPercentage, 100)}%`,
                  height: "100%",
                  backgroundColor:
                    budgetPercentage > 100 ? "#ef4444" : "#22c55e",
                  borderRadius: "10px",
                }}
              />

            </div>

            {budgetPercentage > 100 && (
              <p style={{ color: "#ef4444", marginTop: "10px" }}>
                Your monthly budget has been exceeded.
              </p>
            )}

          </div>

        ) : (

          <p style={{ marginTop: "15px" }}>
            No budgets created for this month yet.
          </p>

        )}

      </div>

      {/* Income vs Expenses Chart */}
      <div className="chart-card">

        <div className="section-heading">
          <h2>Income vs Expenses</h2>
          <p>Monthly financial overview for {currentYear}</p>
        </div>

        <div style={{ height: "320px" }}>

          <Bar
            data={chartData}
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

      {/* Recent Transactions */}
      <div className="table-card">

        <div className="table-heading">
          <h2>Recent Transactions</h2>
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
              </tr>
            </thead>

            <tbody>

              {recentTransactions.length === 0 ? (

                <tr>
                  <td colSpan="5" className="empty-state">
                    No transactions available.
                  </td>
                </tr>

              ) : (

                recentTransactions.map((t) => (

                  <tr key={t.id}>
                    <td>{t.title}</td>
                    <td>{t.category}</td>
                    <td>{t.date}</td>

                    <td>
                      <span
                        className={`type-badge ${t.type?.toLowerCase()}`}
                      >
                        {t.type}
                      </span>
                    </td>

                    <td>
                      ₹{Number(t.amount || 0).toLocaleString("en-IN")}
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

export default Dashboard;