// ===== 1. PHONE MENU BUTTON =====
// When the ☰ button is clicked, show or hide the menu.
var menuButton = document.getElementById("menu-button");
var menu = document.getElementById("menu");

menuButton.addEventListener("click", function () {
  menu.classList.toggle("open");
});

// ===== 2. SHADOW ON THE TOP BAR WHEN SCROLLING =====
var topBar = document.getElementById("top-bar");

window.addEventListener("scroll", function () {
  if (window.scrollY > 10) {
    topBar.classList.add("scrolled");
  } else {
    topBar.classList.remove("scrolled");
  }
});
