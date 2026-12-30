import React from "react";
import Topbar from "../layout/topbar";
import Navbar from "./navbar";

function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-white/95 backdrop-blur-md">
      <Topbar />
      <Navbar />
    </header>
  );
}

export default Header;
