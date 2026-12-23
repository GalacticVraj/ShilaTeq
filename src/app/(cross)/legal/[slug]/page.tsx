import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { Contact, waLink } from "@/components/cross/Contact";
import { LegalLinks } from "@/components/cross/LegalLinks";
import { SiteHeader } from "@/components/cross/SiteHeader";
import { getLegalDoc, legalDocs } from "@/content/legal";
import "./legal.css";

/** Privacy, Terms and Refund: the app links here as /privacy, /terms and /refund (next.config.ts). */

export const dynamicParams = false;
type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return legalDocs.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const doc = getLegalDoc((await params).slug);
  if (!doc) return {};
  return {
    title: `${doc.title} — ShilaTeq`,
    description: doc.description,
    alternates: { canonical: `/legal/${doc.slug}` },
  };
}

const date = new Intl.DateTimeFormat("en-IN", { year: "numeric", month: "long", day: "numeric" });

export default async function LegalPage({ params }: Props) {
  const doc = getLegalDoc((await params).slug);
  if (!doc) notFound();
  return (
    <div className="l-page">
      <SiteHeader
        home={{ href: "/", label: "ShilaTeq home" }}
        links={[
          { href: "/stonex-erp", label: "StoneX ERP" },
          { href: "/stonevision", label: "StoneVision" },
          { href: "/showroom", label: "Showroom" },
        ]}
        demo={waLink()}
      />
      <main id="main" className="l-main">
        <h1 className="l-title">{doc.title}</h1>
        <p className="x-label l-date">
          Updated <time dateTime={doc.updated}>{date.format(new Date(doc.updated))}</time>
        </p>
        <p className="l-draft">
          A working draft in plain language, not final legal text. The parts marked “Being
          finalised” are being completed with our lawyer.
        </p>
        <div className="l-body">
          <MDXRemote source={doc.body} />
        </div>
      </main>
      <Contact />
      <footer className="l-foot x-label">
        <LegalLinks />
        <span>© 2026 ShilaTeq</span>
      </footer>
    </div>
  );
}
