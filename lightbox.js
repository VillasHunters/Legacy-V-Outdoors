// ===== PHOTO POP-UP (LIGHTBOX) =====
var lightbox = document.getElementById("lightbox");
var lightboxImg = document.getElementById("lightbox-img");
var photos = document.querySelectorAll(".photo-row img");

// When a photo is clicked, show it big in the pop-up
for (var i = 0; i < photos.length; i++) {
  photos[i].addEventListener("click", function () {
    lightboxImg.src = this.src;
    lightboxImg.alt = this.alt;
    lightbox.classList.add("open");
  });
}

// Close the pop-up
function closeLightbox() {
  lightbox.classList.remove("open");
}

// Clicking anywhere on the dark background (or the X) closes it
lightbox.addEventListener("click", closeLightbox);

// Pressing the Escape key closes it
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    closeLightbox();
  }
});

