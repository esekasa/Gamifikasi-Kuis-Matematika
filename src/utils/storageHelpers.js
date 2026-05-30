export const extractStorageInfo = (url) => {
  if (!url || !url.includes('/storage/v1/object/public/')) return null;
  const parts = url.split('/storage/v1/object/public/')[1].split('/');
  const bucket = parts[0];
  const path = parts.slice(1).join('/');
  return { bucket, path };
};

export const getFileNameFromUrl = (url) => {
  if (!url) return '';
  try {
    const decodedUrl = decodeURIComponent(url);
    const parts = decodedUrl.split('/');
    const fullName = parts[parts.length - 1];
    const match = fullName.match(/^\d+_(.+)$/);
    return match ? match[1] : fullName;
  } catch (e) {
    const parts = url.split('/');
    const fullName = parts[parts.length - 1];
    const match = fullName.match(/^\d+_(.+)$/);
    return match ? match[1] : fullName;
  }
};
