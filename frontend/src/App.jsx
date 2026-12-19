import { useEffect, useState } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Analytics from "./pages/Analytics";
import Budgets from "./pages/Budgets";
import Login from "./pages/Login";
import Register from "./pages/Register";

import {
  api,
  getTransactions,
  getBudgets,
  logoutUser,
} from "./services/api";

function AppLayout({
  user,
  onLogout,
  transactions,
  setTransactions,
  budgets,
  setBudgets,
}) {
  return (
    <div className="app-layout">
      <Sidebar />

      <div className="main-section">
        <Navbar
          user={user}
          onLogout={onLogout}
          budgets={budgets}
          transactions={transactions}
        />

        <Routes>
          <Route
            path="/"
            element={
              <Dashboard
                transactions={transactions}
                budgets={budgets}
              />
            }
          />

          <Route
            path="/transactions"
            element={
              <Transactions
                transactions={transactions}
                setTransactions={setTransactions}
              />
            }
          />

          <Route
            path="/analytics"
            element={<Analytics transactions={transactions} />}
          />

          <Route
            path="/budgets"
            element={
              <Budgets
                budgets={budgets}
                setBudgets={setBudgets}
                transactions={transactions}
              />
            }
          />

          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />
        </Routes>
      </div>
    </div>
  );
}

function AppContent() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadUserData = async () => {
    const [transactionData, budgetData] = await Promise.all([
      getTransactions(),
      getBudgets(),
    ]);

    setTransactions(transactionData);
    setBudgets(budgetData);
  };

  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await api.get("/auth/me");

        setUser(response.data);
        await loadUserData();

      } catch (err) {
        setUser(null);
        setTransactions([]);
        setBudgets([]);

        if (err.response?.status !== 401) {
          console.error("Session check failed:", err);
          setError("Unable to connect to the backend.");
        }
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, []);

  const handleLogin = async (loggedInUser) => {
    try {
      setError("");
      setUser(loggedInUser);
      await loadUserData();

    } catch (err) {
      console.error("Failed to load user data:", err);

      setUser(null);
      setTransactions([]);
      setBudgets([]);

      await logoutUser().catch(() => {});

      alert("Unable to load your financial data. Please login again.");
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (err) {
      console.error("Logout error:", err);
    }

    setUser(null);
    setTransactions([]);
    setBudgets([]);

    navigate("/login", { replace: true });
  };

  if (loading) {
    return <p>Loading application...</p>;
  }

  if (error) {
    return <p>{error} Please check your backend configuration.</p>;
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          user ? (
            <Navigate to="/" replace />
          ) : (
            <Login onLogin={handleLogin} />
          )
        }
      />

      <Route
        path="/register"
        element={
          user ? (
            <Navigate to="/" replace />
          ) : (
            <Register />
          )
        }
      />

      <Route
        path="/*"
        element={
          user ? (
            <AppLayout
              user={user}
              onLogout={handleLogout}
              transactions={transactions}
              setTransactions={setTransactions}
              budgets={budgets}
              setBudgets={setBudgets}
            />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;