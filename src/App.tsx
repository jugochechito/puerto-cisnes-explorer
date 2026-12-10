import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import { BrowserRouter, Navigate, Route, Routes, useParams } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Inicio from "./pages/Inicio";
import Buscar from "./pages/Buscar";
import ParaNegocios from "./pages/ParaNegocios";
import Galeria from "./pages/Galeria";
import Admin from "./pages/Admin";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import CompletarPerfil from "./pages/CompletarPerfil";
import MiNegocio from "./pages/MiNegocio";
import Dashboard from "./pages/Dashboard";
import MiTransporte from "./pages/MiTransporte";
import MiServicioTuristico from "./pages/MiServicioTuristico";

import GaleriaCategoria from "./pages/GaleriaCategoria";
import ComercioDetalle from "./pages/ComercioDetalle";
import ExperienciaDetalle from "./pages/ExperienciaDetalle";
import ServicioTuristicoDetalle from "./pages/ServicioTuristicoDetalle";
import TransporteDetalle from "./pages/TransporteDetalle";
import Membresia from "./pages/Membresia";
import MembresiaResultado from "./pages/MembresiaResultado";
import NotFound from "./pages/NotFound";
import Unsubscribe from "./pages/Unsubscribe";
import { Privacidad, Terminos } from "./pages/Legal";

/** Enlaces antiguos (/comercios/restaurantes) llevan al buscador nuevo con esa categoría. */
function RedirigirCategoria() {
  const { categoria } = useParams();
  return <Navigate to={categoria ? `/buscar?cat=${encodeURIComponent(categoria)}` : "/buscar"} replace />;
}

const queryClient = new QueryClient();

function Layout() {
  return (
    <Routes>
      <Route path="/" element={<Inicio />} />
      <Route path="/buscar" element={<Buscar />} />
      <Route path="/para-negocios" element={<ParaNegocios />} />
      <Route path="/galeria" element={<Galeria />} />
      <Route path="/galeria/:id" element={<GaleriaCategoria />} />
      <Route path="/comercios/:categoria" element={<RedirigirCategoria />} />
      <Route path="/comercio/:id" element={<ComercioDetalle />} />
      <Route path="/experiencia/:id" element={<ExperienciaDetalle />} />
      <Route path="/servicio-turistico/:id" element={<ServicioTuristicoDetalle />} />
      <Route path="/transporte/:id" element={<TransporteDetalle />} />
      <Route path="/membresia" element={<Membresia />} />
      <Route path="/membresia-resultado" element={<MembresiaResultado />} />
      <Route path="/login" element={<Login />} />
      <Route path="/registro" element={<Registro />} />
      <Route path="/completar-perfil" element={<CompletarPerfil />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/mi-negocio" element={<MiNegocio />} />
      <Route path="/mi-transporte" element={<MiTransporte />} />
      <Route path="/mi-servicio-turistico" element={<MiServicioTuristico />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/unsubscribe" element={<Unsubscribe />} />
      <Route path="/privacidad" element={<Privacidad />} />
      <Route path="/terminos" element={<Terminos />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <HelmetProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Layout />
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </HelmetProvider>
);

export default App;
