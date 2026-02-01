import React, { useState } from "react";
import { Outlet } from "react-router-dom"; // Necessary for rendering child pages
import TopNavbar from "../components/navbar/TopNavbar";
import LeftSidebar from "../components/sidebar/LeftSidebar";
import "./MainLayout.css";
import Footer from "../components/footer/Footer";

function MainLayout() {
  const [showSidebar, setShowSidebar] = useState(false);

  const toggleSidebar = () => setShowSidebar(!showSidebar);

  return (
    <div className="main-layout-container">
      <LeftSidebar
        show={showSidebar}
        handleClose={() => setShowSidebar(false)}
      />
      <div className="content-wrapper">
        <TopNavbar onToggleSidebar={toggleSidebar} />
        <main className="p-4 flex-grow-1">
          <Outlet />
        </main>
      <Footer/>
      </div>
    </div>
  );
}

export default MainLayout;
