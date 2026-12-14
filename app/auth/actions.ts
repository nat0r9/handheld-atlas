"use server";

import { revalidatePath } from "../../lib/cache/revalidate";
import { redirect } from "next/navigation";
import { createClient } from "../../lib/supabase/server";

export async function logoutUser() {
  const supabase = await createClient();

  await supabase.auth.signOut();

  revalidatePath("/", "layout");
  redirect("/");
}
