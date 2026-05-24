import { getIronSession } from "iron-session";
import { cookies } from "next/headers";

const sessionOptions = {
  password: process.env.SESSION_PASSWORD || "fallback-dev-only-secret-key-min-32-chars-long-please",
  cookieName: "lemnecolea_admin",
  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  },
};

export async function getSession() {
  const cookieStore = await cookies();
  return getIronSession(cookieStore, sessionOptions);
}

export async function isAuthenticated() {
  const session = await getSession();
  return Boolean(session?.isAdmin);
}

export { sessionOptions };
