import React from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import AppShell from "./components/AppShell";
const CinematicPostProcessing = React.lazy(() => import("./components/CinematicPostProcessing"));
import AuthGate from "./components/AuthGate";
import { CaseProvider } from "./lib/CaseContext";
import Welcome from "./pages/Welcome"; import DemoSetup from "./pages/DemoSetup"; import Connect from "./pages/Connect"; import EvidenceDrop from "./pages/EvidenceDrop"; import Reconstruction from "./pages/Reconstruction"; import TheIncident from "./pages/TheIncident"; import FinancialGraph from "./pages/FinancialGraph"; import HumanWitness from "./pages/HumanWitness"; import Exposure from "./pages/Exposure"; import RecoveryCommand from "./pages/RecoveryCommand"; import RecoveryPacket from "./pages/RecoveryPacket"; import Audit from "./pages/Audit"; import ChaosLab from "./pages/ChaosLab";
import SaaS from "./pages/SaaS"; import SaaSIncidents from "./pages/SaaSIncidents"; import SaaSIncident from "./pages/SaaSIncident"; import SaaSDataSources from "./pages/SaaSDataSources"; import SAASTeam from "./pages/SAASTeam";

function RouteTree() {
  const location = useLocation();
  const protectedWorkspace = location.pathname.startsWith("/app");

  return (
    <AppShell>
      {protectedWorkspace ? (
        <AuthGate>
          <Routes>
            <Route path="/app" element={<SaaS/>}/>
            <Route path="/app/incidents" element={<SaaSInc¶»§q«^