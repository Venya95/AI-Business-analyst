import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { DashboardLayout } from "@/components/DashboardLayout";
import AIChatbot from "@/components/AIChatbot";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ProductAnalysis from "./pages/ProductAnalysis";
import Forecast from "./pages/Forecast";
import AIInsights from "./pages/AIInsights";
import Simulation from "./pages/Simulation";
import ReviewAnalysis from "./pages/ReviewAnalysis";
import AdminDashboard from "./pages/AdminDashboard";
import CompanyManagement from "./pages/CompanyManagement";
import ProductManagement from "./pages/ProductManagement";
import AdminCompanyEdit from "./pages/AdminCompanyEdit";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><p>Loading...</p></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

function DashboardRoutes() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <Routes>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="analysis" element={<ProductAnalysis />} />
          <Route path="forecast" element={<Forecast />} />
          <Route path="insights" element={<AIInsights />} />
          <Route path="simulation" element={<Simulation />} />
          <Route path="reviews" element={<ReviewAnalysis />} />
          <Route path="company" element={<CompanyManagement />} />
          <Route path="products" element={<ProductManagement />} />
          <Route path="admin" element={
            <ProtectedRoute adminOnly>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="admin-edit" element={
            <ProtectedRoute adminOnly>
              <AdminCompanyEdit />
            </ProtectedRoute>
          } />
        </Routes>
        <AIChatbot />
      </DashboardLayout>
    </ProtectedRoute>
  );
}

const AppContent = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/*" element={<DashboardRoutes />} />
    </Routes>
  </BrowserRouter>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
