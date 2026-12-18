import { useState } from "react";

import {
  Bell,
  LogOut,
  User,
  Mail,
  Wallet,
  CheckCheck,
} from "lucide-react";

function Navbar({ user, onLogout, budgets = [], transactions = [] }) {
  const [showProfile, setShowProfile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const [readNotifications, setReadNotifications] = useState(
    () => JSON.parse(localStorage.getItem("read_notifications")) || []
  );

  const getSpent = (category) => {
    const now = new Date();

    return transactions
      .filter((t) => {
        const date = new Date(`${t.date}T00:00:00`);

        return (
          t.type?.toLowerCase() === "expense" &&
          t.category === category &&
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear()
        );
      })
      .reduce((sum, t) => sum + Number(t.amount), 0);
  };

  const currentMonth = new Date().toISOString().slice(0, 7);

  const notifications = budgets
    .filter((budget) => budget.month === currentMonth)
    .map((budget) => {
      const spent = getSpent(budget.category);
      const percentage = (spent / Number(budget.amount)) * 100;

      if (percentage >= 100) {
        return {
          id: `budget-${budget.id}`,
          title: "Budget exceeded!",
          message: `You exceeded your ${budget.category} budget.`,
          type: "danger",
        };
      }

      if (percentage >= 80) {
        return {
          id: `budget-${budget.id}`,
          title: "Budget alert",
          message: `You have used ${Math.round(percentage)}% of your ${budget.category} budget.`,
          type: "warning",
        };
      }

      return null;
    })
    .filter(Boolean);

  const unreadCount = notifications.filter(
    (n) => !readNotifications.includes(n.id)
  ).length;

  const markAllRead = () => {
    const ids = notifications.map((n) => n.id);
    const updated = [...new Set([...readNotifications, ...ids])];

    setReadNotifications(updated);
    localStorage.setItem("read_notifications", JSON.stringify(updated));
  };

  const closeDropdowns = () => {
    setShowProfile(false);
    setShowNotifications(false);
  };

  return (
    <header className="navbar">

      <div>
        <h2>Financial Overview</h2>
        <p>Track and manage your finances</p>
      </div>

      <div className="navbar-right">

        {/* Notifications */}
        <div className="dropdown-container">

          <button
            className="icon-button notification-button"
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfile(false);
            }}
            aria-label="Notifications"
          >
            <Bell size={20} />

            {unreadCount > 0 && (
              <span className="notification-count">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="dropdown-menu notification-menu">

              <div className="dropdown-heading">
                <h3>Notifications</h3>

                <button onClick={markAllRead}>
                  <CheckCheck size={15} />
                  Mark all read
                </button>
              </div>

              {notifications.length === 0 ? (
                <div className="dropdown-empty">
                  <Bell size={25} />
                  <p>No new notifications</p>
                  <span>Budget alerts will appear here.</span>
                </div>
              ) : (
                notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`notification-item ${notification.type} ${
                      readNotifications.includes(notification.id)
                        ? "read"
                        : ""
                    }`}
                  >
                    <strong>{notification.title}</strong>
                    <p>{notification.message}</p>
                  </div>
                ))
              )}

            </div>
          )}

        </div>

        {/* User Profile */}
        <div className="dropdown-container">

          <button
            className="profile profile-button"
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotifications(false);
            }}
          >
            <div className="avatar">
              {(user?.name || "U").charAt(0).toUpperCase()}
            </div>

            <span>{user?.name || "User"}</span>
          </button>

          {showProfile && (
            <div className="dropdown-menu profile-menu">

              <div className="profile-details">
                <div className="large-avatar">
                  {(user?.name || "U").charAt(0).toUpperCase()}
                </div>

                <h3>{user?.name || "User"}</h3>
                <p>{user?.email}</p>
              </div>

              <div className="profile-info">

                <div>
                  <User size={17} />
                  <span>{user?.name}</span>
                </div>

                <div>
                  <Mail size={17} />
                  <span>{user?.email}</span>
                </div>

                <div>
                  <Wallet size={17} />
                  <span>Expense Tracker Account</span>
                </div>

              </div>

            </div>
          )}

        </div>

        {/* Always Visible Logout Button */}
        <button
          onClick={() => {
            closeDropdowns();
            onLogout();
          }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 16px",
            borderRadius: "8px",
            border: "1px solid #ef4444",
            background: "#fff",
            color: "#ef4444",
            cursor: "pointer",
            fontWeight: "600",
          }}
        >
          <LogOut size={18} />
          Logout
        </button>

      </div>

    </header>
  );
}

export default Navbar;