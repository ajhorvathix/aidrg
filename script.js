/* AIDRG Foundation International – footer year and the phone menu */
(function () {
  "use strict";

  var year = document.getElementById("year");
  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // On phones and tablets the green menu pane slides in from the left.
  var menu = document.getElementById("site-menu");
  var openButton = document.querySelector(".menu-toggle");
  var closeButton = document.querySelector(".menu-close");
  var scrim = document.querySelector(".scrim");
  var behind = document.querySelectorAll(".topbar, .page");
  var phone = window.matchMedia("(max-width: 860px)");

  if (!menu || !openButton || !closeButton || !scrim) {
    return;
  }

  function isOpen() {
    return menu.classList.contains("is-open");
  }

  function setOpen(open) {
    menu.classList.toggle("is-open", open);
    openButton.setAttribute("aria-expanded", open ? "true" : "false");
    scrim.hidden = !open;
    document.body.classList.toggle("menu-open", open);
    // While the menu is open, the page behind it can't be clicked or tabbed to.
    for (var i = 0; i < behind.length; i++) {
      behind[i].inert = open;
    }
  }

  function close() {
    if (!isOpen()) {
      return;
    }
    setOpen(false);
    openButton.focus();
  }

  openButton.addEventListener("click", function () {
    setOpen(true);
    closeButton.focus();
  });

  closeButton.addEventListener("click", close);
  scrim.addEventListener("click", close);

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      close();
    }
  });

  // Turning a tablet sideways can switch to the wide layout: put the menu back.
  if (phone.addEventListener) {
    phone.addEventListener("change", function (event) {
      if (!event.matches && isOpen()) {
        setOpen(false);
      }
    });
  }
})();
