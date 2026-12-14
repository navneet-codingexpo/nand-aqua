(function () {
  var root = document.querySelector("[data-hero-slider]");
  if (!root) return;

  var slides = Array.prototype.slice.call(root.querySelectorAll("[data-hero-slide]"));
  var dots = Array.prototype.slice.call(root.querySelectorAll("[data-hero-dot]"));
  var prev = root.querySelector("[data-hero-prev]");
  var next = root.querySelector("[data-hero-next]");
  var index = 0;
  var timer = null;
  var touchX = null;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var INTERVAL = 5500;

  function show(nextIndex) {
    index = (nextIndex + slides.length) % slides.length;
    slides.forEach(function (slide, n) {
      var on = n === index;
      slide.classList.toggle("is-active", on);
      slide.setAttribute("aria-hidden", on ? "false" : "true");
      if (on) slide.removeAttribute("inert");
      else slide.setAttribute("inert", "");
    });
    dots.forEach(function (dot, n) {
      var on = n === index;
      dot.setAttribute("aria-selected", on ? "true" : "false");
      dot.tabIndex = on ? 0 : -1;
    });
  }

  function stop() {
    if (timer) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  function start() {
    if (reduce) return;
    stop();
    timer = window.setInterval(function () {
      show(index + 1);
    }, INTERVAL);
  }

  if (prev) {
    prev.addEventListener("click", function () {
      show(index - 1);
      start();
    });
  }

  if (next) {
    next.addEventListener("click", function () {
      show(index + 1);
      start();
    });
  }

  dots.forEach(function (dot, n) {
    dot.addEventListener("click", function () {
      show(n);
      start();
    });
  });

  root.addEventListener("mouseenter", stop);
  root.addEventListener("mouseleave", start);
  root.addEventListener("focusin", stop);
  root.addEventListener("focusout", function (event) {
    if (!root.contains(event.relatedTarget)) start();
  });

  root.addEventListener("keydown", function (event) {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      show(index + 1);
      start();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      show(index - 1);
      start();
    }
  });

  root.addEventListener(
    "touchstart",
    function (event) {
      touchX = event.changedTouches[0].clientX;
      stop();
    },
    { passive: true }
  );

  root.addEventListener(
    "touchend",
    function (event) {
      if (touchX == null) return;
      var dx = event.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 42) show(dx < 0 ? index + 1 : index - 1);
      touchX = null;
      start();
    },
    { passive: true }
  );

  var motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (motion.addEventListener) {
    motion.addEventListener("change", function (event) {
      reduce = event.matches;
      if (reduce) stop();
      else start();
    });
  }

  show(0);
  start();
})();
