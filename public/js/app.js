
const imageInput = document.getElementById("imageInput");
const preview = document.getElementById("preview");
const statusText = document.getElementById("status");
const removeButton = document.getElementById("removeButton");
const downloadButton = document.getElementById("downloadButton");
const removeBackgroundButton = document.getElementById("removeBackgroundButton");

let currentImageURL = null;
let currentImageBlob = null;
let currentFileName = "photo";
let currentExtension = "jpg";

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
  removeBackgroundButton.disabled = true;

  statusText.textContent = "Compressing your photo...";

  try {
    const compressedBlob = await compressImage(file, 1500, 0.82);

    if (currentImageURL) {
      URL.revokeObjectURL(currentImageURL);
    }

    currentImageBlob = compressedBlob;
    currentImageURL = URL.createObjectURL(compressedBlob);
    currentFileName = file.name.replace(/\.[^/.]+$/, "") || "photo";
    currentExtension = "jpg";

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
    removeBackgroundButton.disabled = compressedBlob.size > 3 * 1024 * 1024;

    if (removeBackgroundButton.disabled) {
      statusText.textContent += " · Image exceeds the 3 MB AI upload limit.";
    }

  } catch (error) {
    statusText.textContent = error.message || "Image processing failed.";
  } finally {
    imageInput.disabled = false;
  }
});

removeBackgroundButton.addEventListener("click", async () => {
  if (!currentImageBlob) return;

  if (currentImageBlob.size > 3 * 1024 * 1024) {
    statusText.textContent = "Image exceeds the 3 MB limit.";
    return;
  }

  removeBackgroundButton.disabled = true;
  removeButton.disabled = true;
  downloadButton.disabled = true;

  statusText.textContent = "Removing background with Photoroom...";

  try {
    const response = await fetch("/api/remove-background", {
      method: "POST",
      headers: {
        "Content-Type": "image/jpeg"
      },
      body: currentImageBlob
    });

    if (!response.ok) {
      let message = "Background removal failed.";

      try {
        const error = await response.json();
        message = error.message || message;
        if (error.providerStatus) {
          message += ` (Provider status: ${error.providerStatus})`;
        }
      } catch (_) {}

      throw new Error(message);
    }

    const resultBlob = await response.blob();

    if (!resultBlob.type.includes("image")) {
      throw new Error("The server returned an invalid image.");
    }

    if (currentImageURL) {
      URL.revokeObjectURL(currentImageURL);
    }

    currentImageURL = URL.createObjectURL(resultBlob);
    currentExtension = "png";

    const img = document.createElement("img");
    img.alt = "Background removed photo";
    img.src = currentImageURL;

    preview.replaceChildren(img);

    statusText.textContent =
      "Background removed successfully! Sandbox results may contain a watermark.";

  } catch (error) {
    statusText.textContent = error.message || "Something went wrong.";
  } finally {
    removeButton.disabled = false;
    downloadButton.disabled = false;
    removeBackgroundButton.disabled = false;
  }
});

removeButton.addEventListener("click", () => {
  if (currentImageURL) {
    URL.revokeObjectURL(currentImageURL);
    currentImageURL = null;
  }

  currentImageBlob = null;
  imageInput.value = "";
  preview.textContent = "Your photo will appear here";
  statusText.textContent = "Waiting for an image...";

  removeButton.disabled = true;
  downloadButton.disabled = true;
  removeBackgroundButton.disabled = true;
});

downloadButton.addEventListener("click", () => {
  if (!currentImageURL) return;

  const link = document.createElement("a");
  link.href = currentImageURL;
  link.download = `${currentFileName}-edited.${currentExtension}`;
  link.click();
});
