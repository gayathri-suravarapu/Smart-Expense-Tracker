import axios from "axios";

export const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL || "http://localhost:8080"}/api`,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// AUTHENTICATION API

export const registerUser = async (user) => {
  const response = await api.post("/auth/register", user);
  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  return response.data;
};

export const logoutUser = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};

// TRANSACTION API

export const getTransactions = async () => {
  const response = await api.get("/transactions");
  return response.data;
};

export const addTransaction = async (transaction) => {
  const response = await api.post("/transactions", transaction);
  return response.data;
};

export const updateTransaction = async (id, transaction) => {
  const response = await api.put(`/transactions/${id}`, transaction);
  return response.data;
};

export const deleteTransaction = async (id) => {
  await api.delete(`/transactions/${id}`);
};

// BUDGET API

export const getBudgets = async () => {
  const response = await api.get("/budgets");
  return response.data;
};

export const addBudget = async (budget) => {
  const response = await api.post("/budgets", budget);
  return response.data;
};

export const updateBudget = async (id, budget) => {
  const response = await api.put(`/budgets/${id}`, budget);
  return response.data;
};

export const deleteBudget = async (id) => {
  await api.delete(`/budgets/${id}`);
};