import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";
import { Layout } from "@/components/layout";
import NotFound from "@/pages/not-found";

import Login from "./pages/login";
import Dashboard from "./pages/dashboard";
import Exhibitions from "./pages/exhibitions";
import Exhibitors from "./pages/exhibitors";
import Venues from "./pages/venues";
import Booths from "./pages/booths";
import Reservations from "./pages/reservations";
import Visitors from "./pages/visitors";
import Tickets from "./pages/tickets";
import Services from "./pages/services";
import Pricing from "./pages/pricing";
import Invoices from "./pages/invoices";
import Reports from "./pages/reports";
import Notifications from "./pages/notifications";
import UsersPage from "./pages/users";
import Currencies from "./pages/currencies";
import Profile from "./pages/profile";
import Settings from "./pages/settings";
import HallDesigner from "./pages/hall-designer";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { token } = useAuth();
  const [, setLocation] = useLocation();

  if (!token) {
    setLocation("/login");
    return null;
  }

  return (
    <Layout>
      <Component />
    </Layout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/">
        <ProtectedRoute component={Dashboard} />
      </Route>
      <Route path="/exhibitions">
        <ProtectedRoute component={Exhibitions} />
      </Route>
      <Route path="/exhibitors">
        <ProtectedRoute component={Exhibitors} />
      </Route>
      <Route path="/venues">
        <ProtectedRoute component={Venues} />
      </Route>
      <Route path="/booths">
        <ProtectedRoute component={Booths} />
      </Route>
      <Route path="/reservations">
        <ProtectedRoute component={Reservations} />
      </Route>
      <Route path="/visitors">
        <ProtectedRoute component={Visitors} />
      </Route>
      <Route path="/tickets">
        <ProtectedRoute component={Tickets} />
      </Route>
      <Route path="/services">
        <ProtectedRoute component={Services} />
      </Route>
      <Route path="/pricing">
        <ProtectedRoute component={Pricing} />
      </Route>
      <Route path="/financial/invoices">
        <ProtectedRoute component={Invoices} />
      </Route>
      <Route path="/financial/reports">
        <ProtectedRoute component={Reports} />
      </Route>
      <Route path="/financial">
        <ProtectedRoute component={Invoices} />
      </Route>
      <Route path="/notifications">
        <ProtectedRoute component={Notifications} />
      </Route>
      <Route path="/users">
        <ProtectedRoute component={UsersPage} />
      </Route>
      <Route path="/currencies">
        <ProtectedRoute component={Currencies} />
      </Route>
      <Route path="/profile">
        <ProtectedRoute component={Profile} />
      </Route>
      <Route path="/settings">
        <ProtectedRoute component={Settings} />
      </Route>
      <Route path="/hall-designer">
        <ProtectedRoute component={HallDesigner} />
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
        </AuthProvider>
        <Toaster position="top-right" richColors />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
