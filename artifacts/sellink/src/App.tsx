import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";

import LoginPage from "@/pages/login";
import NotFound from "@/pages/not-found";

import AdminDashboard from "@/pages/admin/index";
import AdminUsersPage from "@/pages/admin/users";
import AdminProductsPage from "@/pages/admin/products";
import AdminDealsPage from "@/pages/admin/deals";
import AdminSettlementsPage from "@/pages/admin/settlements";

import LinkerDashboard from "@/pages/linker/index";
import LinkerProductsPage from "@/pages/linker/products";
import LinkerCreatorsPage from "@/pages/linker/creators";
import LinkerDealsPage from "@/pages/linker/deals";
import LinkerSettlementsPage from "@/pages/linker/settlements";

import CreatorDashboard from "@/pages/creator/index";
import CreatorOffersPage from "@/pages/creator/offers";
import CreatorCampaignsPage from "@/pages/creator/campaigns";
import CreatorEarningsPage from "@/pages/creator/earnings";

import BrandDashboard from "@/pages/brand/index";
import BrandProductsPage from "@/pages/brand/products";
import BrandProductNewPage from "@/pages/brand/products-new";
import BrandDealsPage from "@/pages/brand/deals";
import BrandSettlementsPage from "@/pages/brand/settlements";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

function RootRedirect() {
  const { isAuthenticated, currentUser } = useAuth();
  if (!isAuthenticated) return <Redirect to="/login" />;
  const dashboards: Record<string, string> = {
    admin: "/admin", linker: "/linker", creator: "/creator", brand: "/brand",
  };
  return <Redirect to={dashboards[currentUser!.role] ?? "/login"} />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={RootRedirect} />
      <Route path="/login" component={LoginPage} />

      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/users" component={AdminUsersPage} />
      <Route path="/admin/products" component={AdminProductsPage} />
      <Route path="/admin/deals" component={AdminDealsPage} />
      <Route path="/admin/settlements" component={AdminSettlementsPage} />

      <Route path="/linker" component={LinkerDashboard} />
      <Route path="/linker/products" component={LinkerProductsPage} />
      <Route path="/linker/creators" component={LinkerCreatorsPage} />
      <Route path="/linker/deals" component={LinkerDealsPage} />
      <Route path="/linker/settlements" component={LinkerSettlementsPage} />

      <Route path="/creator" component={CreatorDashboard} />
      <Route path="/creator/offers" component={CreatorOffersPage} />
      <Route path="/creator/campaigns" component={CreatorCampaignsPage} />
      <Route path="/creator/earnings" component={CreatorEarningsPage} />

      <Route path="/brand" component={BrandDashboard} />
      <Route path="/brand/products" component={BrandProductsPage} />
      <Route path="/brand/products/new" component={BrandProductNewPage} />
      <Route path="/brand/deals" component={BrandDealsPage} />
      <Route path="/brand/settlements" component={BrandSettlementsPage} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
