import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 40,
          background: "#18181B",
          color: "#FFFFFF",
          fontFamily: "system-ui, -apple-system, sans-serif",
          fontSize: 98,
          fontWeight: 900,
          letterSpacing: "-0.06em",
        }}
      >
        <span>h</span>
        <span style={{ color: "#10B981" }}>.</span>
      </div>
    ),
    { ...size }
  );
}
