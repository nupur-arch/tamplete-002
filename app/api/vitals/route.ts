import {NextResponse} from "next/server";

export async function POST() {
  // Accept beacons; wire to analytics later if needed.
  return new NextResponse(null, {status: 204});
}
