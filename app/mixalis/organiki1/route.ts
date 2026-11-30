import { NextResponse } from "next/server";

// All organic chemistry now lives on one page: /mixalis/organiki.
// The old pages (organiki1, organiki2, organiki3) send the student there.
export function GET(request: Request) {
  return NextResponse.redirect(new URL("/mixalis/organiki", request.url), 307);
}
