import { Link, useLocation, useParams } from "react-router-dom";
import { CheckCircle, ShoppingBag, ArrowRight } from "lucide-react";

function OrderSuccess() {
  const { orderNumber } = useParams();
  const location = useLocation();

  const total = location.state?.total;

  return (
    <section className="flex min-h-[75vh] items-center justify-center bg-aura-sage/30 px-5 py-16">
      <div className="w-full max-w-xl border border-aura-brown/15 bg-white p-7 text-center shadow-sm sm:p-12">

        <CheckCircle
          size={65}
          strokeWidth={1.3}
          className="mx-auto text-aura-olive"
        />

        <p className="mt-7 text-[10px] uppercase tracking-[0.3em] text-aura-olive">
          AURA HANDBAGS
        </p>

        <h1 className="mt-3 font-serif text-4xl text-aura-brown">
          Thank You!
        </h1>

        <p className="mt-4 text-sm leading-7 text-aura-brown/60">
          Your order has been placed successfully.
          We will contact you soon to confirm your order.
        </p>

        <div className="my-8 border-y border-aura-brown/15 py-6">
          <p className="text-xs uppercase tracking-widest text-aura-brown/50">
            Order Number
          </p>

          <p className="mt-2 break-all font-serif text-xl text-aura-brown">
            {orderNumber}
          </p>

          {total !== undefined && (
            <p className="mt-4 text-sm text-aura-brown/60">
              Total: ${Number(total).toFixed(2)}
            </p>
          )}
        </div>

        <p className="text-xs leading-6 text-aura-brown/55">
          Thank you for shopping with AURA.
          Keep your order number for reference.
        </p>

        <Link
          to="/shop"
          className="mt-8 inline-flex items-center justify-center gap-3 bg-aura-brown px-8 py-4 text-xs uppercase tracking-widest text-white transition hover:bg-aura-olive"
        >
          <ShoppingBag size={16} />
          Continue Shopping
          <ArrowRight size={15} />
        </Link>

      </div>
    </section>
  );
}

export default OrderSuccess;