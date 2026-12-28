import { ImageResponse } from "next/og";

export const size = {
  width: 512,
  height: 512,
};

export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#18181B",
          borderRadius: "112px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "baseline",
            fontSize: 280,
            fontWeight: 900,
            letterSpacing: "-0.06em",
            color: "#FFFFFF",
          }}
        >
          <span>h</span>
          <span style={{ color: "#10B981" }}>.</span>
        </div>
      </div>
    ),
    { ...size }
  );
}
