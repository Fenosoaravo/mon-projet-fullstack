import './App.css';
import React from 'react';
import { BrowserRouter as Router, Routes, Route, } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import FluentiaHome from "./pages/languages/FluentiaHome";
import AdminDashboard from "./pages/languages/AdminDashboard";
import AdminPortal from "./pages/languages/AdminPortal";
import { ThemeProvider } from "./components/ThemeContext";
import GlobalErrorPage, { GlobalNetworkGuard, } from "./components/GlobalErrorPage";

function App() {
  return (
    <Router>
      <ThemeProvider>
        <GlobalNetworkGuard>
          <Routes>
            <Route path="/flux" element={<Home />} />
            <Route path="/flux/u/:token" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/fluentia" element={<FluentiaHome />} />
            <Route path="/fluentia/adminPortal" element={<AdminPortal />} />
            <Route path="/fluentia/admin/a/:token" element={<AdminDashboard />} />
            <Route path="/fluentia/admin"  element={<AdminDashboard />} />
            <Route path="*" element={<GlobalErrorPage type="404" />} /> {/* Global 404 - Unknown URLs */}
          </Routes>
        </GlobalNetworkGuard>
      </ThemeProvider>
    </Router>
  );
}

export default App;
