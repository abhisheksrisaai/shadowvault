import { supabase } from "./supabase";

export type VaultItemType =
  | "password"
  | "apikey"
  | "creditcard"
  | "note"
  | "personal";

export interface VaultItem {
  id: string;
  user_id: string;
  type: VaultItemType;
  name: string;
  data: Record<string, string>;
  favorite: boolean;
  created_at: string;
  updated_at: string;
}

export type VaultItemInput = Pick<VaultItem, "user_id" | "type" | "name" | "data" | "favorite">;

function handleError(err: unknown): never {
  const msg = err instanceof Error ? err.message : String(err);
  throw new Error(msg);
}

export async function listVaultItems(
  userId: string,
  type?: VaultItemType,
): Promise<VaultItem[]> {
  if (!supabase) throw new Error("Supabase not configured");
  try {
    let query = supabase
      .from("vault_items")
      .select("*")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });

    if (type) query = query.eq("type", type);

    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []) as VaultItem[];
  } catch (err) {
    handleError(err);
  }
}

export async function getVaultItem(id: string): Promise<VaultItem | null> {
  if (!supabase) throw new Error("Supabase not configured");
  try {
    const { data, error } = await supabase
      .from("vault_items")
      .select("*")
      .eq("id", id)
      .single();
    if (error) {
      if (error.code === "PGRST116") return null;
      throw error;
    }
    return data as VaultItem;
  } catch (err) {
    handleError(err);
  }
}

export async function createVaultItem(input: VaultItemInput): Promise<string> {
  if (!supabase) throw new Error("Supabase not configured");
  try {
    const { data, error } = await supabase
      .from("vault_items")
      .insert({
        user_id: input.user_id,
        type: input.type,
        name: input.name,
        data: input.data,
        favorite: input.favorite ?? false,
      })
      .select("id")
      .single();

    if (error) throw error;
    return data.id;
  } catch (err) {
    handleError(err);
  }
}

export async function updateVaultItem(
  id: string,
  updates: Partial<Pick<VaultItem, "name" | "data" | "favorite">>,
): Promise<void> {
  if (!supabase) throw new Error("Supabase not configured");
  try {
    const { error } = await supabase
      .from("vault_items")
      .update(updates)
      .eq("id", id);

    if (error) throw error;
  } catch (err) {
    handleError(err);
  }
}

export async function deleteVaultItem(id: string): Promise<void> {
  if (!supabase) throw new Error("Supabase not configured");
  try {
    const { error } = await supabase.from("vault_items").delete().eq("id", id);
    if (error) throw error;
  } catch (err) {
    handleError(err);
  }
}
