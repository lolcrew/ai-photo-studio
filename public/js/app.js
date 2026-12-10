
const imageInput = document.getElementById("imageInput");
const preview = document.getElementById("preview");
const statusText = document.getElementById("status");
const removeButton = document.getElementById("removeButton");
const downloadButton = document.getElementById("downloadButton");

let currentImageURL = null;
let currentFileName = "photo";

imageInput.addEventListener("change", async () => {
  const file = imageInput.files[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    statusText.textContent = "Please select an image.";
    return;
  }

  if (file.size > 15 * 1024 * 1024) {
    statusText.textContent = "Image is too large. Maximum size is 15 MB.";
    imageInput.value = "";
    return;
  }

  imageInput.disabled = true;
  removeButton.disabled = true;
  downloadButton.disabled = true;
  statusText.textContent = "Compressing your photo...";

  try {
    const compressedBlob = await compressImage(file, 1500, 0.82);

    if (currentImageURL) {
      URL.revokeObjectURL(currentImageURL);
    }

    currentImageURL = URL.createObjectURL(compressedBlob);
    currentFileName = file.name.replace(/\.[^/.]+$/, "") || "photo";

    const img = document.createElement("img");
    img.alt = "Compressed photo";
    img.src = currentImageURL;

    preview.replaceChildren(img);

    const originalSize = (file.size / 1024 / 1024).toFixed(2);
    const compressedSize = (compressedBlob.size / 1024 / 1024).toFixed(2);

    statusText.textContent =
      `Ready! Original: ${originalSize} MB · Compressed: ${compressedSize} MB`;

    removeButton.disabled = false;
    downloadButton.disabled = false;
  } catch (error) {
    statusText.textContent = error.message || "Image processing failed.";
  } finally {
    imageInput.disabled = false;
  }
});

removeButton.addEventListener("click", () => {
  if (currentImageURL) {
    URL.revokeObjectURL(currentImageURL);
    currentImageURL = null;
  }

  imageInput.value = "";
  preview.textContent = "Your photo will appear here";
  statusText.textContent = "Waiting for an image...";
  removeButton.disabled = true;
  downloadButton.disabled = true;
});

downloadButton.addEventListener("click", () => {
  if (!currentImageURL) return;

  const link = document.createElement("a");
  link.href = currentImageURL;
  link.download = `${currentFileName}-compressed.jpg`;
  link.click();
});
