import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { BookOpen, Download, Menu, PlayCircle, X } from "lucide-react";
import { SOCIAL_LINKS } from "../utils/socialLinks";
import SocialIcon from "./SocialIcon";

const SECTION_LINKS = [
  { label: "Home", hash: "#home" },
  { label: "Services", hash: "#services" },
  { label: "Notes", hash: "#notes" },
  { label: "Courses", hash: "#courses" },
  { label: "Gallery", hash: "#gallery" },
  { label: "YouTube", hash: "#youtube" },
  { label: "About", hash: "#about" },
  { label: "Contact", hash: "#contact" },
];

export default function Layout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  function handleSectionNav(e, hash) {
    e.preventDefault();
    setMenuOpen(false);
    const targetId = hash.replace("#", "");
    if (location.pathname !== "/") {
      navigate("/" + hash);
      setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 120);
      return;
    }
    const el = document.getElementById(targetId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-medtext">
      {/* Top Bar with Contact & Official Social Media Links */}
      <div className="bg-navy-top text-[#e8f4ff] text-[12px] py-2 border-b border-[#ffffff1a]">
        <div className="wrap flex flex-wrap justify-between items-center gap-2.5">
          <span className="hidden md:inline-flex items-center gap-1.5 text-[11.5px] text-[#dceeff]">
            <span>✉ Support: snehamedicalstudyhub@gmail.com</span>
            <span className="text-[#ffffff4d]">•</span>
            <span>Instant PDF Delivery</span>
          </span>

          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 mx-auto md:mx-0">
            <span className="text-[11px] font-bold text-medgold mr-0.5 hidden sm:inline">
              Follow Us:
            </span>
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                title={item.label}
                aria-label={item.label}
                className="inline-flex items-center gap-1.5 bg-[#ffffff14] hover:bg-[#ffffff26] border border-[#ffffff24] rounded-full px-2 py-1 text-[11px] font-semibold text-white transition-colors"
              >
                <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0">
                  <SocialIcon id={item.id} className="w-3.5 h-3.5" />
                </span>
                <span className="hidden lg:inline">{item.shortLabel}</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-[#ffffffed] backdrop-blur-md shadow-[0_3px_16px_#173d5b12]">
        <div className="wrap h-[76px] md:h-[82px] flex items-center justify-between gap-4 relative">
          <Link
            to="/"
            className="flex items-center gap-2.5 sm:gap-3 min-w-0"
            onClick={() => setMenuOpen(false)}
          >
            <img
              src="/assets/sneha-youtube-logo.jpg"
              alt="Sneha e-Medical Classes logo"
              className="w-11 h-11 sm:w-12 sm:h-12 md:w-[58px] md:h-[58px] object-cover rounded-full border-2 border-[#f5d46b] block shrink-0"
            />
            <div className="min-w-0">
              <strong className="block text-[13px] sm:text-[15px] md:text-[18px] text-navy leading-tight truncate">
                Sneha E Medical Classes
              </strong>
              <small className="block text-[9px] md:text-[10px] tracking-[1.6px] md:tracking-[2px] text-medpink font-bold uppercase truncate">
                NURSING NOTES HUB
              </small>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-5 text-[13px] font-bold">
            {SECTION_LINKS.map((item) => (
              <a
                key={item.hash}
                href={`/${item.hash}`}
                onClick={(e) => handleSectionNav(e, item.hash)}
                className="hover:text-medpink transition-colors"
              >
                {item.label}
              </a>
            ))}
            <Link
              to="/recover"
              className="inline-flex items-center gap-1.5 bg-[#eaf4fb] hover:bg-[#d8ecfb] text-navy border border-[#cfe3f4] px-3.5 py-2 rounded-lg text-[12px] font-bold transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-medblue" />
              Download Again / Find Order
            </Link>
          </nav>

          {/* Mobile Actions */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              to="/recover"
              className="inline-flex items-center gap-1 bg-[#eaf4fb] text-navy border border-[#cfe3f4] px-2.5 py-2 rounded-lg text-[11px] font-bold"
            >
              <Download className="w-3.5 h-3.5 text-medblue" />
              Find Order
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="bg-[#eaf4fb] text-navy p-2.5 rounded-lg border-0 cursor-pointer"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>

          {/* Mobile Drawer */}
          {menuOpen && (
            <nav className="lg:hidden absolute top-[76px] left-0 right-0 bg-white px-[4%] py-3 shadow-[0_12px_20px_#12365b20] flex flex-col gap-1 border-t border-[#e1ebf3] z-40 max-h-[75dvh] overflow-y-auto">
              {SECTION_LINKS.map((item) => (
                <a
                  key={item.hash}
                  href={`/${item.hash}`}
                  onClick={(e) => handleSectionNav(e, item.hash)}
                  className="min-h-[44px] flex items-center px-3 text-[14px] font-bold text-navy hover:text-medpink rounded-lg hover:bg-medpale"
                >
                  {item.label}
                </a>
              ))}
              <Link
                to="/recover"
                onClick={() => setMenuOpen(false)}
                className="mt-2 min-h-[44px] inline-flex items-center justify-center gap-2 bg-navy text-white py-2.5 px-4 rounded-lg text-[13px] font-bold"
              >
                <Download className="w-4 h-4 text-medgold" />
                Download Again / Find Order
              </Link>
            </nav>
          )}
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {/* Footer matching original dark navy + compliance links */}
      <footer className="bg-navy-deep text-[#e5f3ff] pt-8 pb-24 md:pb-8 text-[12px]">
        <div className="wrap flex flex-col gap-5">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
            <Link to="/" className="flex items-center gap-3">
              <img
                src="/assets/sneha-youtube-logo.jpg"
                alt="Sneha e-Medical Classes"
                className="w-10 h-10 rounded-full object-cover border border-[#f5d46b]"
              />
              <div>
                <b className="block text-[13px] text-white">
                  Sneha e-Medical Classes · Nursing Notes Hub
                </b>
                <span className="text-[11px] text-[#b9d9f7]">
                  Instant Digital PDF Study Material for B.Sc. Nursing, GNM & NORCET
                </span>
              </div>
            </Link>

            <div className="flex flex-wrap gap-x-5 gap-y-2 font-medium">
              <Link to="/" className="hover:text-medgold transition-colors">
                Storefront
              </Link>
              <Link to="/recover" className="hover:text-medgold transition-colors">
                Find My Order
              </Link>
              <Link to="/about" className="hover:text-medgold transition-colors">
                About Us
              </Link>
              <Link to="/contact" className="hover:text-medgold transition-colors">
                Contact Us
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[#cfe4fa]">
            <span className="font-bold text-medgold">Connect:</span>
            {SOCIAL_LINKS.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
              >
                <span className="w-4 h-4 rounded-full bg-white flex items-center justify-center shrink-0">
                  <SocialIcon id={item.id} className="w-3 h-3" />
                </span>
                {item.shortLabel} ↗
              </a>
            ))}
          </div>

          <div className="border-t border-[#18477b] pt-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 text-[11px] text-[#b9d9f7]">
            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              <Link to="/privacy-policy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-white transition-colors">
                Terms &amp; Conditions
              </Link>
              <Link to="/refund-policy" className="hover:text-white transition-colors">
                Refund &amp; Cancellation Policy
              </Link>
              <Link to="/admin" className="hover:text-white transition-colors">
                Admin
              </Link>
            </div>
            <span>
              © {new Date().getFullYear()} Sneha e-Medical Classes. All rights reserved.
            </span>
          </div>
        </div>
      </footer>

      {/* Android / Mobile One-Thumb Quick Bottom Bar */}
      <nav
        aria-label="Mobile quick actions"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#d8e7f4] shadow-[0_-4px_18px_#12365b14] grid grid-cols-3"
      >
        <a
          href="/#notes"
          onClick={(e) => handleSectionNav(e, "#notes")}
          className="flex flex-col items-center justify-center py-2.5 gap-0.5 text-[11px] font-bold text-navy active:bg-medpale"
        >
          <BookOpen className="w-4 h-4 text-medblue" />
          <span>Notes</span>
        </a>
        <Link
          to="/recover"
          className={`flex flex-col items-center justify-center py-2.5 gap-0.5 text-[11px] font-bold active:bg-medpale ${
            location.pathname === "/recover" ? "text-medpink" : "text-navy"
          }`}
        >
          <Download className="w-4 h-4 text-medgreen" />
          <span>Find Order</span>
        </Link>
        <a
          href="https://www.youtube.com/channel/UCMyHE7Ih6jkNhC40ryf3FGg"
          target="_blank"
          rel="noreferrer"
          className="flex flex-col items-center justify-center py-2.5 gap-0.5 text-[11px] font-bold text-navy active:bg-medpale"
        >
          <PlayCircle className="w-4 h-4 text-[#f12c40]" />
          <span>YouTube</span>
        </a>
      </nav>
    </div>
  );
}
