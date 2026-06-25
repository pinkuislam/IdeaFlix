"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export type AuthState =
  | {
      error?: string;
      message?: string;
      fieldErrors?: {
        email?: string;
        password?: string;
      };
    }
  | undefined;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readCredentials(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  return { email, password };
}

function validate(email: string, password: string, minPassword = 1) {
  const fieldErrors: NonNullable<AuthState>["fieldErrors"] = {};
  if (!EMAIL_RE.test(email)) {
    fieldErrors.email = "Please enter a valid email address.";
  }
  if (password.length < minPassword) {
    fieldErrors.password =
      minPassword > 1
        ? `Password must be at least ${minPassword} characters.`
        : "Please enter your password.";
  }
  return Object.keys(fieldErrors).length > 0 ? fieldErrors : null;
}

export async function login(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const { email, password } = readCredentials(formData);

  const fieldErrors = validate(email, password);
  if (fieldErrors) {
    return { fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signup(
  _prevState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const { email, password } = readCredentials(formData);

  const fieldErrors = validate(email, password, 6);
  if (fieldErrors) {
    return { fieldErrors };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password });

  if (error) {
    return { error: error.message };
  }

  // When email confirmation is enabled, no session is returned and the user
  // must verify via the link sent to their inbox.
  if (!data.session) {
    return {
      message:
        "Account created. Check your email for a confirmation link to finish signing in.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function logout(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();

  revalidatePath("/", "layout");
  redirect("/login");
}
