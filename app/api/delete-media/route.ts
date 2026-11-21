import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { deleteCustomerMedia, type MediaTable } from "@/lib/media-deletion";

const imageSources: Record<string, MediaTable> = {
  restoration: "image_restorations",
  "family-portrait": "family_portraits",
  "add-person": "add_person_generations",
  "remove-person": "remove_person_generations",
  "santa-camera": "santa_camera_generations",
};

/**
 * "Delete this photo" in My Media. The photo and the customer's own upload behind it are deleted from storage now;
 * the row stays as a record of the generation ("Deleted by customer") and is never shown to them again.
 */
export async function DELETE(req: NextRequest) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const id = typeof body?.id === "string" ? body.id : "";
    const table = typeof body?.sourceType === "string" ? imageSources[body.sourceType] : undefined;

    if (!id || !table) {
      return NextResponse.json({ error: "Invalid media item" }, { status: 400 });
    }

    // Their own session decides whether this is theirs.
    const { data: record, error: fetchError } = await supabase
      .from(table)
      .select("id")
      .eq("id", id)
      .eq("user_id", user.id)
      .is("deleted_by_customer_at", null)
      .maybeSingle();

    if (fetchError || !record) {
      return NextResponse.json({ error: "Media item not found" }, { status: 404 });
    }

    const { failures } = await deleteCustomerMedia(user.id, table, [id]);
    if (failures.length > 0) {
      // Hidden from them already; the file that failed keeps its link so it can be cleaned up.
      console.error("[delete-media] file cleanup incomplete", { id, failures });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Unexpected error deleting media item:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to delete media item" },
      { status: 500 },
    );
  }
}
