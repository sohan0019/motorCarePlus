import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import { readAccessToken } from "@/lib/auth/cookies";
import { decodeSession } from "@/lib/auth/session";

function HomeCTA({ signedIn, isAdmin }: { signedIn: boolean; isAdmin: boolean }) {
  return <section className="home-cta"><div className="home-cta-panel">
    <div className="home-cta-copy"><div className="home-cta-copy-inner"><p className="eyebrow">CAR + BIKE WORKSHOP</p><h2>Expert care for every journey.</h2><p>From routine servicing to the right parts, we help keep your car or bike ready for the road.</p><div className="home-cta-actions">{signedIn ? <><Link className="button button-accent" href={isAdmin ? "/services" : "/book"}>{isAdmin ? "Explore services" : "Book a service"}</Link>{!isAdmin ? <Link className="button hero-secondary" href="/account">My dashboard</Link> : null}</> : <><Link className="button button-accent" href="/register">Create an account</Link><Link className="button hero-secondary" href="/login">Log in</Link></>}</div></div></div>
    <div className="home-cta-photo"><Image src="/images/vehicles/workshop-car.jpg" alt="Car being serviced inside an auto workshop" fill sizes="(max-width: 620px) 100vw, 48vw" /></div>
  </div></section>;
}

async function SessionHomeCTA() {
  await connection();
  const session = decodeSession(await readAccessToken());
  const role = session?.role?.toUpperCase();
  return <HomeCTA signedIn={!!session} isAdmin={role === "ADMIN" || role === "ROLE_ADMIN"} />;
}

export function HomeCallToAction() {
  return <Suspense fallback={<HomeCTA signedIn={false} isAdmin={false} />}><SessionHomeCTA /></Suspense>;
}
