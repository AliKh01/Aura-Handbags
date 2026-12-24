import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ShoppingBag,
  Search,
  X,
  Menu,
  ArrowUpRight,
} from "lucide-react";
import { useCart } from "../../context/CartContext";
import { getProducts } from "../../services/productService";

function Navbar() {
  const location = useLocation();
  const { totalItems } = useCart();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const searchRef = useRef(null);
  const inputRef = useRef(null);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Handbags", path: "/shop?type=handbag", type: "handbag" },
    { name: "Accessories", path: "/shop?type=accessory", type: "accessory" },
    { name: "About Us", path: "/about" },
  ];

  useEffect(() => {
    setSearchOpen(false);
    setSearchTerm("");
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!searchOpen) return;

    const handlePointerDown = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setSearchOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [searchOpen]);

  useEffect(() => {
    if (searchOpen) inputRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen || products.length > 0) return;

    let cancelled = false;

    const loadProducts = async () => {
      try {
        setProductsLoading(true);
        setSearchError("");
        const data = await getProducts();
        if (!cancelled) setProducts(data || []);
      } catch (error) {
        console.error("Search products loading error:", error);
        if (!cancelled) setSearchError("Unable to load products. Please try again.");
      } finally {
        if (!cancelled) setProductsLoading(false);
      }
    };

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, [searchOpen, products.length]);

  const searchResults = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    if (query.length < 2) return [];

    return products
      .filter((product) => {
        const searchableText = [
          product.name,
          product.collection,
          product.description,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchableText.includes(query);
      })
      .slice(0, 7);
  }, [products, searchTerm]);

  const closeSearch = () => {
    setSearchOpen(false);
    setSearchTerm("");
  };

  const renderNavLinks = (mobile = false) =>
    navLinks.map((link) => {
      const isActive = link.type
        ? location.pathname === "/shop" &&
          location.search === `?type=${link.type}`
        : location.pathname === link.path;

      return (
        <Link
          key={link.name}
          to={link.path}
          onClick={() => mobile && setMobileMenuOpen(false)}
          className={`relative py-2 text-sm tracking-wide transition-colors duration-300 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:bg-aura-olive after:transition-all after:duration-300 ${
            isActive
              ? "font-semibold text-aura-brown after:w-full"
              : "text-aura-brown/65 after:w-0 hover:text-aura-brown hover:after:w-full"
          } ${mobile ? "block w-fit" : ""}`}
        >
          {link.name}
        </Link>
      );
    });

  return (
    <header className="sticky top-0 z-50 w-full border-b border-aura-cream bg-aura-sage/95 shadow-sm backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 md:px-10 md:py-4">
        {/* Logo */}
        <Link to="/" className="flex shrink-0 items-center" aria-label="AURA Handbags home">
          <img
            src="/images/logo.jpg"
            alt="AURA Handbags"
            className="h-12 w-auto rounded-full object-contain transition-transform duration-300 hover:scale-105 md:h-14"
          />
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-10 md:flex">
          {renderNavLinks()}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-4 text-aura-brown sm:gap-5">
          <button
            type="button"
            aria-label={searchOpen ? "Close search" : "Search products"}
            aria-expanded={searchOpen}
            onClick={() => {
              setSearchOpen((open) => !open);
              setMobileMenuOpen(false);
            }}
            className="transition-colors duration-300 hover:text-aura-olive"
          >
            {searchOpen ? <X size={21} strokeWidth={1.5} /> : <Search size={20} strokeWidth={1.5} />}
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

          {/* Mobile menu toggle */}
          <button
            type="button"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            onClick={() => {
              setMobileMenuOpen((open) => !open);
              setSearchOpen(false);
            }}
            className="text-aura-brown transition-colors hover:text-aura-olive md:hidden"
          >
            {mobileMenuOpen ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}
          </button>
        </div>
      </nav>

      {/* Search panel */}
      {searchOpen && (
        <div ref={searchRef} className="absolute left-0 right-0 top-full border-t border-aura-brown/10 bg-white/95 shadow-lg">
          <div className="mx-auto max-w-3xl px-4 py-4 sm:px-6 md:py-5">
            <label htmlFor="aura-product-search" className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-aura-brown/60">
              Search AURA
            </label>
            <div className="flex items-center gap-3 border-b border-aura-brown/30 pb-2">
              <Search size={18} className="shrink-0 text-aura-olive" />
              <input
                ref={inputRef}
                id="aura-product-search"
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search by product, collection or description..."
                className="w-full bg-transparent py-2 text-sm text-aura-brown outline-none placeholder:text-aura-brown/40"
              />
              {searchTerm && (
                <button type="button" onClick={() => setSearchTerm("")} aria-label="Clear search" className="text-aura-brown/50 hover:text-aura-brown">
                  <X size={17} />
                </button>
              )}
            </div>

            <div className="mt-3 max-h-[min(60vh,420px)] overflow-y-auto">
              {searchTerm.trim().length < 2 ? (
                <p className="py-5 text-center text-xs text-aura-brown/50">
                  Type at least 2 characters to search.
                </p>
              ) : productsLoading ? (
                <p className="py-6 text-center text-sm text-aura-brown/55">Searching products...</p>
              ) : searchError ? (
                <p className="py-6 text-center text-sm text-red-600">{searchError}</p>
              ) : searchResults.length === 0 ? (
                <p className="py-6 text-center text-sm text-aura-brown/55">No products found. Try another keyword.</p>
              ) : (
                <div className="divide-y divide-aura-brown/10">
                  {searchResults.map((product) => (
                    <Link
                      key={product.id}
                      to={`/product/${product.id}`}
                      onClick={closeSearch}
                      className="group flex items-center gap-4 py-3 transition-colors hover:bg-aura-sage/40"
                    >
                      <img
                        src={product.image || "/images/product-1.jpeg"}
                        alt={product.name}
                        className="h-16 w-14 shrink-0 bg-aura-sage object-cover"
                        loading="lazy"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-aura-brown group-hover:text-aura-olive">
                          {product.name}
                        </span>
                        <span className="mt-1 block truncate text-xs text-aura-brown/55">
                          {product.collection || (product.product_type === "accessory" ? "Accessory" : "Handbag")}
                        </span>
                      </span>
                      <ArrowUpRight size={17} className="shrink-0 text-aura-brown/40 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-aura-olive" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mobile navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-aura-brown/10 bg-aura-sage px-6 py-5 md:hidden">
          <div className="flex flex-col items-start gap-4">
            {renderNavLinks(true)}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;
