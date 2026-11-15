const editFolderModal = document.querySelector("#edit-folder");
const openEditFolderBtn = document.querySelector("#open-edit-folder");
const closeEditFolderBtn = document.querySelector("#close-edit-folder");

if (editFolderModal.dataset.open === "true") {
  editFolderModal.showModal();
}

openEditFolderBtn.addEventListener("click", () => {
  editFolderModal.showModal();
});

closeEditFolderBtn.addEventListener("click", () => {
  editFolderModal.close();
});