import Link from "next/link";

const links = [
  ["Overview", "/admin"],
  ["Bookings", "/admin/bookings"],
  ["Services", "/admin/services"],
  ["Products", "/admin/products"],
  ["Catalogue", "/admin/catalogue"],
  ["Users", "/admin/users"],
  ["Orders", "/admin/orders"],
] as const;

export function AdminSidebar() {
  return (
    <aside className="admin-sidebar">
      <Link className="brand admin-brand" href="/">
        MotorCare+
      </Link>
      <p className="admin-label">WORKSPACE</p>
      <nav aria-label="Admin navigation">
        {links.map(([label, href]) => (
          <Link href={href} key={href}>
            {label}
          </Link>
        ))}
      </nav>
      <Link className="admin-back" href="/">
        ← Back to site
      </Link>
    </aside>
  );
}
