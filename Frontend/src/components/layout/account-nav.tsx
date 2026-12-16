import Link from "next/link";

const links = [["Profile", "/account/profile"], ["Vehicles", "/account/vehicles"], ["Bookings", "/account/bookings"], ["Orders", "/account/orders"]];

export function AccountNav() {
  return <nav className="account-nav" aria-label="Account navigation">{links.map(([label, href]) => <Link href={href} key={href}>{label}</Link>)}</nav>;
}
