'use server';

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createChildSchema } from "@/lib/validations";

type CreateChildInput = {
  name: string;
  date_of_birth?: string | null;
  photo_url?: string | null;
  notes?: string | null;
};

export async function createChildAction(input: CreateChildInput) {
  const parsed = createChildSchema.safeParse({
    ...input,
    // Ensure empty strings become undefined for validation
    date_of_birth: input.date_of_birth?.trim()
      ? input.date_of_birth
      : undefined,
    photo_url: input.photo_url?.trim() ? input.photo_url : undefined,
    notes: input.notes?.trim() ? input.notes : undefined,
  });

  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.flatten().fieldErrors,
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    return {
      success: false as const,
      error: {
        form: [userError.message],
      },
    };
  }

  if (!user) {
    return {
      success: false as const,
      error: {
        form: ["Not authenticated"],
      },
    };
  }

  const payload = {
    name: parsed.data.name,
    date_of_birth: parsed.data.date_of_birth ?? null,
    photo_url: parsed.data.photo_url ?? null,
    notes: parsed.data.notes ?? null,
    owner_id: user.id,
  };

  const admin = createAdminClient();

  const { data: child, error } = await admin
    .from("children")
    .insert(payload)
    .select("id, name, date_of_birth, notes, owner_id, created_at")
    .single();

  if (error) {
    return {
      success: false as const,
      error: {
        form: [error.message],
      },
    };
  }

  revalidatePath("/app");

  return {
    success: true as const,
    child,
  };
}
