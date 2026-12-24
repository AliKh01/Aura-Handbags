import { Link } from "react-router-dom";
import { ArrowRight, Gem, Heart, Sparkles } from "lucide-react";
import ScrollReveal from "../../components/ScrollReveal.jsx";

function About() {
  return (
    <div className="bg-white">
      <ScrollReveal>
      <section className="relative overflow-hidden bg-aura-cream px-6 py-24 text-center md:py-32">
        <div className="mx-auto max-w-4xl">
          <p className="mb-5 text-[10px] uppercase tracking-[0.35em] text-aura-olive">
            The Story Behind AURA
          </p>
          <h1 className="font-serif text-5xl leading-tight text-aura-brown md:text-7xl">
            More than an accessory.
            <span className="mt-2 block italic text-aura-olive">A feeling of elegance.</span>
          </h1>
          <p className="mx-auto mt-7 max-w-2xl text-sm leading-8 text-aura-brown/70 md:text-base">
            AURA is about finding beauty in the details and expressing your
            personal style with pieces that feel effortlessly elegant.
          </p>
        </div>
      </section>
      </ScrollReveal>

      <ScrollReveal>
      <section className="px-6 py-20 md:px-10 md:py-28">
        <div className="mx-auto grid max-w-6xl items-center gap-12 md:grid-cols-2 md:gap-20">
          <div className="relative">
            <div className="aspect-[4/5] overflow-hidden bg-aura-sage p-8 md:p-12">
              <div className="flex h-full flex-col items-center justify-center border border-aura-olive/40 text-center">
                <span className="font-serif text-6xl tracking-[0.22em] text-aura-brown md:text-7xl">AURA</span>
                <span className="mt-5 text-[9px] uppercase tracking-[0.4em] text-aura-olive">Elegance in every detail</span>
              </div>
            </div>
            <div className="absolute -bottom-4 -right-4 -z-0 h-28 w-28 border-b border-r border-aura-olive/60" />
          </div>

          <div>
            <p className="mb-4 text-[10px] uppercase tracking-[0.3em] text-aura-olive">Who We Are</p>
            <h2 className="font-serif text-4xl leading-tight text-aura-brown md:text-5xl">
              A thoughtful touch to your everyday style.
            </h2>
            <div className="mt-6 h-px w-14 bg-aura-olive" />
            <p className="mt-7 text-sm leading-8 text-aura-brown/70">
              At AURA, we believe the right handbag or accessory can bring
              together an entire look. Our collection brings together elegant
              designs and carefully selected details, making it easier to find
              pieces that feel true to you.
            </p>
            <p className="mt-4 text-sm leading-8 text-aura-brown/70">
              From everyday essentials to finishing touches for special
              moments, we want every AURA experience to feel personal,
              welcoming and simple.
            </p>
            <Link to="/shop" className="mt-8 inline-flex items-center gap-3 bg-aura-brown px-7 py-4 text-[10px] uppercase tracking-[0.2em] text-white transition hover:bg-aura-olive">
              Explore the Collection <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>
      </ScrollReveal>

      <ScrollReveal>
      <section className="bg-aura-sage px-6 py-20 md:px-10 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto mb-14 max-w-xl text-center">
            <p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-aura-olive">What Matters to Us</p>
            <h2 className="font-serif text-4xl text-aura-brown md:text-5xl">The AURA Approach</h2>
            <p className="mt-5 text-sm leading-7 text-aura-brown/65">
              A simple idea guides everything: thoughtful style, considered details and care in every interaction.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="bg-white px-7 py-10 text-center">
              <Gem size={28} strokeWidth={1.3} className="mx-auto mb-5 text-aura-olive" />
              <h3 className="font-serif text-xl text-aura-brown">Timeless Style</h3>
              <p className="mt-3 text-xs leading-6 text-aura-brown/65">Elegant pieces that complement your style, season after season.</p>
            </div>
            <div className="bg-white px-7 py-10 text-center">
              <Sparkles size={28} strokeWidth={1.3} className="mx-auto mb-5 text-aura-olive" />
              <h3 className="font-serif text-xl text-aura-brown">Thoughtful Details</h3>
              <p className="mt-3 text-xs leading-6 text-aura-brown/65">Carefully considered designs and details that make each piece special.</p>
            </div>
            <div className="bg-white px-7 py-10 text-center">
              <Heart size={28} strokeWidth={1.3} className="mx-auto mb-5 text-aura-olive" />
              <h3 className="font-serif text-xl text-aura-brown">Personal Care</h3>
              <p className="mt-3 text-xs leading-6 text-aura-brown/65">A welcoming shopping experience with help whenever you need it.</p>
            </div>
          </div>
        </div>
      </section>
      </ScrollReveal>

      <ScrollReveal>
      <section className="bg-aura-cream px-6 py-20 text-center md:py-24">
        <p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-aura-olive">Find Your AURA</p>
        <h2 className="font-serif text-4xl text-aura-brown md:text-5xl">Your style, your story.</h2>
        <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-aura-brown/70">
          Discover handbags and accessories chosen to add an elegant touch to your day.
        </p>
        <Link to="/shop" className="mt-8 inline-flex items-center gap-3 bg-aura-brown px-8 py-4 text-[10px] uppercase tracking-[0.2em] text-white transition hover:bg-aura-olive">
          Shop AURA <ArrowRight size={15} />
        </Link>
      </section>
      </ScrollReveal>
    </div>
  );
}

export default About;
