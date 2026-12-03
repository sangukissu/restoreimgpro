import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import MyMediaClient from "@/components/my-media-client";
import { getDashboardIdentity } from "@/lib/auth/dashboard-identity";

export default async function MyMediaPage({
  searchParams,
}: {
  searchParams: Promise<{ payment?: string }>
}) {
  const supabase = await createClient();

  const user = await getDashboardIdentity();
  if (!user) {
    redirect("/login");
  }

  // Fetch user credits from user_profiles
  const { data: profile } = await supabase
    .from("user_profiles")
    .select("credits")
    .eq("user_id", user.id)
    .single();

  const credits = profile?.credits || 0;

  // Fetch user's generated videos
  const { data: videos } = await supabase
    .from("video_generations")
    .select("id, video_url, preset_name, created_at, status")
    .eq("user_id", user.id)
    .is("deleted_by_customer_at", null)
    .order("created_at", { ascending: false });

  // Fetch Nostalgic Hug videos
  const { data: nostalgicVideos } = await supabase
    .from("nostalgic_hug_generations")
    .select("id, video_url, created_at, status")
    .eq("user_id", user.id)
    .is("deleted_by_customer_at", null)
    .order("created_at", { ascending: false });

  // Fetch Image Restorations — only completed rows with a real output URL.
  // Failed jobs are auto-refunded server-side and must never appear in /my-media.
  const { data: restoredImages } = await supabase
    .from("image_restorations")
    .select("id, restored_image_url, created_at, status")
    .eq("user_id", user.id)
    .is("deleted_by_customer_at", null)
    .eq("status", "completed")
    .not("restored_image_url", "is", null)
    .order("created_at", { ascending: false });

  // Family Portraits, with any still being made (they render in the background and show "Still being made" until
  // they're done; the gallery checks on them through /api/family-portrait/status).
  const { data: familyPortraits } = await supabase
    .from("family_portraits")
    .select("id, composed_image_url, created_at, status, fixed_from_id")
    .eq("user_id", user.id)
    .is("deleted_by_customer_at", null)
    .in("status", ["completed", "processing"])
    .order("created_at", { ascending: false });

  // Fetch Add Person generations
  const { data: addPersonImages } = await supabase
    .from("add_person_generations")
    .select("id, composed_image_url, created_at, status")
    .eq("user_id", user.id)
    .is("deleted_by_customer_at", null)
    .eq("status", "completed")
    .order("created_at", { ascending: false });

  // Fetch Remove Person/Object generations
  const { data: removePersonImages } = await supabase
    .from("remove_person_generations")
    .select("id, result_image_url, created_at, status")
    .eq("user_id", user.id)
    .is("deleted_by_customer_at", null)
    .eq("status", "completed")
    .order("created_at", { ascending: false });

  // Santa Camera clips (MP4 videos)
  const { data: santaClips } = await supabase
    .from("santa_camera_generations")
    .select("id, result_gif_url, created_at, status")
    .eq("user_id", user.id)
    .is("deleted_by_customer_at", null)
    .eq("status", "completed")
    .order("created_at", { ascending: false });

  // Combine and sort videos
  const allVideos = [
    ...(videos || []).map((v: any) => ({ ...v, type: 'animation' })),
    ...(nostalgicVideos || []).map((v: any) => ({ ...v, preset_name: 'Nostalgic Hug', type: 'nostalgic-hug' })),
    ...(santaClips || []).filter((v: any) => v.result_gif_url?.endsWith('.mp4')).map((v: any) => ({ id: v.id, video_url: v.result_gif_url, created_at: v.created_at, status: v.status, preset_name: 'Santa Camera', type: 'santa-camera' }))
  ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  // Combine and sort images
  const allImages = [
    ...(restoredImages || []).map((img: any) => ({
      id: img.id,
      url: img.restored_image_url,
      created_at: img.created_at,
      status: img.status || 'completed',
      type: 'restoration',
      title: 'Restored Photo'
    })),
    ...(familyPortraits || []).map((img: any) => ({
      id: img.id,
      url: img.composed_image_url,
      created_at: img.created_at,
      status: img.status || 'completed',
      type: 'family-portrait',
      // A touch-up is saved as a portrait of its own, next to the one it was made from.
      title: img.fixed_from_id ? 'Touched-up portrait' : 'Family Portrait'
    })),
    ...(addPersonImages || []).map((img: any) => ({
      id: img.id,
      url: img.composed_image_url,
      created_at: img.created_at,
      status: img.status || 'completed',
      type: 'add-person',
      title: 'Added Person Photo'
    })),
    ...(removePersonImages || []).map((img: any) => ({
      id: img.id,
      url: img.result_image_url,
      created_at: img.created_at,
      status: img.status || 'completed',
      type: 'remove-person',
      title: 'Removed Object Photo'
    }))
  ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const resolvedSearchParams = await searchParams;
  const isPaymentSuccess = resolvedSearchParams.payment === "success";

  return (
    <MyMediaClient
      user={{ email: user.email, id: user.id }}
      initialCredits={credits}
      isPaymentSuccess={isPaymentSuccess}
      videos={allVideos}
      images={allImages}
    />
  );
}
