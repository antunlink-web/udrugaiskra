import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";

import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import ONama from "./pages/ONama.tsx";
import StoRadimo from "./pages/StoRadimo.tsx";
import Novosti from "./pages/Novosti.tsx";
import Volontiraj from "./pages/Volontiraj.tsx";
import Radionice from "./pages/Radionice.tsx";
import RadionicaDetail from "./pages/RadionicaDetail.tsx";
import JosipoveStanice from "./pages/JosipoveStanice.tsx";
import BlogArticle from "./pages/BlogArticle.tsx";
import ScrollToTop from "./components/ScrollToTop";

import { CmsAuthProvider } from "./cms/AuthContext";
import CmsProtectedRoute from "./cms/CmsProtectedRoute";
import CmsLogin from "./cms/CmsLogin";
import CmsLayout from "./cms/CmsLayout";
import CmsDashboard from "./cms/CmsDashboard";
import CmsModulePage from "./cms/CmsModulePage";
import CmsArticlesPage from "./cms/articles/CmsArticlesPage";
import CmsWorkshopsPage from "./cms/workshops/CmsWorkshopsPage";
import CmsMediaPage from "./cms/media/CmsMediaPage";
import CmsUsersPage from "./cms/users/CmsUsersPage";
import CmsProfilePage from "./cms/CmsProfilePage";
import Kalendar from "./pages/Kalendar.tsx";
import CmsCalendarPage from "./cms/calendar/CmsCalendarPage";
import Projekti from "./pages/Projekti";
import ProjektDetail from "./pages/ProjektDetail";
import Suradnici from "./pages/Suradnici";
import CmsProjectsPage from "./cms/projects/CmsProjectsPage";
import { RouteSeo } from "./components/Seo";

const ExternalRedirect = ({ to }: { to: string }) => {
  useEffect(() => {
    window.location.href = to;
  }, [to]);

  return null;
};

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />

      <BrowserRouter>
        <ScrollToTop />
        <RouteSeo />

        <CmsAuthProvider>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/o-nama" element={<ONama />} />
            <Route path="/sto-radimo" element={<StoRadimo />} />
            <Route path="/radionice" element={<Radionice />} />
            <Route path="/projekti" element={<Projekti />} />
            <Route path="/projekti/:slug" element={<ProjektDetail />} />
            <Route path="/suradnici" element={<Suradnici />} />
            <Route
              path="/radionice/:slug"
              element={<RadionicaDetail />}
            />
            <Route path="/novosti" element={<Novosti />} />
            <Route path="/kalendar" element={<Kalendar />} />
            <Route
              path="/novosti/:slug"
              element={<BlogArticle />}
            />
            <Route path="/volontiraj" element={<Volontiraj />} />
            <Route
              path="/doniraj"
              element={
                <ExternalRedirect to="https://iskrasvjetlosti.com/doniraj" />
              }
            />
            <Route
              path="/josipove-stanice"
              element={<JosipoveStanice />}
            />

            <Route
              path="/iskra/prijava"
              element={<CmsLogin />}
            />

            <Route element={<CmsProtectedRoute />}>
              <Route path="/iskra" element={<CmsLayout />}>
                <Route index element={<CmsDashboard />} />
                <Route
                  path="novosti"
                  element={<CmsArticlesPage />}
                />
                <Route
                  path="radionice"
                  element={<CmsWorkshopsPage />}
                />
                <Route path="projekti" element={<CmsProjectsPage />} />
                <Route path="kalendar" element={<CmsCalendarPage />} />
                <Route
                  path="stranice"
                  element={<CmsModulePage module="stranice" />}
                />
                <Route
                  path="mediji"
                  element={<CmsMediaPage />}
                />
                <Route path="korisnici" element={<CmsUsersPage />} />
                <Route path="profil" element={<CmsProfilePage />} />
              </Route>
            </Route>

            <Route
              path="/blog"
              element={<Navigate to="/novosti" replace />}
            />
            <Route
              path="/blog/:slug"
              element={<Navigate to="/novosti" replace />}
            />
            <Route
              path="/voditelji-radionica"
              element={<Navigate to="/o-nama" replace />}
            />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </CmsAuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
