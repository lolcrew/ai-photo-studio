
const imageInput = document.getElementById("imageInput");
const preview = document.getElementById("preview");
const statusText = document.getElementById("status");
const removeButton = document.getElementById("removeButton");
const downloadButton = document.getElementById("downloadButton");

let currentImageURL = null;
let currentFileName = "photo";

imageInput.addEventListener("change", () => {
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

  if (currentImageURL) {
    URL.revokeObjectURL(currentImageURL);
  }

  currentImageURL = URL.createObjectURL(file);
  currentFileName = file.name.replace(/\.[^/.]+$/, "") || "photo";

  const img = document.createElement("img");
  img.alt = "Selected photo";
  img.src = currentImageURL;

  preview.replaceChildren(img);

  statusText.textContent =
    `Photo loaded: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`;

  removeButton.disabled = false;
  downloadButton.disabled = false;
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
  link.download = currentFileName;
  link.click();
});
