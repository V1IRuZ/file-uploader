const uploadFileModal = document.querySelector("#upload");
const openUploadBtn = document.querySelector("#open-upload");
const closeUploadBtn = document.querySelector("#close-upload");

openUploadBtn.addEventListener("click", () => {
  console.log("HERE!");
  uploadFileModal.showModal();
});

closeUploadBtn.addEventListener("click", () => {
  uploadFileModal.close();
});
