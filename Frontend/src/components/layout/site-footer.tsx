import Link from "next/link";

export function SiteFooter() {
  return <footer className="site-footer"><div className="container footer-inner"><span>© {new Date().getFullYear()} MotorCare+. Care for every journey.</span><div className="footer-links"><Link href="/services">Services</Link><Link href="/login">Your account</Link></div></div></footer>;
}
