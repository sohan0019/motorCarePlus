import Link from "next/link";

export function SiteFooter() {
  return <footer className="site-footer"><div className="container footer-inner"><div><Link className="footer-brand" href="/"><span className="brand-wordmark">MotorCare<span>+</span></span></Link><p>Vehicle service and spare parts in one place.</p></div><div><b>Shop</b><Link href="/services">Services</Link><Link href="/parts">Parts</Link><Link href="/decorations">Decorations</Link></div><div><b>Account</b><Link href="/account/bookings">My bookings</Link><Link href="/account/orders">My orders</Link><Link href="/cart">Cart</Link></div><div><b>Contact</b><span>Workshop support</span><span>9:00 AM – 6:00 PM</span></div><small className="footer-copyright">MotorCare+. Care for every journey.</small></div></footer>;
}
