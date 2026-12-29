import { supabase } from '../auth/supabase';

// Shrinks the phone photo, saves it in the rider's own folder and returns its address
export async function uploadRiderPhoto(userId: string, file: File): Promise<string> {
  if (!supabase) throw new Error('Supabase is not set up');
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 600 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error('Could not read the photo'))),
      'image/jpeg',
      0.82,
    ),
  );
  const path = `${userId}/${crypto.randomUUID()}.jpg`;
  const bucket = supabase.storage.from('rider-photos');
  const { error } = await bucket.upload(path, blob, { contentType: 'image/jpeg' });
  if (error) throw new Error(`Photo upload failed: ${error.message}`);
  return bucket.getPublicUrl(path).data.publicUrl;
}
