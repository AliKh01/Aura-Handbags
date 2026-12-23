import { Link, useLocation } from "react-router-dom";
import { ShoppingBag, Search } from "lucide-react";
import { useCart } from "../../context/CartContext";

function Navbar() {
  const location = useLocation();
  const { totalItems } = useCart();

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Handbags", path: "/shop?type=handbag", type: "handbag" },
    { name: "Accessories", path: "/shop?type=accessory", type: "accessory" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-aura-cream bg-aura-sage/95 shadow-sm backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-10">

        {/* Logo */}
        <Link to="/" className="flex items-center">
          <img
            src="/images/logo.jpg"
            alt="AURA Handbags"
            className="h-14 w-auto rounded-full object-contain transition-transform duration-300 hover:scale-105"
          />
        </Link>

        {/* Navigation Links */}
        <div className="hidden items-center gap-10 md:flex">
          {navLinks.map((link) => {
            const isActive = link.type
              ? location.pathname === "/shop" &&
                location.search === `?type=${link.type}`
              : location.pathname === link.path;

            return (
              <Link
                key={link.name}
                to={link.path}
                className={`relative py-2 text-sm tracking-wide transition-colors duration-300 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:bg-aura-olive after:transition-all after:duration-300 ${
                  isActive
                    ? "font-semibold text-aura-brown after:w-full"
                    : "text-aura-brown/65 after:w-0 hover:text-aura-brown hover:after:w-full"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-5 text-aura-brown">
          <button
            type="button"
            aria-label="Search"
            className="transition-colors duration-300 hover:text-aura-olive"
          >
            <Search size={20} strokeWidth={1.5} />
          </button>

          <Link
            to="/cart"
            aria-label={`Shopping cart, ${totalItems} items`}
            className="relative transition-transform duration-300 hover:scale-110"
          >
            <ShoppingBag size={21} strokeWidth={1.5} />

            {totalItems > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-aura-brown px-1 text-[11px] font-semibold leading-none text-white">
                {totalItems}
              </span>
            )}
          </Link>
        </div>

      </nav>
    </header>
  );
}

export default Navbar;