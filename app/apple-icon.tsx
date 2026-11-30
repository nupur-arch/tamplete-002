import {ImageResponse} from "next/og";

export const size = {width: 180, height: 180};
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#28301C",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 36,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            width: 96,
          }}
        >
          <div style={{height: 18, background: "#D2CF9A", width: "100%"}}/>
          <div style={{display: "flex", gap: 10}}>
            <div style={{height: 70, background: "#FFFFFF", width: 36}}/>
            <div style={{display: "flex", flexDirection: "column", gap: 10}}>
              <div style={{height: 30, width: 50, background: "#9A7E3B"}}/>
              <div style={{height: 30, width: 50, background: "#9A7E3B"}}/>
            </div>
          </div>
        </div>
      </div>
    ),
    {...size},
  );
}
