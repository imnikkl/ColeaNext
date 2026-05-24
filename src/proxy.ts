import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getIronSession } from "iron-session";

interface SessionData {
  isAdmin?: boolean;
  username?: string;
}

const sessionOptions = {
  password:
    process.env.SESSION_PASSWORD ||
    "fallback-dev-only-secret-key-min-32-chars-long-please",
  cookieName: "lemnecolea_admin",
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
  },
};

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const res = NextResponse.next();

  const session = await getIronSession<SessionData>(
    request,
    res,
    sessionOptions,
  );

  const isLoginPage = pathname === "/admin/login";

  if (!session.isAdmin && !isLoginPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("from", pathname);
    return NextResponse.redirect(url);
  }

  if (session.isAdmin && isLoginPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return res;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
