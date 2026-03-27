import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import HorizontalHome from "./pages/HorizontalHome";
import Admin from "./pages/Admin";
import AdminLogin from "./pages/AdminLogin";
import GaleriaCategoria from "./pages/GaleriaCategoria";
import RestaurantesList from "./pages/RestaurantesList";
import ComercioDetalle from "./pages/ComercioDetalle";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

function Layout() {
  return (
    <Routes>
      <Route path="/" element={<HorizontalHome />} />
      <Route path="/galeria/:id" element={<GaleriaCategoria />} />
      <Route path="/comercios/restaurantes" element={<RestaurantesList />} />
      <Route path="/comercio/:id" element={<ComercioDetalle />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
