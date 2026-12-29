import { ImageResponse } from "next/og";

export const alt =
  "Helvetecha Indonesia — Berhenti Mencari Sistem yang Tepat. Mulailah Membuatnya.";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          background:
            "linear-gradient(155deg, #F9F9F8 0%, #F4F4F2 55%, #EAEAE6 100%)",
          color: "#18181B",
          fontFamily: "system-ui, -apple-system, sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              fontSize: 40,
              fontWeight: 800,
              letterSpacing: "-0.04em",
            }}
          >
            <span>helve</span>
            <span style={{ color: "#059669" }}>techa</span>
            <span>.</span>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 22px",
              borderRadius: 999,
              background: "#ECFDF5",
              border: "1px solid #A7F3D0",
              color: "#047857",
              fontSize: 18,
              fontWeight: 700,
              letterSpacing: "0.12em",
            }}
          >
            BORN PERFECTED · INDONESIA
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 18,
            maxWidth: 980,
          }}
        >
          <div
            style={{
              fontSize: 32,
              fontWeight: 400,
              color: "#52525B",
              letterSpacing: "-0.02em",
            }}
          >
            Berhenti Mencari Sistem yang Tepat.
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 78,
              fontWeight: 900,
              lineHeight: 1.02,
              letterSpacing: "-0.045em",
            }}
          >
            <span>Mulailah&nbsp;</span>
            <span style={{ color: "#059669" }}>Membuatnya.</span>
          </div>
          <div
            style={{
              fontSize: 24,
              lineHeight: 1.45,
              color: "#52525B",
              maxWidth: 900,
              marginTop: 6,
            }}
          >
            Konsultan bisnis &amp; rekayasa sistem digital khusus yang mengikuti
            alur operasional unik perusahaan Anda — Safron, Anise, Clove,
            Kardamom, dan Cinnamon.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 24,
            borderTop: "1px solid #D4D4D8",
            fontSize: 20,
            color: "#52525B",
          }}
        >
          <span style={{ fontWeight: 700, color: "#18181B" }}>
            PT Helvetecha Digital Solusi
          </span>
          <span style={{ color: "#047857", fontWeight: 700 }}>
            helvetecha.tech
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
