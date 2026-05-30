import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";
import { Layout } from "@/components/layout";
import NotFound from "@/pages/not-found";

import Login from "@/pages/login";
import Dashboard from "@/pages/dashboard";
import Exhibitions from "@/pages/exhibitions";
import Booths from "@/pages/booths";
import Exhibitors from "@/pages/exhibitors";
import Visitors from "@/pages/visitors";
import Reservations from "@/pages/reservations";
import Finance from "@/pages/finance";
import Events from "@/pages/events";
import Venues from "@/pages/venues";
import Tickets from "@/pages/tickets";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ component: Component, ...rest }: any) {
  const { token } = useAuth();
  if (!token) return <Redirect to="/login" />;
  return (
    <Route {...rest}>
      <Layout>
        <Component />
      </Layout>
    </Route>
  );
}

function Router() {
  const { token } = useAuth();
  return (
    <Switch>
      <Route path="/login" component={Login} />
      <Route path="/" component={() => <Redirect to={token ? "/dashboard" : "/login"} />} />
      <ProtectedRoute path="/dashboard" component={Dashboard} />
      <ProtectedRoute path="/exhibitions" component={Exhibitions} />
      <ProtectedRoute path="/booths" component={Booths} />
      <ProtectedRoute path="/exhibitors" component={Exhibitors} />
      <ProtectedRoute path="/visitors" component={Visitors} />
      <ProtectedRoute path="/reservations" component={Reservations} />
      <ProtectedRoute path="/finance" component={Finance} />
      <ProtectedRoute path="/events" component={Events} />
      <ProtectedRoute path="/venues" component={Venues} />
      <ProtectedRoute path="/tickets" component={Tickets} />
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
