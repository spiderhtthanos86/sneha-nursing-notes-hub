import React from "react";
import Topbar from "../layout/topbar";
import Navbar from "./navbar";

function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
      <Topbar />
      <Navbar />
    </header>
  );
}

export default Header;
