const PAGES = [
  { href: "/", label: "Home", line: "The whole story" },
  { href: "/stonex-erp", label: "StoneX ERP", line: "Run the yard" },
  { href: "/stonevision", label: "StoneVision", line: "Your slab on their floor" },
  { href: "/showroom", label: "Showroom", line: "Your stock online" },
];

/** Big buttons to the site's other pages, at the end of every page (Contact.tsx). */
export function PageLinks({ here }: { here?: string }) {
  return (
    <nav aria-label="Other pages" className="x-pages">
      {PAGES.filter((p) => p.href !== here).map((p) => (
        <a key={p.href} href={p.href} className="x-pages__a">
          <span>
            <b>{p.label}</b>
            <small>{p.line}</small>
          </span>
          <span aria-hidden="true">→</span>
        </a>
      ))}
    </nav>
  );
}
