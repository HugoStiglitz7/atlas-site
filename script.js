(function () {
  var root = document.querySelector(".timeline");
  if (!root) return;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var steps = Array.prototype.slice.call(root.querySelectorAll(".step"));
  var dots = steps.map(function (step) {
    return step.querySelector(".dot");
  });

  function center(el) {
    var r = el.getBoundingClientRect();
    return r.top + r.height / 2;
  }

  function place() {
    var box = root.getBoundingClientRect();
    var top = center(dots[0]) - box.top;
    var height = center(dots[dots.length - 1]) - center(dots[0]);
    root.style.setProperty("--rail-top", top + "px");
    root.style.setProperty("--rail-height", Math.max(height, 0) + "px");
  }

  if (reduce) {
    root.style.setProperty("--draw", "1");
    steps.forEach(function (step) {
      step.classList.add("is-in");
    });
    place();
    return;
  }

  var seen = new WeakSet();

  function tick() {
    place();
    var first = center(dots[0]);
    var last = center(dots[dots.length - 1]);
    var span = last - first || 1;
    var vh = window.innerHeight || 1;
    var draw = Math.min(1, Math.max(0, (vh - 72 - first) / span));
    root.style.setProperty("--draw", draw.toFixed(4));

    var batch = 0;
    steps.forEach(function (step, i) {
      var at = (center(dots[i]) - first) / span;
      if (draw > 0.01 && draw >= at - 0.012 && !seen.has(step)) {
        step.style.transitionDelay = batch * 80 + "ms";
        batch += 1;
        seen.add(step);
        step.classList.add("is-in");
      }
    });
  }

  var frame = 0;
  function onScroll() {
    if (frame) return;
    frame = window.requestAnimationFrame(function () {
      frame = 0;
      tick();
    });
  }

  place();
  tick();
  document.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
})();
