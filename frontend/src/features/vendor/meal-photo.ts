import { supabase } from '../auth/supabase';

// Phone photos are very big, so we shrink them before uploading
async function shrink(file: File): Promise<Blob> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1000 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Could not read the photo'))),
      'image/jpeg',
      0.82,
    ),
  );
}

// Saves the photo in the seller's own folder and returns its web address
export async function uploadMealPhoto(userId: string, file: File): Promise<string> {
  if (!supabase) throw new Error('Supabase is not set up');
  const path = `${userId}/${crypto.randomUUID()}.jpg`;
  const bucket = supabase.storage.from('meal-images');
  const { error } = await bucket.upload(path, await shrink(file), {
    contentType: 'image/jpeg',
  });
  if (error) throw new Error(`Photo upload failed: ${error.message}`);
  return bucket.getPublicUrl(path).data.publicUrl;
}