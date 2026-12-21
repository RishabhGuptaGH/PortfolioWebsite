"use client";

export default function GlobalError({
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
          background: "#05060A",
          color: "#F4F5FA",
          fontFamily: "system-ui, sans-serif",
          padding: "24px",
        }}
      >
        <div
          style={{
            maxWidth: "480px",
            borderRadius: "24px",
            border: "1px solid rgba(255,255,255,0.14)",
            background: "rgba(18,20,32,0.85)",
            padding: "40px",
            textAlign: "center",
          }}
        >
          <h1 style={{ margin: "0 0 12px", fontSize: "28px" }}>Unable to load page</h1>
          <p style={{ margin: "0 0 24px", color: "#BCC1D6", lineHeight: 1.6 }}>
            A critical rendering error occurred. Please retry.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              cursor: "pointer",
              borderRadius: "9999px",
              border: "1px solid rgba(255,255,255,0.25)",
              background: "linear-gradient(90deg, #8B5CF6, #22D3EE)",
              color: "#05060A",
              fontWeight: 600,
              padding: "12px 24px",
              fontSize: "14px",
            }}
          >
            Reload view
          </button>
        </div>
      </body>
    </html>
  );
}
