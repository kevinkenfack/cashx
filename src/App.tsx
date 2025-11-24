import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Suspense, lazy, useEffect } from "react";

// ⬇️ ⬇️ IMPORTS DYNAMIQUES (lazy loading)
const Landing = lazy(() => import("./pages/Landing"));
const Login = lazy(() => import("./pages/auth/Login"));
const Register = lazy(() => import("./pages/auth/Register"));
const ForgotPassword = lazy(() => import("./pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/auth/ResetPassword"));
const AuthCallback = lazy(() => import("./pages/auth/AuthCallback"));

const DashboardLayout = lazy(() => import("./pages/dashboard/DashboardLayout"));
const Dashboard = lazy(() => import("./pages/dashboard/Dashboard"));
const Transaction = lazy(() => import("./pages/dashboard/Transaction"));
const Income = lazy(() => import("./pages/dashboard/Income"));
const Expenses = lazy(() => import("./pages/dashboard/Expenses"));
const Accounts = lazy(() => import("./pages/dashboard/Accounts"));
const Profile = lazy(() => import("./pages/dashboard/Profile"));
const Budget = lazy(() => import("./pages/dashboard/Budget"));
const ExpenseCategories = lazy(() => import("./pages/dashboard/ExpenseCategories"));
const IncomeCategories = lazy(() => import("./pages/dashboard/IncomeCategories"));
const IncomeVsExpense = lazy(() => import("./pages/dashboard/IncomeVsExpense"));
const IncomeCalendar = lazy(() => import("./pages/dashboard/IncomeCalendar"));
const ExpenseCalendar = lazy(() => import("./pages/dashboard/ExpenseCalendar"));
const IncomeReports = lazy(() => import("./pages/dashboard/IncomeReports"));
const ExpenseReports = lazy(() => import("./pages/dashboard/ExpenseReports"));
const Savings = lazy(() => import("./pages/dashboard/Savings"));
const SavingsGoals = lazy(() => import("./pages/dashboard/SavingsGoals"));
const Notifications = lazy(() => import("./pages/dashboard/Notifications"));
const AdminDashboard = lazy(() => import("./pages/dashboard/AdminDashboard"));

const NotFound = lazy(() => import("./pages/NotFound"));
const NotAuthorized = lazy(() => import("./pages/NotAuthorized"));

const AdminRoute = lazy(() => import("./components/auth/AdminRoute"));
import { ThemeProvider } from "./components/theme/ThemeProvider";
// ⬆️ ⬆️ FIN des imports dynamiques

const queryClient = new QueryClient();

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
      <TooltipProvider>
        <Toaster />
        <Sonner 
          position="top-right"
          expand={false}
          richColors
          toastOptions={{ style: { borderRadius: '0.75rem' } }}
        />

        <BrowserRouter>

          {/* Suspense est obligatoire avec lazy() */}
          <Suspense fallback={<div className="p-4">Chargement...</div>}>

            <ScrollToTop />

            <Routes>

              {/* Landing */}
              <Route path="/" element={<Landing />} />

              {/* Auth */}
              <Route path="/auth/login" element={<Login />} />
              <Route path="/auth/register" element={<Register />} />
              <Route path="/auth/forgot-password" element={<ForgotPassword />} />
              <Route path="/auth/reset-password" element={<ResetPassword />} />
              <Route path="/auth/callback" element={<AuthCallback />} />

              {/* Dashboard */}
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

              {/* Errors */}
              <Route path="/not-authorized" element={<NotAuthorized />} />
              <Route path="*" element={<NotFound />} />

            </Routes>

          </Suspense>

        </BrowserRouter>
      </TooltipProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
