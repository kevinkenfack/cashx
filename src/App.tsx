import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { useEffect } from "react";
import Landing from "./pages/Landing";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import AuthCallback from "./pages/auth/AuthCallback";
import DashboardLayout from "./pages/dashboard/DashboardLayout";
import Dashboard from "./pages/dashboard/Dashboard";
import Transaction from "./pages/dashboard/Transaction";
import Income from "./pages/dashboard/Income";
import Expenses from "./pages/dashboard/Expenses";
import Accounts from "./pages/dashboard/Accounts";
import Profile from "./pages/dashboard/Profile";
import Budget from "./pages/dashboard/Budget";
import ExpenseCategories from "./pages/dashboard/ExpenseCategories";
import IncomeCategories from "./pages/dashboard/IncomeCategories";
import IncomeVsExpense from "./pages/dashboard/IncomeVsExpense";
import IncomeCalendar from "./pages/dashboard/IncomeCalendar";
import ExpenseCalendar from "./pages/dashboard/ExpenseCalendar";
import IncomeReports from "./pages/dashboard/IncomeReports";
import ExpenseReports from "./pages/dashboard/ExpenseReports";
import Savings from "./pages/dashboard/Savings";
import SavingsGoals from "./pages/dashboard/SavingsGoals";
import Notifications from "./pages/dashboard/Notifications";
import NotFound from "./pages/NotFound";
import NotAuthorized from "./pages/NotAuthorized";
import AdminDashboard from "./pages/dashboard/AdminDashboard";
import AdminRoute from "./components/auth/AdminRoute";
import { ThemeProvider } from "./components/theme/ThemeProvider";

const queryClient = new QueryClient();

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);
  return null;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <TooltipProvider>
      <Toaster />
      <Sonner 
        position="top-right"
        expand={false}
        richColors
        toastOptions={{
          style: {
            borderRadius: '0.75rem',
          },
        }}
      />
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Landing page */}
          <Route path="/" element={<Landing />} />
          
          {/* Auth routes */}
          <Route path="/auth/login" element={<Login />} />
          <Route path="/auth/register" element={<Register />} />
          <Route path="/auth/forgot-password" element={<ForgotPassword />} />
          <Route path="/auth/reset-password" element={<ResetPassword />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          
          {/* Dashboard routes */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
            <Route path="transaction" element={<Transaction />} />
            <Route path="income" element={<Income />} />
            <Route path="expenses" element={<Expenses />} />
            <Route path="accounts" element={<Accounts />} />
            <Route path="budget" element={<Budget />} />
            <Route path="categories/expense" element={<ExpenseCategories />} />
            <Route path="categories/income" element={<IncomeCategories />} />
            <Route path="reports/income-vs-expense" element={<IncomeVsExpense />} />
            <Route path="reports/income-calendar" element={<IncomeCalendar />} />
            <Route path="reports/expense-calendar" element={<ExpenseCalendar />} />
            <Route path="reports/income-reports" element={<IncomeReports />} />
            <Route path="reports/expense-reports" element={<ExpenseReports />} />
            <Route path="savings" element={<Savings />} />
            <Route path="savings-goals" element={<SavingsGoals />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="profile" element={<Profile />} />
          </Route>
          
          {/* 404 catch-all */}
          <Route path="/not-authorized" element={<NotAuthorized />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
