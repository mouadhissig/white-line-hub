import { useState, useEffect, useMemo } from "react";
import { Menu, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import logoBlack from "@/assets/logo-black.png";
import logoWhite from "@/assets/white-line-logo-white.webp.asset.json";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const location = useLocation();
  const navigate = useNavigate();

  const scrollToSection = (id: string) => {
    if (location.pathname !== "/") {
      setIsMobileMenuOpen(false);
      navigate("/");
      setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" }), 300);
      return;
    }
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setIsMobileMenuOpen(false);
    }
  };

  const navLinks = [
    { label: "Accueil", id: "hero" },
    { label: "À Propos", id: "about" },
    { label: "Réalisations", id: "achievements" },
    { label: "Objectifs", id: "goals" },
    { label: "Sponsors", id: "sponsors" },
    { label: "Contact", id: "contact" },
  ];

  const snowflakes = useMemo(
    () =>
      Array.from({ length: 25 }, (_, i) => ({
        id: i,
        left: `${(i * 4) % 100}%`,
        delay: `${(i * 0.3) % 3}s`,
        duration: `${2 + (i % 3)}s`,
        size: `${0.4 + (i % 3) * 0.2}em`,
      })),
    []
  );

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled ? "bg-background shadow-lg" : "bg-transparent"
      }`}
    >
      {/* Winter snow overlay */}
      <div className="absolute inset-0 h-20 pointer-events-none overflow-hidden" aria-hidden="true">
        {snowflakes.map((flake) => (
          <span
            key={flake.id}
            className={`snowflake ${isScrolled ? "text-foreground/60" : "text-white"} ${flake.id % 2 ? "hidden sm:block" : ""}`}
            style={{
              left: flake.left,
              animationDelay: flake.delay,
              animationDuration: flake.duration,
              fontSize: flake.size,
            }}
          >
            ❄
          </span>
        ))}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <button
            onClick={() => scrollToSection("hero")}
            className="flex items-center space-x-3 transition-transform hover:scale-105"
          >
            <img
              src={isScrolled ? logoBlack : logoWhite.url}
              alt="White Line Club Logo"
              className="h-12 w-auto"
            />
          </button>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => scrollToSection(link.id)}
                className={`text-sm font-medium uppercase tracking-wider transition-colors relative group ${
                  isScrolled
                    ? "text-foreground hover:text-muted-foreground"
                    : "text-white hover:text-gray-300"
                }`}
              >
                {link.label}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-current transition-all group-hover:w-full" />
              </button>
            ))}
            <Link
              to="/communaute"
              className={`text-sm font-medium uppercase tracking-wider px-4 py-2 border transition-colors ${
                isScrolled
                  ? "border-foreground text-foreground hover:bg-foreground hover:text-background"
                  : "border-white text-white hover:bg-white hover:text-black"
              }`}
            >
              Espace étudiant
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`md:hidden p-2 rounded-lg transition-colors ${
              isScrolled
                ? "text-foreground hover:bg-secondary"
                : "text-white hover:bg-white/10"
            }`}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`md:hidden transition-all duration-300 overflow-hidden ${
          isMobileMenuOpen ? "max-h-screen" : "max-h-0"
        }`}
      >
        <div className="bg-background border-t border-border px-4 py-6 space-y-4">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollToSection(link.id)}
              className="block w-full text-left text-foreground hover:text-muted-foreground font-medium uppercase tracking-wider transition-colors py-2"
            >
              {link.label}
            </button>
          ))}
          <Link
            to="/communaute"
            onClick={() => setIsMobileMenuOpen(false)}
            className="block w-full text-left text-foreground font-medium uppercase tracking-wider py-2 border-t border-border pt-4"
          >
            Espace étudiant
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
