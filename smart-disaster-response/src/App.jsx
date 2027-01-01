import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Analytics from "./pages/Analytics";
import Report from "./pages/Report";
import LiveMap from "./pages/LiveMap";
import DisasterMap from "./pages/DisasterMap";
import Verification from "./pages/Verification";
import MultilingualReporting from "./pages/Multilingual Reporting";
import Login from "./pages/Login";
import Profile from "./pages/Profile";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Home />} />

        <Route path="/dashboard" element={<Dashboard />} />

        {/* HOMEPAGE MAP — DO NOT CHANGE */}
        <Route path="/live-map" element={<LiveMap />} />

        {/* DASHBOARD ADMIN/RESPONDER MAP */}
        <Route path="/dashboard/live-map" element={<DisasterMap />} />

        <Route path="/analytics" element={<Analytics />} />

        <Route path="/report" element={<Report />} />

        <Route path="/verification" element={<Verification />} />

        <Route
          path="/multilingual-reporting"
          element={<MultilingualReporting />}
        />

        <Route path="/login" element={<Login />} />

        <Route path="/profile" element={<Profile />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;