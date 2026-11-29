import supabase from '../config/supabase.js';

const BUCKET_NAME = 'receipts';

// 1. Generate a temporary signed upload URL for the client to PUT the file directly
async function createSignedUploadUrl(filePath) {
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUploadUrl(filePath);

  if (error) {
    throw new Error('Failed to generate upload URL: ' + error.message);
  }

  return data; // contains { signedUrl, token, path }
}

// 2. Check if a file actually exists inside the bucket
async function fileExists(filePath) {
  // Split path into folder and filename: e.g. "1/4/random.png" -> folder: "1/4", file: "random.png"
  const parts = filePath.split('/');
  const fileName = parts.pop();
  const folder = parts.join('/');

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .list(folder, { search: fileName });

  if (error || !data) {
    return false;
  }

  return data.some(item => item.name === fileName);
}

// 3. Delete a file from the bucket (used when replacing an old receipt)
async function deleteFile(filePath) {
  if (!filePath) return;
  const { error } = await supabase.storage
    .from(BUCKET_NAME)
    .remove([filePath]);

  if (error) {
    console.error('Failed to delete old file from storage:', error.message);
  }
}

// 4. Generate a temporary signed download URL (valid for specified seconds)
async function createSignedDownloadUrl(filePath, expiresInSeconds = 60) {
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(filePath, expiresInSeconds);

  if (error) {
    throw new Error('Failed to generate download URL: ' + error.message);
  }

  return data.signedUrl;
}

export {
  createSignedUploadUrl,
  fileExists,
  deleteFile,
  createSignedDownloadUrl
};
