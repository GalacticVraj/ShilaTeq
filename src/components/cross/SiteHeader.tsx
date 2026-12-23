import { HeaderScroll } from "./HeaderScroll";
import { SiteMenu, type MenuGroup } from "./SiteMenu";
import "./site-header.css";

type Link = { href: string; label: string; current?: boolean };

/** Where a business already on StoneX signs in (the app). */
export const APP_LOGIN = "https://live.shilateq.com/login";

/**
 * The site's top bar, the same on every page: the wordmark, the three products
 * (the page you're on underlined) and, on phones, the menu. It lies over each
 * page's opening and scrolls away; it is the same element across pages (a view
 * transition name), so it holds still while the page changes under it. With it comes the
 * back-to-top button, shown once a screen has gone by (HeaderScroll).
 */
export function SiteHeader({
  home,
  links,
  more = [],
  demo,
}: {
  home: { href: string; label: string };
  links: Link[];
  more?: MenuGroup[];
  demo: string;
}) {
  return (
    <>
      <header className="x-top on-light">
        <a href={home.href} className="x-wordmark x-top__mark" aria-label={home.label}>
          <span aria-hidden="true">
            Sh
            <span className="x-wordmark__i">
              ı<span className="x-wordmark__dot" />
            </span>
            laTeq
          </span>
        </a>
        <nav aria-label="Products" className="x-top__nav">
          {links.map((l) => (
            <a key={l.href} href={l.href} aria-current={l.current ? "page" : undefined}>
              {l.label}
            </a>
          ))}
          <a href={APP_LOGIN} className="x-top__login">
            Log in
          </a>
          <a href={demo} className="x-btn x-btn--signal x-btn--small x-top__cta">
            Book a demo
          </a>
        </nav>
        <SiteMenu
          id="x-menu"
          tone="light"
          groups={[
            { label: "Products", links },
            ...more,
            { label: "Customers", links: [{ href: APP_LOGIN, label: "Log in to StoneX" }] },
          ]}
          cta={{ href: demo, label: "Book a demo" }}
          className="x-top__menu"
        />
        <HeaderScroll />
      </header>
      <a href="#top" className="x-up js-only" aria-label="Back to top">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 19V5M5 12l7-7 7 7" />
        </svg>
      </a>
    </>
  );
}
