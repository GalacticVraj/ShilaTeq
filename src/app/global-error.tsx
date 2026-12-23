"use client";

/**
 * Global error boundary (M7 monitoring) — catches failures in the root layout
 * itself, so it must render its own <html>/<body> and can't rely on the app's
 * fonts/chrome. Kept deliberately minimal and self-contained.
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f3f6f2",
          color: "#111715",
          fontFamily: "system-ui, 'Segoe UI', Roboto, sans-serif",
          padding: "2rem",
        }}
      >
        <main style={{ maxWidth: "32rem" }}>
          <h1 style={{ fontSize: "2rem", fontWeight: 700, margin: "0 0 1rem" }}>
            Something went wrong.
          </h1>
          <p
            style={{
              fontSize: "1.0625rem",
              lineHeight: 1.6,
              color: "#4c5a53",
              margin: "0 0 1.5rem",
            }}
          >
            A rare error on our side. Please try again.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              minHeight: "3rem",
              padding: "0.75rem 1.5rem",
              borderRadius: "999px",
              border: "none",
              background: "#ff5238",
              color: "#111715",
              fontSize: "1.0625rem",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Try again
          </button>
          {error.digest ? (
            <p
              style={{
                marginTop: "2rem",
                fontFamily: "monospace",
                fontSize: "0.85rem",
                color: "#4c5a53",
              }}
            >
              Reference: {error.digest}
            </p>
          ) : null}
        </main>
      </body>
    </html>
  );
}
