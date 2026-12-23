import { PRODUCTS } from "./products";

const PAGES = [{ href: "/", label: "Home", line: "All three products" }, ...PRODUCTS];

/** Big buttons to the site's other pages, at the end of every page but the home page, which has
 *  a section and a button for each (Contact.tsx). */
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
