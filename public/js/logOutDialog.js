const dialog = document.querySelector("#log-out");
const openBtn = document.querySelector("#open-logout");
const closeBtn = document.querySelector("#close-logout");

openBtn.addEventListener("click", () => {
  dialog.showModal();
});

closeBtn.addEventListener("click", () => {
  dialog.close();
});
