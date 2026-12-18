import Link from "next/link";
import { QuickBooking } from "@/components/home/quick-booking";

export function Hero() {
  return <section className="hero"><div className="container hero-inner">
    <div className="hero-copy"><p className="eyebrow hero-eyebrow">CARS AND BIKES · SERVICE AND SHOP</p><h1>Your car and bike, looked after.</h1><p>Book a service for a time that is really free, then order parts and decorations that fit your exact model.</p><div className="hero-actions"><Link className="button button-accent" href="/book"><span aria-hidden="true">＋</span>Book a service</Link><Link className="button hero-secondary" href="/parts">Shop parts</Link><Link className="button hero-secondary" href="/decorations">Decorations</Link></div><div className="hero-proof"><span>✓ Fixed prices</span><span>✓ Free-slot booking</span><span>✓ Parts that fit your model</span></div></div>
    <QuickBooking />
  </div></section>;
}
