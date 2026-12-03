/**
 * Compresses and resizes an uploaded image file in the browser
 * so phone/tablet photos upload quickly while remaining crisp.
 */
export async function compressBookCover(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('يرجى اختيار ملف صورة صالح (JPG أو PNG أو WebP).');
  }

  const maxUploadBytes = 15 * 1024 * 1024;
  if (file.size > maxUploadBytes) {
    throw new Error('حجم الصورة كبير جداً. يرجى اختيار صورة أصغر من 15 ميجابايت.');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('تعذرت قراءة ملف الصورة.'));
      }
    };
    reader.onerror = () => reject(new Error('حدث خطأ أثناء قراءة الصورة.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('تعذر تحميل الصورة للمعاينة.'));
    image.src = dataUrl;
  });

  const maxDimension = 960;
  let targetWidth = img.width;
  let targetHeight = img.height;

  if (targetWidth > maxDimension || targetHeight > maxDimension) {
    if (targetWidth >= targetHeight) {
      targetHeight = Math.round((targetHeight * maxDimension) / targetWidth);
      targetWidth = maxDimension;
    } else {
      targetWidth = Math.round((targetWidth * maxDimension) / targetHeight);
      targetHeight = maxDimension;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return dataUrl;
  }

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
  return canvas.toDataURL('image/jpeg', 0.85);
}
