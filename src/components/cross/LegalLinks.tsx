import Link from "next/link";

/** Every page's footer: the three legal pages. */
export function LegalLinks() {
  return (
    <nav aria-label="Legal" className="x-legal">
      <Link href="/legal/privacy">Privacy</Link>
      <Link href="/legal/terms">Terms</Link>
      <Link href="/legal/refund">Refund</Link>
    </nav>
  );
}
