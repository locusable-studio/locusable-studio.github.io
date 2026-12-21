(function () {
  const theme = document.querySelector('meta[name="theme-color"]');
  const scheme = matchMedia("(prefers-color-scheme: dark)");
  function applyTheme() {
    theme.content = getComputedStyle(document.documentElement).getPropertyValue("--bg").trim();
  }
  applyTheme();
  scheme.addEventListener("change", applyTheme);

  function bindAppStoreLinks() {
    var ua = navigator.userAgent || "";
    var isIOS = /iPhone|iPad|iPod/.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    var isMac = /Macintosh|Mac OS X/.test(ua) && !isIOS;
    document.querySelectorAll("[data-app-store-link]:not([data-app-store-bound])").forEach(function (link) {
      link.setAttribute("data-app-store-bound", "true");
      var iosUrl = link.getAttribute("data-ios-url");
      var macUrl = link.getAttribute("data-mac-url");
      var webUrl = link.getAttribute("data-web-url") || link.getAttribute("href");
      if (!webUrl) return;
      if (!link.hasAttribute("data-web-url")) link.setAttribute("data-web-url", webUrl);
      if (isIOS && iosUrl) {
        link.setAttribute("href", iosUrl);
        link.removeAttribute("target");
      } else if (isMac && macUrl) {
        link.setAttribute("href", macUrl);
        link.removeAttribute("target");
      }
    });
  }

  bindAppStoreLinks();

  function setupGallery(strip) {
    const slides = strip.querySelectorAll("figure");
    const label = strip.previousElementSibling;
    if (slides.length < 2 || !label?.matches(".preview-label")) return;

    const controls = document.createElement("span");
    controls.className = "gallery-nav";
    controls.innerHTML = `
      <button type="button" aria-label="Scroll to previous screenshot">←</button>
      <button type="button" aria-label="Scroll to next screenshot">→</button>`;
    label.append(controls);
    const [back, forward] = controls.children;
    function refresh() {
      const end = strip.scrollWidth - strip.clientWidth;
      controls.hidden = end < 2;
      back.disabled = strip.scrollLeft < 1;
      forward.disabled = strip.scrollLeft >= end - 1;
    }
    function move(direction) {
      const origin = slides[0].getBoundingClientRect().left;
      const stops = Array.from(slides, slide => slide.getBoundingClientRect().left - origin);
      const current = strip.scrollLeft;
      const target = direction > 0
        ? stops.find(left => left > current + 1)
        : stops.reverse().find(left => left < current - 1);
      if (target !== undefined) strip.scrollTo({ left: target });
    }
    back.onclick = () => move(-1);
    forward.onclick = () => move(1);
    strip.addEventListener("scroll", refresh, { passive: true });
    const resize = new ResizeObserver(refresh);
    resize.observe(strip);
    resize.observe(slides[0]);
    refresh();
  }

  document.querySelectorAll(".gallery .unit__media").forEach(setupGallery);

  const images = [...document.querySelectorAll(".gallery img")];
  if (!images.length || !window.HTMLDialogElement) return;

  const viewer = document.createElement("dialog");
  viewer.className = "viewer";
  viewer.setAttribute("aria-label", "Product screenshots");
  viewer.innerHTML = `
    <img alt="">
    <div class="controls">
      <button aria-label="Previous screenshot">←</button>
      <span aria-live="polite"></span>
      <button aria-label="Next screenshot">→</button>
      <button aria-label="Close viewer" autofocus>×</button>
    </div>`;
  document.body.append(viewer);
  const preview = viewer.querySelector("img");
  const [prev, next, close] = viewer.querySelectorAll("button");
  prev.hidden = next.hidden = images.length === 1;
  let current = 0;

  function show(index) {
    current = (index + images.length) % images.length;
    preview.src = images[current].src;
    preview.alt = images[current].alt;
    viewer.querySelector("span").textContent = (current + 1) + " / " + images.length;
  }

  show(0);
  images.forEach((image, index) => {
    const button = document.createElement("button");
    button.className = "zoom";
    button.setAttribute("aria-label", "Enlarge " + image.alt);
    image.replaceWith(button);
    button.append(image);
    button.onclick = () => {
      show(index);
      viewer.showModal();
    };
  });
  prev.onclick = () => show(current - 1);
  next.onclick = () => show(current + 1);
  close.onclick = () => viewer.close();
  viewer.onclick = event => {
    if (event.target === viewer) viewer.close();
  };
  viewer.onkeydown = event => {
    if (event.key === "ArrowLeft") show(current - 1);
    if (event.key === "ArrowRight") show(current + 1);
  };
})();
