import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import { Route, Switch, Router as WouterRouter } from 'wouter';
import { ThemeProvider } from '@/components/theme-provider';

// Layout
import { Shell } from '@/components/layout/Shell';

// Pages
import Landing from '@/pages/Landing';
import Login from '@/pages/Login';
import MissionControl from '@/pages/MissionControl';
import Cases from '@/pages/Cases';
import Operations from '@/pages/Operations';
import Actions from '@/pages/Actions';
import KnowledgeGraph from '@/pages/KnowledgeGraph';
import Vendors from '@/pages/Vendors';
import Approvals from '@/pages/Approvals';
import Copilot from '@/pages/Copilot';
import Reports from '@/pages/Reports';
import Alerts from '@/pages/Alerts';
import Uploads from '@/pages/Uploads';

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Login} />
      <Route path="*">
        <Shell>
          <Switch>
            <Route path="/dashboard" component={MissionControl} />
            <Route path="/cases" component={Cases} />
            <Route path="/operations" component={Operations} />
            <Route path="/actions" component={Actions} />
            <Route path="/knowledge-graph" component={KnowledgeGraph} />
            <Route path="/vendors" component={Vendors} />
            <Route path="/approvals" component={Approvals} />
            <Route path="/copilot" component={Copilot} />
            <Route path="/reports" component={Reports} />
            <Route path="/alerts" component={Alerts} />
            <Route path="/uploads" component={Uploads} />
            <Route component={NotFound} />
          </Switch>
        </Shell>
      </Route>
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL === '/' ? undefined : import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
