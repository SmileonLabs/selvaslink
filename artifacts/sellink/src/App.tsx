import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";

import LandingPage from "@/pages/landing";
import LoginPage from "@/pages/login";
import NotFound from "@/pages/not-found";

import AdminDashboard from "@/pages/admin/index";
import AdminUsersPage from "@/pages/admin/users";
import AdminProductsPage from "@/pages/admin/products";
import AdminDealsPage from "@/pages/admin/deals";
import AdminOrdersPage from "@/pages/admin/orders";
import AdminSettlementsPage from "@/pages/admin/settlements";

import LinkerDashboard from "@/pages/linker/index";
import LinkerProductsPage from "@/pages/linker/products";
import LinkerMyProductsPage from "@/pages/linker/my-products";
import LinkerProductNewPage from "@/pages/linker/products-new";
import LinkerCreatorsPage from "@/pages/linker/creators";
import LinkerDealsPage from "@/pages/linker/deals";
import LinkerSettlementsPage from "@/pages/linker/settlements";

import CreatorDashboard from "@/pages/creator/index";
import CreatorOffersPage from "@/pages/creator/offers";
import CreatorMyProductsPage from "@/pages/creator/my-products";
import CreatorProductNewPage from "@/pages/creator/products-new";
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

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/login" component={LoginPage} />

      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/users" component={AdminUsersPage} />
      <Route path="/admin/products" component={AdminProductsPage} />
      <Route path="/admin/deals" component={AdminDealsPage} />
      <Route path="/admin/orders" component={AdminOrdersPage} />
      <Route path="/admin/settlements" component={AdminSettlementsPage} />

      <Route path="/linker" component={LinkerDashboard} />
      <Route path="/linker/products" component={LinkerProductsPage} />
      <Route path="/linker/my-products" component={LinkerMyProductsPage} />
      <Route path="/linker/products/new" component={LinkerProductNewPage} />
      <Route path="/linker/creators" component={LinkerCreatorsPage} />
      <Route path="/linker/deals" component={LinkerDealsPage} />
      <Route path="/linker/settlements" component={LinkerSettlementsPage} />

      <Route path="/creator" component={CreatorDashboard} />
      <Route path="/creator/offers" component={CreatorOffersPage} />
      <Route path="/creator/my-products" component={CreatorMyProductsPage} />
      <Route path="/creator/products/new" component={CreatorProductNewPage} />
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
