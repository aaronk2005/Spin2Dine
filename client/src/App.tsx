import { AuthProvider } from "@/contexts/auth-context";
import { AuthDialog } from "@/components/auth-dialog";
import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import Home from "@/pages/home";
import NotFound from "@/pages/not-found";

export default function App() {
  return <QueryClientProvider client={queryClient}><AuthProvider><TooltipProvider>
    <Switch><Route path="/" component={Home}/><Route path="/auth/callback" component={Home}/><Route path="/auth/reset" component={Home}/><Route component={NotFound}/></Switch>
    <Toaster /><AuthDialog/>
  </TooltipProvider></AuthProvider></QueryClientProvider>;
}
