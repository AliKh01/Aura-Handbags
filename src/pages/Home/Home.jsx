import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Gem,
  Heart,
  MessageCircle
} from "lucide-react";

import InstagramIcon from "../../components/InstagramIcon.jsx";
import ScrollReveal from "../../components/ScrollReveal.jsx";

import {
  getFeaturedProducts,
  getNewArrivals,
} from "../../services/productService.js";

// Reusable product section
function ProductSection({ title, products, loading, shopLink }) {
  return (
    <ScrollReveal>
    <section className="bg-white px-6 py-16 md:px-10 md:py-24">
      <div className="mx-auto max-w-7xl">

        {/* Section Header */}
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-aura-olive">
              Explore AURA
            </p>

            <h2 className="font-serif text-3xl text-aura-brown md:text-4xl">
              {title}
            </h2>

            <div className="mt-4 h-px w-14 bg-aura-olive" />
          </div>

          <Link
            to={shopLink}
            className="inline-flex items-center gap-2 whitespace-nowrap text-[10px] font-medium uppercase tracking-widest text-aura-brown transition-all duration-300 hover:gap-4 hover:text-aura-olive"
          >
            View All
            <ArrowRight size={15} />
          </Link>
        </div>

        {/* Products */}
        {loading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="animate-pulse">
                <div className="aspect-[3/4] rounded-sm bg-aura-cream" />
                <div className="mt-4 h-3 w-3/4 bg-aura-sage" />
                <div className="mt-3 h-3 w-1/3 bg-aura-sage" />
              </div>
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-sm bg-aura-sage px-6 py-14 text-center">
            <p className="font-serif text-xl text-aura-brown">
              Coming Soon
            </p>
            <p className="mt-2 text-sm text-aura-brown/60">
              New products are on their way.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-7">
            {products.map((product) => (
              <Link
                key={product.id}
                to={`/product/${product.id}`}
                className="group block"
              >
                <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-aura-cream">
                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />

                  <div className="pointer-events-none absolute inset-0 bg-aura-brown/0 transition-colors duration-500 group-hover:bg-aura-brown/5" />
                </div>

                <div className="mt-4">
                  <h3 className="truncate text-sm text-aura-brown transition-colors duration-300 group-hover:text-aura-olive">
                    {product.name}
                  </h3>

                  <p className="mt-2 text-sm font-medium text-aura-brown/75">
                    ${Number(product.price).toFixed(2)}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}

      </div>
    </section>
    </ScrollReveal>
  );
}

function Home() {
  const [bags, setBags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [animating, setAnimating] = useState(false);
  const [newArrivals, setNewArrivals] = useState([]);
  const [instagramGallery, setInstagramGallery] = useState([]);
  const [sectionsLoading, setSectionsLoading] = useState(true);

  // Featured products for hero carousel
  useEffect(() => {
    let cancelled = false;

    async function loadFeatured() {
      try {
        const data = await getFeaturedProducts(3);

        if (!cancelled) setBags(data);
      } catch (error) {
        console.error("Featured products error:", error);

        if (!cancelled) setBags([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadFeatured();

    return () => {
      cancelled = true;
    };
  }, []);

  // Load New Arrivals
  useEffect(() => {
    let cancelled = false;

    async function loadHomeSections() {
      try {
        const newArrivalsData = await getNewArrivals(8);

        if (!cancelled) {
          setNewArrivals(newArrivalsData.slice(0, 4));
          setInstagramGallery(newArrivalsData.slice(0, 6));
        }
      } catch (error) {
        console.error("Home sections error:", error);
      } finally {
        if (!cancelled) setSectionsLoading(false);
      }
    }

    loadHomeSections();

    return () => {
      cancelled = true;
    };
  }, []);

  const changeBag = (dir) => {
    if (animating || bags.length < 2) return;

    setDirection(dir);
    setAnimating(true);
  };

  // Finish card movement
  useEffect(() => {
    if (!animating || bags.length < 2) return;

    const timer = setTimeout(() => {
      setActiveIndex((prev) =>
        (prev + direction + bags.length) % bags.length
      );

      setAnimating(false);
    }, 650);

    return () => clearTimeout(timer);
  }, [animating, bags.length, direction]);

  // Automatic movement every 2.5 seconds
  useEffect(() => {
    if (animating || bags.length < 2) return;

    const timer = setTimeout(() => {
      changeBag(1);
    }, 2500);

    return () => clearTimeout(timer);
  }, [activeIndex, animating, bags.length]);

  return (
    <>
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-aura-cream">
        <div className="mx-auto grid min-h-[650px] max-w-7xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:px-10">

          {/* Hero Text */}
          <div className="relative z-10 text-center md:text-left">
            <p className="mb-5 text-xs uppercase tracking-[0.35em] text-aura-olive">
              Discover AURA Collection
            </p>

            <h1 className="font-serif text-5xl leading-tight text-aura-brown md:text-6xl lg:text-7xl">
              Elegance in
              <span className="block italic text-aura-olive">
                Every Detail.
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-aura-brown/75 md:mx-0 md:text-base">
              Discover timeless handbags and elegant
              accessories designed to complement your
              unique style.
            </p>

            <Link
              to="/shop"
              className="mt-9 inline-flex items-center gap-3 rounded-sm bg-aura-brown px-9 py-4 text-xs uppercase tracking-[0.2em] text-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:bg-aura-olive hover:shadow-lg"
            >
              Shop Collection
              <ArrowRight size={16} />
            </Link>
          </div>

          {/* Stacked Handbags */}
          <div className="flex flex-col items-center">
            <div className="relative h-[440px] w-full max-w-[340px]">

              {loading ? (
                <div className="absolute inset-0 flex items-center justify-center rounded-sm bg-aura-sage text-sm text-aura-brown/70">
                  Loading collection...
                </div>
              ) : bags.length === 0 ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-sm bg-aura-sage px-6 text-center">
                  <p className="text-sm text-aura-brown/75">
                    Our featured collection is coming soon.
                  </p>

                  <Link
                    to="/shop"
                    className="rounded-sm bg-aura-brown px-6 py-3 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-aura-olive"
                  >
                    Shop Collection
                  </Link>
                </div>
              ) : null}

              {bags.map((bag, index) => {
                const position =
                  (index - activeIndex + bags.length) % bags.length;

                const isTop = position === 0;

                const cardStyle = {
                  zIndex: bags.length - position,
                  transform: isTop
                    ? animating
                      ? `translateX(${direction * 150}%) rotate(${direction * 18}deg)`
                      : "translateX(0) rotate(0deg)"
                    : `translateY(${position * 13}px) scale(${1 - position * 0.055}) rotate(${position % 2 === 0 ? 3 : -3}deg)`,
                  opacity: animating && isTop ? 0 : 1,
                  transition: "all 650ms cubic-bezier(0.22, 1, 0.36, 1)",
                  pointerEvents: isTop && !animating ? "auto" : "none",
                };

                return (
                  <Link
                    key={bag.id}
                    to={`/product/${bag.id}`}
                    className="absolute inset-0 block overflow-hidden rounded-sm bg-aura-sage shadow-2xl"
                    style={cardStyle}
                    aria-label={`View ${bag.name}`}
                    tabIndex={isTop && !animating ? 0 : -1}
                  >
                    <img
                      src={bag.image}
                      alt={bag.name}
                      draggable="false"
                      className="h-full w-full select-none object-cover"
                    />
                  </Link>
                );
              })}
            </div>

            {/* Navigation Buttons */}
            {bags.length > 1 && (
              <div className="mt-8 flex items-center gap-5">
                <button
                  type="button"
                  onClick={() => changeBag(-1)}
                  disabled={animating}
                  aria-label="Previous handbag"
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-aura-brown/30 text-aura-brown transition-all duration-300 hover:border-aura-brown hover:bg-aura-brown hover:text-white disabled:opacity-40"
                >
                  <ChevronLeft size={23} />
                </button>

                <button
                  type="button"
                  onClick={() => changeBag(1)}
                  disabled={animating}
                  aria-label="Next handbag"
                  className="flex h-12 w-12 items-center justify-center rounded-full border border-aura-brown/30 text-aura-brown transition-all duration-300 hover:border-aura-brown hover:bg-aura-brown hover:text-white disabled:opacity-40"
                >
                  <ChevronRight size={23} />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* New Arrivals Section */}
      <ProductSection
        title="New Arrivals"
        products={newArrivals}
        loading={sectionsLoading}
        shopLink="/shop"
      />

      {/* About AURA Section */}
      <ScrollReveal>
      <section className="bg-aura-cream px-6 py-20 md:px-10 md:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-2 md:gap-16">
          <div className="flex aspect-[5/4] items-center justify-center bg-aura-sage p-8">
            <div className="flex h-full w-full flex-col items-center justify-center border border-aura-olive/40">
              <span className="font-serif text-6xl tracking-[0.22em] text-aura-brown md:text-7xl">AURA</span>
              <span className="mt-4 text-[9px] uppercase tracking-[0.4em] text-aura-olive">Elegance in every detail</span>
            </div>
          </div>
          <div className="text-center md:text-left">
            <p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-aura-olive">A Little About Us</p>
            <h2 className="font-serif text-4xl leading-tight text-aura-brown md:text-5xl">
              Style is in the details.
            </h2>
            <div className="mx-auto mt-5 h-px w-14 bg-aura-olive md:mx-0" />
            <p className="mx-auto mt-6 max-w-xl text-sm leading-8 text-aura-brown/70 md:mx-0">
              At AURA, we believe the right handbag or accessory can bring
              together an entire look. Discover elegant designs, thoughtful
              details and pieces selected to complement your personal style.
            </p>
            <Link
              to="/about"
              className="mt-8 inline-flex items-center gap-3 border border-aura-brown px-7 py-4 text-[10px] uppercase tracking-[0.2em] text-aura-brown transition-all duration-300 hover:bg-aura-brown hover:text-white"
            >
              Discover Our Story <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
      </ScrollReveal>

      {/* Why AURA Section */}
      <ScrollReveal>
      <section className="bg-aura-sage px-6 py-20 md:px-10 md:py-24">
        <div className="mx-auto max-w-7xl">

          <div className="mb-14 text-center">
            <p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-aura-olive">
              The AURA Experience
            </p>

            <h2 className="font-serif text-4xl text-aura-brown md:text-5xl">
              Why AURA?
            </h2>

            <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-aura-brown/65">
              Elegance, quality and care in every detail.
              Discover what makes AURA special.
            </p>
          </div>

          <div className="grid gap-7 md:grid-cols-3">

            {/* Feature 1 */}
            <div className="group rounded-xl border border-aura-cream bg-white px-6 py-12 text-center shadow-sm transition-all duration-500 hover:-translate-y-3 hover:border-aura-olive/40 hover:shadow-xl hover:shadow-aura-brown/10 active:scale-[0.98]">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-aura-olive/40 bg-aura-sage transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 group-hover:border-aura-olive group-hover:bg-aura-olive">
                <Gem
                  size={27}
                  strokeWidth={1.3}
                  className="text-aura-olive transition-colors duration-500 group-hover:text-white"
                />
              </div>

              <h3 className="font-serif text-xl text-aura-brown transition-colors duration-300 group-hover:text-aura-olive">
                Elegant Designs
              </h3>

              <p className="mx-auto mt-3 max-w-xs text-xs leading-6 text-aura-brown/65">
                Timeless styles designed to complement your unique personality.
              </p>

              <div className="mx-auto mt-6 h-0.5 w-0 bg-aura-olive transition-all duration-500 group-hover:w-12" />
            </div>

            {/* Feature 2 */}
            <div className="group rounded-xl border border-aura-cream bg-white px-6 py-12 text-center shadow-sm transition-all duration-500 hover:-translate-y-3 hover:border-aura-olive/40 hover:shadow-xl hover:shadow-aura-brown/10 active:scale-[0.98]">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-aura-olive/40 bg-aura-sage transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 group-hover:border-aura-olive group-hover:bg-aura-olive">
                <Heart
                  size={27}
                  strokeWidth={1.3}
                  className="text-aura-olive transition-colors duration-500 group-hover:text-white"
                />
              </div>

              <h3 className="font-serif text-xl text-aura-brown transition-colors duration-300 group-hover:text-aura-olive">
                Selected with Care
              </h3>

              <p className="mx-auto mt-3 max-w-xs text-xs leading-6 text-aura-brown/65">
                Every detail is chosen with attention to style and elegance.
              </p>

              <div className="mx-auto mt-6 h-0.5 w-0 bg-aura-olive transition-all duration-500 group-hover:w-12" />
            </div>

            {/* Feature 3 */}
            <div className="group rounded-xl border border-aura-cream bg-white px-6 py-12 text-center shadow-sm transition-all duration-500 hover:-translate-y-3 hover:border-aura-olive/40 hover:shadow-xl hover:shadow-aura-brown/10 active:scale-[0.98]">
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-aura-olive/40 bg-aura-sage transition-all duration-500 group-hover:scale-110 group-hover:rotate-6 group-hover:border-aura-olive group-hover:bg-aura-olive">
                <MessageCircle
                  size={27}
                  strokeWidth={1.3}
                  className="text-aura-olive transition-colors duration-500 group-hover:text-white"
                />
              </div>

              <h3 className="font-serif text-xl text-aura-brown transition-colors duration-300 group-hover:text-aura-olive">
                Personal Care
              </h3>

              <p className="mx-auto mt-3 max-w-xs text-xs leading-6 text-aura-brown/65">
                We're here to help you with your shopping experience.
              </p>

              <div className="mx-auto mt-6 h-0.5 w-0 bg-aura-olive transition-all duration-500 group-hover:w-12" />
            </div>

          </div>
        </div>
      </section>
      </ScrollReveal>
      {/* Instagram Gallery */}
      <ScrollReveal>
      <section className="bg-white px-6 py-20 md:px-10 md:py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col items-center text-center">
            <a href="https://www.instagram.com/aura.handbags/" target="_blank" rel="noopener noreferrer" className="mb-4 inline-flex items-center gap-2 text-aura-olive transition-colors hover:text-aura-brown" aria-label="Visit AURA on Instagram">
              <InstagramIcon size={19} />
              <span className="text-xs tracking-wider">@aura.handbags</span>
            </a>
            <p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-aura-olive">Follow Our Journey</p>
            <h2 className="font-serif text-4xl text-aura-brown md:text-5xl">AURA on Instagram</h2>
            <p className="mt-4 max-w-lg text-sm leading-7 text-aura-brown/65">
              A closer look at the styles and details we love. Follow us for more from AURA.
            </p>
          </div>

          {sectionsLoading ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6">
              {[1, 2, 3, 4, 5, 6].map((item) => (
                <div key={item} className="aspect-square animate-pulse bg-aura-sage" />
              ))}
            </div>
          ) : instagramGallery.length > 0 ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6">
              {instagramGallery.map((product) => (
                <a key={product.id} href="https://www.instagram.com/aura.handbags/" target="_blank" rel="noopener noreferrer" aria-label={`See AURA on Instagram — ${product.name}`} className="group relative block aspect-square overflow-hidden bg-aura-sage">
                  <img src={product.image} alt={product.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <span className="absolute inset-0 flex items-center justify-center bg-aura-brown/0 text-white opacity-0 transition-all duration-300 group-hover:bg-aura-brown/45 group-hover:opacity-100">
                    <InstagramIcon size={27} />
                  </span>
                </a>
              ))}
            </div>
          ) : (
            <div className="bg-aura-sage px-6 py-12 text-center">
              <p className="font-serif text-xl text-aura-brown">AURA moments are coming soon.</p>
              <p className="mt-2 text-sm text-aura-brown/65">Visit our Instagram to stay connected.</p>
            </div>
          )}

          <div className="mt-9 text-center">
            <a href="https://www.instagram.com/aura.handbags/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-3 bg-aura-brown px-8 py-4 text-[10px] uppercase tracking-[0.2em] text-white transition-all duration-300 hover:-translate-y-1 hover:bg-aura-olive">
              <InstagramIcon size={16} />
              Follow Us on Instagram
            </a>
          </div>
        </div>
      </section>
      </ScrollReveal>

    </>
  );
}

export default Home;