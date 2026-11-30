const deleteFileModal = document.querySelector("#delete-file");
const openDeleteFileBtn = document.querySelector("#open-delete-file");
const closeDeleteFileBtn = document.querySelector("#close-delete-file");

openDeleteFileBtn.addEventListener("click", () => {
  deleteFileModal.showModal();
});

closeDeleteFileBtn.addEventListener("click", () => {
  deleteFileModal.close();
});