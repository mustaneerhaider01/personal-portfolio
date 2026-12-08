import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

type Props = {
  eyebrow: string;
  title: string;
  subtitle: string;
  footer: string;
  imageUrl?: string;
};

/** Shared Open Graph card layout for the home, project and service pages. */
export function renderOgImage({ eyebrow, title, subtitle, footer, imageUrl }: Props) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "#0d0d0f",
        color: "#f1ede6",
        fontFamily: "sans-serif",
        position: "relative",
      }}
    >
      <div
        style={{
          position: "absolute",
          right: -160,
          top: -160,
          width: 720,
          height: 720,
          borderRadius: 9999,
          background:
            "radial-gradient(circle at 35% 30%, #ffcf6b 0%, #ff7a1a 25%, rgba(58,22,6,0.9) 55%, rgba(13,13,15,0) 72%)",
          display: "flex",
        }}
      />
      {imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element -- rendered by ImageResponse, not the browser
        <img
          src={imageUrl}
          alt=""
          width={560}
          height={350}
          style={{
            position: "absolute",
            right: 56,
            bottom: 56,
            borderRadius: 24,
            border: "1px solid rgba(255,255,255,0.16)",
            objectFit: "cover",
            objectPosition: "top",
          }}
        />
      )}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          width: "100%",
        }}
      >
        <div style={{ display: "flex", fontSize: 22, letterSpacing: 4, color: "#ffb020", textTransform: "uppercase" }}>
          {eyebrow}
        </div>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: imageUrl ? 520 : 900 }}>
          <div style={{ fontSize: imageUrl ? 64 : 92, fontWeight: 800, lineHeight: 1, letterSpacing: -3 }}>{title}</div>
          <div style={{ marginTop: 28, fontSize: 30, color: "#a3a19b", lineHeight: 1.3 }}>{subtitle}</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 22, color: "#a3a19b" }}>
          <div style={{ width: 14, height: 14, borderRadius: 9999, background: "#7ee2a8", display: "flex" }} />
          {footer}
        </div>
      </div>
    </div>,
    OG_SIZE,
  );
}
