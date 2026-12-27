import { supabase } from "./supabase";

/**
 * Uploads a file to Supabase Storage bucket 'cms-media'
 * @param file The file to upload
 * @returns The public URL of the uploaded asset
 */
export async function uploadProjectImage(file: File): Promise<string> {
  const fileExt = file.name.split(".").pop() || "png";
  const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;
  const filePath = `images/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from("cms-media")
    .upload(filePath, file);

  if (uploadError) {
    throw new Error(`Upload failed: ${uploadError.message}`);
  }

  const { data } = supabase.storage
    .from("cms-media")
    .getPublicUrl(filePath);

  if (!data.publicUrl) {
    throw new Error("Could not get public URL for the uploaded asset");
  }

  return data.publicUrl;
}
