import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";

import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

/**
 * Returns the authenticated user, or `null` if there is no valid session.
 * `getUser()` revalidates the session with the Supabase Auth server, so it is
 * safe to trust the result for authorization (unlike reading the cookie alone).
 *
 * Memoized per-request with React `cache` to avoid duplicate calls during a
 * single render pass.
 */
export const getUser = cache(async (): Promise<User | null> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user ?? null;
});

/**
 * Server-side guard for protected routes. Redirects to `/login` when the
 * request is unauthenticated; otherwise returns the user.
 */
export async function requireUser(): Promise<User> {
  const user = await getUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

/**
 * Returns the authenticated user's profile, or `null` when unauthenticated.
 */
export const getProfile = cache(async (): Promise<Profile | null> => {
  const user = await getUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return data;
});

/**
 * Server-side guard for admin routes. Redirects unauthenticated users to
 * `/login` and non-admin users to `/dashboard`.
 */
export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  const profile = await getProfile();

  if (profile?.role !== "admin") {
    redirect("/dashboard");
  }

  return user;
}
