"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  DEFAULT_CATEGORY_COLOR,
  hasErrors,
  slugify,
  validateCategoryInput,
} from "./helpers";

export type ActionResult =
  | { ok: true }
  | { ok: false; error: string; fields?: { name?: string; color?: string } };

/** Crea una categoría a partir del formulario del modal. */
export async function createCategory(
  formData: FormData,
): Promise<ActionResult> {
  const name = String(formData.get("name") ?? "");
  const color = String(formData.get("color") ?? DEFAULT_CATEGORY_COLOR);

  const errors = validateCategoryInput({ name, color });
  if (hasErrors(errors)) {
    return { ok: false, error: "Datos no válidos.", fields: errors };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("categories").insert({
    name: name.trim(),
    slug: slugify(name),
    color,
  });

  if (error) {
    if (error.code === "23505") {
      return { ok: false, error: "Ya existe una categoría con ese nombre." };
    }
    return { ok: false, error: error.message };
  }

  revalidatePath("/app");
  return { ok: true };
}

/** Actualiza el nombre y/o color de una categoría. */
export async function updateCategory(
  id: string,
  formData: FormData,
): Promise<ActionResult> {
  const name = String(formData.get("name") ?? "");
  const color = String(formData.get("color") ?? DEFAULT_CATEGORY_COLOR);

  const errors = validateCategoryInput({ name, color });
  if (hasErrors(errors)) {
    return { ok: false, error: "Datos no válidos.", fields: errors };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("categories")
    .update({ name: name.trim(), slug: slugify(name), color })
    .eq("id", id);

  if (error) {
    if (error.code === "23505") {
      return { ok: false, error: "Ya existe una categoría con ese nombre." };
    }
    return { ok: false, error: error.message };
  }

  revalidatePath("/app");
  return { ok: true };
}

/** Elimina una categoría. Los bookmarks asociados quedan sin categoría. */
export async function deleteCategory(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/app");
  return { ok: true };
}
