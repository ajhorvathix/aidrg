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

/* Photo reel arrows (Activities page) */
(function () {
  "use strict";

  var reel = document.querySelector(".reel");
  var prevArrow = document.querySelector(".reel-prev");
  var nextArrow = document.querySelector(".reel-next");
  if (!reel || !prevArrow || !nextArrow) {
    return;
  }

  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var motion = calm ? "auto" : "smooth";

  // ----- Arrows: scroll the reel by most of its visible width -----

  function setArrow(arrow, show, other) {
    if (show) {
      arrow.hidden = false;
      return;
    }
    // Don't strand keyboard focus on an arrow that is about to disappear
    if (document.activeElement === arrow && !other.hidden) {
      other.focus();
    }
    arrow.hidden = true;
  }

  function updateArrows() {
    var end = reel.scrollWidth - reel.clientWidth;
    var atStart = reel.scrollLeft <= 4;
    var atEnd = reel.scrollLeft >= end - 4;
    // Show before hiding, so focus can move to the arrow that stays
    if (!atStart) { setArrow(prevArrow, true, nextArrow); }
    if (!atEnd) { setArrow(nextArrow, true, prevArrow); }
    if (atStart) { setArrow(prevArrow, false, nextArrow); }
    if (atEnd) { setArrow(nextArrow, false, prevArrow); }
  }

  prevArrow.addEventListener("click", function () {
    reel.scrollBy({ left: -reel.clientWidth * 0.8, behavior: motion });
  });
  nextArrow.addEventListener("click", function () {
    reel.scrollBy({ left: reel.clientWidth * 0.8, behavior: motion });
  });
  reel.addEventListener("scroll", updateArrows, { passive: true });
  window.addEventListener("resize", updateArrows);
  window.addEventListener("load", updateArrows);
  updateArrows();
})();

/* Large view for photos: the Activities reel and the About Us panels.
   Every list with class "gallery" gets it, and each list is its own set of photos. */
(function () {
  "use strict";

  var box = document.querySelector(".lightbox");
  var galleries = document.querySelectorAll(".gallery");
  if (!box || !galleries.length || typeof box.showModal !== "function") {
    return; // without it, clicking a photo simply opens the photo file
  }

  var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var motion = calm ? "auto" : "smooth";
  var big = box.querySelector(".lightbox-img");
  var counter = box.querySelector(".lightbox-count");
  var links = []; // the photos of the set being viewed
  var current = 0;

  function show(index) {
    current = (index + links.length) % links.length;
    var link = links[current];
    big.src = link.getAttribute("href");
    big.alt = link.querySelector("img").alt;
    counter.textContent = (current + 1) + " / " + links.length;
    // Fetch the neighbours now so the arrows feel instant
    [current - 1, current + 1].forEach(function (i) {
      new Image().src = links[(i + links.length) % links.length].getAttribute("href");
    });
  }

  Array.prototype.forEach.call(galleries, function (gallery) {
    var set = Array.prototype.slice.call(gallery.querySelectorAll("a"));
    set.forEach(function (link, index) {
      link.addEventListener("click", function (event) {
        event.preventDefault();
        links = set;
        show(index);
        box.showModal();
      });
    });
  });

  box.querySelector(".lightbox-close").addEventListener("click", function () {
    box.close();
  });
  box.querySelector(".lightbox-prev").addEventListener("click", function () {
    show(current - 1);
  });
  box.querySelector(".lightbox-next").addEventListener("click", function () {
    show(current + 1);
  });

  // A click on the dark background (not the photo or a button) closes it
  box.addEventListener("click", function (event) {
    if (event.target === box) {
      box.close();
    }
  });

  // Left and right arrow keys move between photos; Escape closes (built in)
  box.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      show(current - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      show(current + 1);
    }
  });

  // Swipe left or right on phones
  var touchStartX = null;
  box.addEventListener("touchstart", function (event) {
    touchStartX = event.touches.length === 1 ? event.touches[0].clientX : null;
  }, { passive: true });
  box.addEventListener("touchend", function (event) {
    if (touchStartX === null) {
      return;
    }
    var distance = event.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(distance) > 50) {
      show(current + (distance < 0 ? 1 : -1));
    }
  });

  // On closing, return to the last photo viewed
  box.addEventListener("close", function () {
    var link = links[current];
    if (!link) {
      return;
    }
    link.focus({ preventScroll: true });
    link.scrollIntoView({ block: "nearest", inline: "nearest", behavior: motion });
  });
})();

/* "Learn more" windows for the activity tiles (Activities page) */
(function () {
  "use strict";

  // A tile with data-detail="some-id" opens the <dialog id="some-id">
  var tiles = document.querySelectorAll("[data-detail]");
  Array.prototype.forEach.call(tiles, function (tile) {
    var dialog = document.getElementById(tile.getAttribute("data-detail"));
    if (!dialog || typeof dialog.showModal !== "function") {
      return;
    }
    tile.addEventListener("click", function () {
      dialog.showModal();
    });
  });

  var dialogs = document.querySelectorAll(".detail");
  Array.prototype.forEach.call(dialogs, function (dialog) {
    var closeButton = dialog.querySelector(".detail-close");
    if (closeButton) {
      closeButton.addEventListener("click", function () {
        dialog.close();
      });
    }

    // The white box fills the window, so a click that lands on the window
    // itself is a click on the grey area outside the box: close it.
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) {
        dialog.close();
      }
    });

    // The Escape key also closes it (built into the browser), and focus
    // goes back to the tile that opened it. The page is locked while any
    // window is open by a rule in style.css (body:has(dialog[open])).
  });
})();
