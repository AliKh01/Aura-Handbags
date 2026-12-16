import { Link } from "react-router-dom";

function NotFound() {
  return (
    <section className="bg-aura-cream px-6 py-24">
      <div className="mx-auto max-w-xl text-center">
        <p className="mb-5 text-xs uppercase tracking-[0.35em] text-aura-olive">
          404
        </p>

        <h1 className="font-serif text-5xl leading-tight text-aura-brown">
          Page Not Found
        </h1>

        <p className="mx-auto mt-6 max-w-md text-sm leading-7 text-aura-brown/75">
          The page you are looking for does not exist or may
          have been moved.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center bg-aura-brown px-8 py-4 text-xs uppercase tracking-[0.2em] text-white transition hover:bg-aura-olive"
          >
            Back Home
          </Link>

          <Link
            to="/shop"
            className="inline-flex items-center border border-aura-brown/40 px-8 py-4 text-xs uppercase tracking-[0.2em] text-aura-brown transition hover:bg-aura-brown hover:text-white"
          >
            Shop Collection
          </Link>
        </div>
      </div>
    </section>
  );
}

export default NotFound;
