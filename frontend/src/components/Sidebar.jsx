import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Receipt,
  ChartNoAxesCombined,
  Wallet,
  WalletCards,
} from "lucide-react";

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">
          <WalletCards size={24} />
        </div>
        <span>SpendWise</span>
      </div>

      <p className="menu-label">MENU</p>

      <nav className="sidebar-nav">
        <NavLink to="/" end className={({ isActive }) =>
          isActive ? "nav-link active" : "nav-link"
        }>
          <LayoutDashboard size={20} />
          Dashboard
        </NavLink>

        <NavLink to="/transactions" className={({ isActive }) =>
          isActive ? "nav-link active" : "nav-link"
        }>
          <Receipt size={20} />
          Transactions
        </NavLink>

        <NavLink to="/analytics" className={({ isActive }) =>
          isActive ? "nav-link active" : "nav-link"
        }>
          <ChartNoAxesCombined size={20} />
          Analytics
        </NavLink>

        <NavLink to="/budgets" className={({ isActive }) =>
          isActive ? "nav-link active" : "nav-link"
        }>
          <Wallet size={20} />
          Budgets
        </NavLink>
      </nav>

      <div className="sidebar-bottom">
        <p>Smart Expense Tracker</p>
        <span>Manage your money wisely.</span>
      </div>
    </aside>
  );
}

export default Sidebar;