const uploadFileModal = document.querySelector("#upload");
const openUploadBtn = document.querySelector("#open-upload");
const closeUploadBtn = document.querySelector("#close-upload");

if (uploadFileModal.dataset.open === "true") {
  uploadFileModal.showModal();
}

openUploadBtn.addEventListener("click", () => {
  uploadFileModal.showModal();
});

closeUploadBtn.addEventListener("click", () => {
  uploadFileModal.close();
});

const newFolderModal = document.querySelector("#new-folder");
const openNewFolderBtn = document.querySelector("#open-new-folder");
const closeNewFolderBtn = document.querySelector("#close-new-folder");

if (newFolderModal.dataset.open === "true") {
  newFolderModal.showModal();
}

openNewFolderBtn.addEventListener("click", () => {
  newFolderModal.showModal();
});

closeNewFolderBtn.addEventListener("click", () => {
  newFolderModal.close();
});
