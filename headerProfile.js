function initHeaderProfile() {
  const image = document.getElementById("headerProfilePhoto");
  try {
    const auth = JSON.parse(localStorage.getItem("rare-rabbit-auth") || "null");
    const authLink = document.querySelector(".authLink");
    if (auth?.user && authLink) { authLink.hidden = true; }
    if (!image) return;
    const profile = JSON.parse(localStorage.getItem("shoplane-profile") || "{}");
    if (profile.photo) { image.src = profile.photo; image.closest(".headerAvatar").style.display = "inline-flex"; document.querySelector(".userIcon")?.style.setProperty("display", "none"); }
  } catch (_) {}
}
initHeaderProfile();
