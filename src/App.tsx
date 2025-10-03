import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import ForgotPassword from "./pages/auth/ForgotPassword";
import ResetPassword from "./pages/auth/ResetPassword";
import DashboardLayout from "./pages/dashboard/DashboardLayout";
import Dashboard from "./pages/dashboard/Dashboard";
import Transaction from "./pages/dashboard/Transaction";
import Income from "./pages/dashboard/Income";
import Expenses from "./pages/dashboard/Expenses";
import Accounts from "./pages/dashboard/Accounts";
import Profile from "./pages/dashboard/Profile";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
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
        <Routes>
          {/* Redirect root to dashboard */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          
          {/* Auth routes */}
          <Route path="/auth/login" element={<Login />} />
          <Route path="/auth/register" element={<Register />} />
          <Route path="/auth/forgot-password" element={<ForgotPassword />} />
          <Route path="/auth/reset-password" element={<ResetPassword />} />
          
          {/* Dashboard routes */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="transaction" element={<Transaction />} />
            <Route path="income" element={<Income />} />
            <Route path="expenses" element={<Expenses />} />
            <Route path="accounts" element={<Accounts />} />
            <Route path="budget" element={<div>Budget Page</div>} />
            <Route path="categories/expense" element={<div>Expense Categories Page</div>} />
            <Route path="categories/income" element={<div>Income Categories Page</div>} />
            <Route path="categories/budget" element={<div>Budget Categories Page</div>} />
            <Route path="reports/income-vs-expense" element={<div>Income vs Expense Page</div>} />
            <Route path="reports/income-calendar" element={<div>Income Calendar Page</div>} />
            <Route path="reports/expense-calendar" element={<div>Expense Calendar Page</div>} />
            <Route path="reports/income-reports" element={<div>Income Reports Page</div>} />
            <Route path="reports/expense-reports" element={<div>Expense Reports Page</div>} />
            <Route path="profile" element={<Profile />} />
          </Route>
          
          {/* 404 catch-all */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
