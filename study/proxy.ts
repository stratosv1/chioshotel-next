import { NextResponse, type NextRequest } from "next/server";

// Κάθε υποτομέας δείχνει μόνο τον δικό του χώρο:
//   mixalis.chioshotel.gr → /mixalis/...
//   sideris.chioshotel.gr → /sideris/...
// Η ρίζα (/) πηγαίνει στην αρχική του χώρου. Ο άλλος χώρος δεν είναι προσβάσιμος.
const SPACES = ["mixalis", "sideris"] as const;
type Space = (typeof SPACES)[number];

function spaceForHost(host: string): Space | null {
  const name = host.split(":")[0]?.toLowerCase() ?? "";
  for (const space of SPACES) {
    if (name === `${space}.chioshotel.gr` || name.startsWith(`${space}.`)) return space;
  }
  return null; // vercel.app / localhost: και οι δύο χώροι, για έλεγχο
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const space = spaceForHost(request.headers.get("host") ?? "");

  if (pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = space ? `/${space}/` : "/mixalis/";
    return NextResponse.redirect(url, 307);
  }

  if (space) {
    const other = SPACES.find((s) => s !== space && (pathname === `/${s}` || pathname.startsWith(`/${s}/`)));
    if (other) {
      const url = request.nextUrl.clone();
      url.pathname = `/${space}/`;
      return NextResponse.redirect(url, 307);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/|favicon.ico).*)"],
};
