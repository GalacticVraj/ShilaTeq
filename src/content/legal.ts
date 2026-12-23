/**
 * Legal content (phase-4/04 §13; M6). Honest, plain-language DRAFTS grounded
 * in what the site and product actually do (Phase-1 facts). NOTHING here is
 * fabricated legal text: every clause that needs a lawyer's or the founder's
 * input carries an inline review marker (a blockquote), and each doc is banner-
 * flagged as a draft pending review. `updated` is the honest authoring date.
 *
 * Unfinished-section convention in bodies: a blockquote beginning "**Being finalised**".
 * Never fill one with an invented company name, address, GSTIN or registration.
 */

export type LegalDoc = {
  slug: string;
  title: string;
  description: string;
  updated: string;
  body: string;
};

const AUTHORED = "2026-12-23";

const ENTITY_NOTE =
  "> **Being finalised** — The company's legal name, registered address and governing law are being finalised with our lawyer and will be added here.";

export const legalDocs: LegalDoc[] = [
  {
    slug: "privacy",
    title: "Privacy Policy",
    description:
      "What information ShilaTeq collects, how it's used, and your choices — in plain language. A draft pending legal review.",
    updated: AUTHORED,
    body: `${ENTITY_NOTE}

This policy explains, in plain language, what information we handle when you use this website and the ShilaTeq product, and the choices you have. We've written it to be read, not to hide behind jargon.

## Who this covers

Two different things are described here, and they collect very different amounts of information:

- **This website** (the pages you're reading) — marketing and informational.
- **The ShilaTeq product** — the software a stone yard uses to run its business.

## Information this website handles

We keep the website deliberately light. As it stands today:

- **No cookies and no analytics.** The site keeps one note in your browser, until you close the tab, so its opening plays only once, and one about whether StoneVision's floor finder loaded.
- **StoneVision's room photo stays on your device.** The demo runs in your browser; the photo is not uploaded to us.
- **When you contact us**, you choose what to send. On WhatsApp, your message and phone number reach us under WhatsApp's own terms and privacy policy; you can also call or email us.

> **Being finalised** — The full list of service providers, with where each stores data, is being finalised and will be added here.

## Information the product handles

When a stone yard uses ShilaTeq, the yard (not us as a visitor-facing site) is the party deciding what business data goes in — stock, orders, customers, workers, payments. That data lives in a managed cloud backend and is **isolated per yard** at the database level, so one yard's data is not accessible to another. Sensitive operations run on protected server functions. Data can be exported by the yard at any time. Questions about a yard's records about you go to that yard; we help it answer.

About the people who sign in to the app (owners, office staff, workers), ShilaTeq itself records the sign-in time, IP address and device, kept for 1 year to keep accounts safe, and which screens are used, per person, kept for 13 months to improve the app.

> **Being finalised** — The agreement between each yard and ShilaTeq (how we process the yard's records, where they are stored, and for how long) is being finalised with our lawyer under India's Digital Personal Data Protection Act.

## How we use information

To reply to you, to run and improve the product for the yards that use it, and to meet legal obligations. We do not sell personal information.

## Your choices and rights

You can contact us to ask what we hold about you, to correct it, or to request deletion, subject to applicable law and any records we must keep (for example, tax invoices). We aim to reply within 30 days.

> **Being finalised** — The name and contact details of our grievance officer, and the full list of your rights and our response times, are being finalised and will be added here.

## Contact

Questions about this policy: reach us through the [contact details](/#contact).`,
  },

  {
    slug: "terms",
    title: "Terms of Service",
    description:
      "The terms for using this website and the ShilaTeq demo — in plain language. A draft pending legal review.",
    updated: AUTHORED,
    body: `${ENTITY_NOTE}

These terms cover your use of this website and the StoneVision demo on it. Use of the ShilaTeq product under a subscription is governed by a separate agreement.

## Using this website

You're welcome to read, try the demo, and share our pages. Please don't misuse the site — no attempting to break, overload, or gain unauthorised access to it, and no scraping for competing commercial use.

## The demo

The StoneVision demo is provided so you can evaluate the product. Its pictures are a preview, not an exact match of the stone or the finished floor. It may change or be unavailable at times.

## Information, not advice

What we write here is general information about our products, not legal, tax, financial or professional advice. The stock, people and prices in our screens belong to a fictional demo yard.

## Intellectual property

The site's content, design, and the ShilaTeq name are ours or our licensors'. You keep anything you own.

> **Being finalised** — Clauses on liability, warranties, termination and changes to these terms are being finalised with our lawyer.

## Governing law

> **Being finalised** — The governing law and how disputes are resolved are being finalised with our lawyer.

## Contact

Questions: see the [contact details](/#contact).`,
  },

  {
    slug: "refund",
    title: "Cancellation and Refund Policy",
    description:
      "Cancelling a ShilaTeq subscription and getting money back. A draft pending review.",
    updated: AUTHORED,
    body: `${ENTITY_NOTE}

## Cancelling

A yard owner can cancel the subscription at any time by writing to us through the [contact details](/#contact). The subscription runs to the end of the period already paid.

## Your records

Cancelling does not delete a yard's records at once. The owner can still download a full copy of them.

## Mistaken payments

A payment charged by mistake (twice, or after cancelling) is refunded in full to the original payment method.

> **Being finalised** — Refunds for a part-used period, free-trial terms, how long records stay available after cancelling, and refund timelines are being finalised and will be added here.`,
  },
];

export function getLegalDoc(slug: string): LegalDoc | undefined {
  return legalDocs.find((d) => d.slug === slug);
}
