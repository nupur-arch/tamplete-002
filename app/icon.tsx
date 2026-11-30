import {ImageResponse} from "next/og";

export const size = {width: 32, height: 32};
export const contentType = "image/png";

export default function Icon() {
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
          borderRadius: 8,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            width: 18,
          }}
        >
          <div style={{height: 4, background: "#D2CF9A", width: "100%"}}/>
          <div style={{display: "flex", gap: 2}}>
            <div style={{height: 14, background: "#FFFFFF", width: 7}}/>
            <div style={{display: "flex", flexDirection: "column", gap: 2}}>
              <div style={{height: 6, width: 9, background: "#9A7E3B"}}/>
              <div style={{height: 6, width: 9, background: "#9A7E3B"}}/>
            </div>
          </div>
        </div>
      </div>
    ),
    {...size},
  );
}
