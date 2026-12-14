"use server";

import { revalidatePath } from "../../lib/cache/revalidate";
import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";

function requiredText(
  formData: FormData,
  name: string,
) {
  return String(
    formData.get(name) ?? "",
  ).trim();
}

function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

const configuredSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.trim();

const siteUrl = (
  configuredSiteUrl ||
  "https://www.handheldatlas.com"
).replace(/\/+$/, "");

function loginErrorMessage(
  message?: string,
) {
  if (
    message
      ?.toLowerCase()
      .includes("email not confirmed")
  ) {
    return "Confirm your email address before signing in. Check your inbox and spam folder.";
  }

  return "Invalid email or password.";
}

function redirectWithError(
  path: string,
  message: string,
): never {
  redirect(
    `${path}?error=${encodeURIComponent(message)}`,
  );
}

export async function loginUser(
  formData: FormData,
) {
  const email = normalizeEmail(
    requiredText(formData, "email"),
  );

  const password = requiredText(
    formData,
    "password",
  );

  if (!email || !password) {
    redirectWithError(
      "/login",
      "Enter your email and password.",
    );
  }

  const supabase = await createClient();

  const {
    data,
    error,
  } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    redirectWithError(
      "/login",
      loginErrorMessage(error?.message),
    );
  }

  revalidatePath("/", "layout");
  redirect("/admin");
}

export async function logoutUser() {
  const supabase = await createClient();

  await supabase.auth.signOut();

  revalidatePath("/", "layout");
  redirect("/");
}
