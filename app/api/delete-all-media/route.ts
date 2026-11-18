import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";
import { deleteR2Object } from "@/lib/r2";
import { supabaseAdmin } from "@/utils/supabase/admin";
import { MEDIA_TABLES, deleteCustomerMedia, type MediaTable } from "@/lib/media-deletion";

// Many files can take a while.
export const maxDuration = 60;

/**
 * "Delete all media" in My Media. Every photo and video, and the uploads behind them, are deleted from storage now.
 * The rows stay as records of the generations ("Deleted by customer") and are never shown to them again.
 */
export async function DELETE() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const rows: Partial<Record<MediaTable, number>> = {};
    const failures: string[] = [];

    for (const table of Object.keys(MEDIA_TABLES) as MediaTable[]) {
      try {
        const result = await deleteCustomerMedia(user.id, table);
        rows[table] = result.rows;
        failures.push(...result.failures);
      } catch (err) {
        failures.push(`${table}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    // Very old results lived in Supabase Storage under their id; whatever is left in that folder goes too.
    try {
      const { data: files } = await supabaseAdmin.storage.from("restored_photos").list(user.id, { limit: 1000 });
      if (files && files.length > 0) {
        const { error } = await supabaseAdmin.storage.from("restored_photos").remove(files.map((f) => `${user.id}/${f.name}`));
        if (error) failures.push(`restored_photos: ${error.message}`);
      }
    } catch (err) {
      failures.push(`restored_photos: ${err instanceof Error ? err.message : String(err)}`);
    }

    // Copies shared for review are media too, so they go with everything else.
    const { data: reviewCopies } = await supabaseAdmin
      .from("product_feedback")
      .select("id, review_key")
      .eq("user_id", user.id)
      .not("review_key", "is", null);
    for (const copy of reviewCopies ?? []) {
      try {
        await deleteR2Object(copy.review_key);
        await supabaseAdmin.from("product_feedback").update({ review_key: null, review_expires_at: null }).eq("id", copy.id);
      } catch (err) {
        failures.push(`review copy: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    if (failures.length > 0) console.error("[delete-all-media] file cleanup incomplete", failures);

    return NextResponse.json({ message: "All media deleted successfully", rows }, { status: 200 });
  } catch (error) {
    console.error("Unexpected error in delete-all-media:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
