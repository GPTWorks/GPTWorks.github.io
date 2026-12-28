(function () {
  const dialog = document.getElementById("poster-dialog");
  const dialogImage = document.getElementById("poster-dialog-image");
  const dialogTitle = document.getElementById("poster-dialog-title");
  const closeBtn = document.getElementById("poster-dialog-close");
  const cards = Array.from(document.querySelectorAll("[data-poster]"));
  if (!dialog || !dialogImage || !dialogTitle || !closeBtn || !cards.length) return;

  let lastTrigger = null;

  function openPoster(card) {
    const src = card.getAttribute("data-full");
    const title = card.getAttribute("data-title") || "Poster";
    const img = card.querySelector("img");
    if (!src) return;
    lastTrigger = card;
    dialogImage.src = src;
    dialogImage.alt = img ? img.alt : title;
    dialogTitle.textContent = title;
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    closeBtn.focus();
  }

  function closePoster() {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
    dialogImage.removeAttribute("src");
    if (lastTrigger) lastTrigger.focus();
  }

  cards.forEach((card) => {
    card.addEventListener("click", () => openPoster(card));
  });

  closeBtn.addEventListener("click", closePoster);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closePoster();
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closePoster();
  });
})();
