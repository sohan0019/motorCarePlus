import Link from "next/link";

export function Hero() {
  return <section className="hero"><div className="container hero-inner">
    <div className="hero-copy"><p className="eyebrow hero-eyebrow">CAR CARE, MADE SIMPLE</p><h1>Good care for <span>every</span> journey.</h1><p>Book trusted vehicle services, find the right parts, and keep your ride ready for the road.</p><div className="hero-actions"><Link className="button button-accent" href="/book">Book a service <span aria-hidden="true">→</span></Link><Link className="button hero-secondary" href="/services">Explore services</Link></div><div className="hero-proof"><span><b>01</b> Easy booking</span><span><b>02</b> Trusted care</span><span><b>03</b> One garage</span></div></div>
    <div className="hero-art" aria-label="Illustration of a car ready for its next journey" role="img"><div className="hero-sun"></div><div className="hero-road"></div><div className="hero-car"><div className="car-window"></div><div className="car-light"></div><i className="wheel wheel-one"></i><i className="wheel wheel-two"></i></div><span className="hero-spark spark-one">✦</span><span className="hero-spark spark-two">✦</span><div className="hero-note"><span className="hero-note-icon">✓</span><span><b>Ready for the road</b><small>Care starts here</small></span></div></div>
  </div></section>;
}
