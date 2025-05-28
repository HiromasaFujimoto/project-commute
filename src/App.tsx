import React from 'react';
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import theme from "./theme";

import './App.css';
import CommuteCost from "./pages/CommuteCost";
import Index from "./pages/Index";

const App: React.FC = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/commute-cost" element={<CommuteCost />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
};

export default App;
