import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { getFeaturedProducts } from "../../services/productService.js";

function Home() {
  const [bags, setBags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [animating, setAnimating] = useState(false);

  // Featured products from Supabase (is_featured + is_active)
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
    <section className="overflow-hidden bg-aura-cream">
      <div className="mx-auto grid min-h-[650px] max-w-7xl items-center gap-12 px-6 py-16 md:grid-cols-2 md:px-10">

        {/* Hero Text */}
        <div className="text-center md:text-left">

          <p className="mb-5 text-xs uppercase tracking-[0.35em] text-aura-olive">
            Discover AURA Collection
          </p>

          <h1 className="font-serif text-5xl leading-tight text-aura-brown md:text-6xl lg:text-7xl">
            Elegance in
            <span className="block italic">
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
            className="mt-9 inline-flex items-center gap-3 bg-aura-brown px-8 py-4 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-aura-olive"
          >
            Shop Collection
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
                  className="bg-aura-brown px-6 py-3 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-aura-olive"
                >
                  Shop Collection
                </Link>
              </div>
            ) : null}

            {bags.map((bag, index) => {
              const position =
                (index - activeIndex + bags.length) %
                bags.length;

              const isTop = position === 0;

              const cardStyle = {
                zIndex: bags.length - position,
                transform: isTop
                  ? animating
                    ? `translateX(${direction * 150} %) rotate(${direction * 18}deg)`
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
                  className="absolute inset-0 block overflow-hidden rounded-sm bg-aura-sage shadow-xl"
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
          <div className="mt-8 flex items-center gap-6">
            <button
              type="button"
              onClick={() => changeBag(-1)}
              disabled={animating}
              aria-label="Previous handbag"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-aura-brown/40 text-aura-brown transition hover:bg-aura-brown hover:text-white disabled:opacity-40"
            >
              <ChevronLeft size={23} />
            </button>

            <button
              type="button"
              onClick={() => changeBag(1)}
              disabled={animating}
              aria-label="Next handbag"
              className="flex h-12 w-12 items-center justify-center rounded-full border border-aura-brown/40 text-aura-brown transition hover:bg-aura-brown hover:text-white disabled:opacity-40"
            >
              <ChevronRight size={23} />
            </button>

          </div>
          )}

        </div>
      </div>
    </section>
  );
}

export default Home;