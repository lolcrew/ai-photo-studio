
async function compressImage(file, maxWidth = 1500, quality = 0.82) {
  if (!file || !file.type.startsWith("image/")) {
    throw new Error("Please select a valid image.");
  }

  const image = await createImageBitmap(file);

  const scale = Math.min(1, maxWidth / image.width);

  const canvas = document.createElement("canvas");

  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);

  const context = canvas.getContext("2d");

  context.drawImage(
    image,
    0,
    0,
    canvas.width,
    canvas.height
  );

  image.close();

  const compressedBlob = await new Promise((resolve, reject) => {
    canvas.toBlob(
      blob => blob ? resolve(blob) : reject(
        new Error("Image compression failed.")
      ),
      "image/jpeg",
      quality
    );
  });

  return compressedBlob;
}
