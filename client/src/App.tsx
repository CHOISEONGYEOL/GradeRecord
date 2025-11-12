import { Switch, Route, Link, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import GradeHistoryPage from "@/pages/GradeHistoryPage";
import GradeInputPage from "@/pages/GradeInputPage";
import AdminPage from "@/pages/AdminPage";
import NotFound from "@/pages/not-found";
import { LayoutDashboard, Settings, PenTool } from "lucide-react";

function Navigation() {
  const [location] = useLocation();
  
  return (
    <nav className="border-b bg-card">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center gap-2">
          <Link href="/input">
            <Button
              variant={location === "/input" ? "default" : "ghost"}
              className="gap-2"
              data-testid="link-input"
            >
              <PenTool className="w-4 h-4" />
              <span>성적입력</span>
            </Button>
          </Link>
          <Link href="/">
            <Button
              variant={location === "/" ? "default" : "ghost"}
              className="gap-2"
              data-testid="link-history"
            >
              <LayoutDashboard className="w-4 h-4" />
              <span>성적 기록</span>
            </Button>
          </Link>
          <Link href="/admin">
            <Button
              variant={location === "/admin" ? "default" : "ghost"}
              className="gap-2"
              data-testid="link-admin"
            >
              <Settings className="w-4 h-4" />
              <span>관리</span>
            </Button>
          </Link>
        </div>
      </div>
    </nav>
  );
}

function Router() {
  return (
    <>
      <Navigation />
      <Switch>
        <Route path="/input" component={GradeInputPage} />
        <Route path="/" component={GradeHistoryPage} />
        <Route path="/admin" component={AdminPage} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
