(function () {
  const stages = Array.from(document.querySelectorAll("[data-ad-stage]"));
  if (!stages.length) return;

  function pauseOthers(except) {
    document.querySelectorAll("video[data-ad-video]").forEach((video) => {
      if (video !== except) video.pause();
    });
  }

  function playAd(stage) {
    if (stage.dataset.loaded === "1") return;
    const src = stage.getAttribute("data-src");
    const poster = stage.getAttribute("data-poster");
    const title = stage.getAttribute("data-title") || "Concept ad";
    if (!src) return;

    const video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "none";
    video.poster = poster || "";
    video.setAttribute("data-ad-video", "");
    video.setAttribute("aria-label", title);
    video.src = src;

    const player = document.createElement("div");
    player.className = "ad-stage is-playing";
    player.dataset.loaded = "1";
    player.appendChild(video);
    stage.replaceWith(player);

    video.addEventListener("play", () => pauseOthers(video));
    const play = video.play();
    if (play && typeof play.catch === "function") {
      play.catch(() => {});
    }
  }

  stages.forEach((stage) => {
    stage.addEventListener("click", () => playAd(stage));
    stage.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        playAd(stage);
      }
    });
  });
})();
