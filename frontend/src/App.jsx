import React from "react";
import './index.css';
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import RightSidebar from "./components/RightSidebar";
import DisasterMap from "./components/DisasterMap";

import "./App.css";

function App() {
  return (
    <>
      <Navbar />

      <Sidebar />

      <RightSidebar />

      

      <DisasterMap />
    </>
  );
}

export default App; 