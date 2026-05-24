"use server";

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

const attempts = new Map();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

function checkRate(key) {
  const now = Date.now();
  const entry = attempts.get(key);
  if (!entry || now - entry.first > WINDOW_MS) {
    attempts.set(key, { count: 1, first: now });
    return true;
  }
  entry.count += 1;
  return entry.count <= MAX_ATTEMPTS;
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) return false;
  let res = 0;
  for (let i = 0; i < a.length; i++) {
    res |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return res === 0;
}

export async function loginAction(prevState, formData) {
  const username = String(formData.get("username") || "").trim();
  const password = String(formData.get("password") || "");
  const from = String(formData.get("from") || "/admin");

  if (!username || !password) {
    return { error: "Completați ambele câmpuri." };
  }

  if (!checkRate(username)) {
    return { error: "Prea multe încercări. Reveniți peste 15 minute." };
  }

  const expectedUser = process.env.ADMIN_USERNAME || "admin";
  const expectedPass = process.env.ADMIN_PASSWORD;

  if (!expectedPass) {
    return { error: "Server neconfigurat: lipsește ADMIN_PASSWORD." };
  }

  const userOk = timingSafeEqual(username, expectedUser);
  const passOk = timingSafeEqual(password, expectedPass);

  if (!userOk || !passOk) {
    return { error: "Credențiale invalide." };
  }

  const session = await getSession();
  session.isAdmin = true;
  session.username = username;
  await session.save();

  const safeRedirect = from.startsWith("/admin") ? from : "/admin";
  redirect(safeRedirect);
}

export async function logoutAction() {
  const session = await getSession();
  session.destroy();
  redirect("/admin/login");
}
