(function () {
  var CATALOGS = [
    { key: "ro", label: "RO" },
    { key: "ionizer", label: "Ionizer" },
    { key: "shink-ro", label: "Shink RO" },
    { key: "parts", label: "Parts" },
  ];

  var overlay;
  var panel;
  var input;
  var hint;
  var live;
  var list;
  var isOpen = false;
  var activeIndex = -1;
  var opener = null;

  function resultLinks() {
    return list.querySelectorAll(".search-result");
  }

  function productImage(product) {
    if (product.colors && product.colors[0] && product.colors[0].image) {
      return product.colors[0].image;
    }
    if (product.images && product.images[0]) return product.images[0];
    return "";
  }

  function collect(query) {
    var api = window.NandAquaCatalog;
    if (!api || typeof api.getCatalogItems !== "function" || typeof api.productDetailHref !== "function") {
      return [];
    }
    var q = query.trim().toLowerCase();
    if (!q) return [];
    var matches = [];
    CATALOGS.forEach(function (group) {
      var items = [];
      try {
        items = api.getCatalogItems(group.key) || [];
      } catch (err) {
        items = [];
      }
      items.forEach(function (product) {
        if (!product || !product.id) return;
        var name = product.name || "";
        var description = product.description || "";
        if ((name + " " + description).toLowerCase().indexOf(q) === -1) return;
        matches.push({
          name: name,
          image: productImage(product),
          label: group.label,
          price: product.price,
          mrp: product.mrp,
          href: api.productDetailHref(group.key, product.id),
        });
      });
    });
    return matches;
  }

  function priceText(amount) {
    var api = window.NandAquaCatalog;
    if (amount == null || amount === "") return "";
    if (api && typeof api.formatINR === "function") return api.formatINR(amount);
    return "₹" + Number(amount).toLocaleString("en-IN");
  }

  function setExpanded(open) {
    document.querySelectorAll(".search-open").forEach(function (button) {
      button.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  function setActive(index, shouldFocus) {
    var links = resultLinks();
    for (var i = 0; i < links.length; i++) {
      links[i].classList.toggle("is-active", i === index);
    }
    activeIndex = index;
    if (index < 0 || !links[index]) return;
    if (shouldFocus) links[index].focus();
    if (links[index].scrollIntoView) {
      links[index].scrollIntoView({ block: "nearest" });
    }
  }

  function showHint(message, isEmpty) {
    hint.hidden = false;
    hint.textContent = message;
    hint.dataset.empty = isEmpty ? "true" : "false";
    live.textContent = message;
  }

  function render(query) {
    activeIndex = -1;
    list.textContent = "";
    var q = query.trim();
    if (!q) {
      showHint("Type to search products", false);
      return;
    }
    var matches = collect(q);
    if (!matches.length) {
      showHint("No products found", true);
      return;
    }
    hint.hidden = true;
    live.textContent = matches.length === 1 ? "1 product found" : matches.length + " products found";
    var fragment = document.createDocumentFragment();
    matches.forEach(function (item) {
      var li = document.createElement("li");
      var link = document.createElement("a");
      link.className = "search-result";
      link.href = item.href;

      var img = document.createElement("img");
      img.alt = "";
      img.width = 48;
      img.height = 48;
      if (item.image) {
        img.src = item.image;
        img.addEventListener("error", function () {
          img.classList.add("is-missing");
        });
      } else {
        img.classList.add("is-missing");
      }

      var copy = document.createElement("span");
      copy.className = "search-result-copy";

      var name = document.createElement("span");
      name.className = "search-result-name";
      name.textContent = item.name;

      var meta = document.createElement("span");
      meta.className = "search-result-meta";

      var category = document.createElement("span");
      category.className = "search-result-cat";
      category.textContent = item.label;

      var price = document.createElement("span");
      price.className = "search-result-price";
      var catalogApi = window.NandAquaCatalog;
      if (catalogApi && typeof catalogApi.buildPriceRowHTML === "function") {
        price.innerHTML = catalogApi.buildPriceRowHTML(item.mrp, item.price);
      } else {
        price.textContent = priceText(item.price);
      }

      meta.appendChild(category);
      meta.appendChild(price);
      copy.appendChild(name);
      copy.appendChild(meta);
      link.appendChild(img);
      link.appendChild(copy);
      li.appendChild(link);
      fragment.appendChild(li);
    });
    list.appendChild(fragment);
  }

  function closeNav() {
    var nav = document.querySelector(".nav");
    var toggle = document.querySelector(".nav-toggle");
    if (nav) nav.classList.remove("is-open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
  }

  function placeOverlay() {
    var header = document.querySelector(".site-header");
    var top = 76;
    if (header) top = Math.max(0, Math.round(header.getBoundingClientRect().bottom));
    overlay.style.top = top + "px";
    panel.style.maxHeight = Math.max(220, window.innerHeight - top - 24) + "px";
  }

  function focusOpener() {
    if (opener && opener.offsetParent !== null) {
      opener.focus();
      return;
    }
    var bar = document.querySelector(".search-open--bar");
    if (bar && bar.offsetParent !== null) bar.focus();
  }

  function closeSearch(opts) {
    if (!isOpen) return;
    isOpen = false;
    overlay.hidden = true;
    document.body.classList.remove("search-is-open");
    setExpanded(false);
    if (!opts || opts.restoreFocus !== false) focusOpener();
  }

  function openSearch(button) {
    opener = button || opener;
    closeNav();
    placeOverlay();
    isOpen = true;
    overlay.hidden = false;
    document.body.classList.add("search-is-open");
    setExpanded(true);
    render(input.value);
    window.requestAnimationFrame(function () {
      input.focus();
      input.select();
    });
  }

  function iconSvg() {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M6 6l12 12M18 6L6 18");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "2");
    path.setAttribute("stroke-linecap", "round");
    svg.appendChild(path);
    return svg;
  }

  function buildOverlay() {
    overlay = document.createElement("div");
    overlay.className = "search-overlay";
    overlay.id = "site-search";
    overlay.hidden = true;

    panel = document.createElement("div");
    panel.className = "search-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-labelledby", "site-search-label");

    var label = document.createElement("h2");
    label.id = "site-search-label";
    label.className = "search-sr";
    label.textContent = "Search products";

    var form = document.createElement("form");
    form.className = "search-form";
    form.setAttribute("role", "search");

    input = document.createElement("input");
    input.id = "site-search-input";
    input.className = "search-input";
    input.type = "search";
    input.placeholder = "Search products";
    input.setAttribute("autocomplete", "off");
    input.setAttribute("autocorrect", "off");
    input.setAttribute("spellcheck", "false");
    input.setAttribute("aria-label", "Search products");
    input.setAttribute("aria-controls", "site-search-results");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("enterkeyhint", "search");

    var closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "search-close";
    closeBtn.setAttribute("aria-label", "Close search");
    closeBtn.appendChild(iconSvg());

    hint = document.createElement("p");
    hint.className = "search-hint";
    hint.id = "site-search-hint";
    hint.textContent = "Type to search products";

    live = document.createElement("p");
    live.className = "search-sr";
    live.setAttribute("aria-live", "polite");

    list = document.createElement("ul");
    list.className = "search-results";
    list.id = "site-search-results";

    form.appendChild(input);
    form.appendChild(closeBtn);
    panel.appendChild(label);
    panel.appendChild(form);
    panel.appendChild(hint);
    panel.appendChild(live);
    panel.appendChild(list);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var links = resultLinks();
      if (!links.length) return;
      var index = activeIndex >= 0 && activeIndex < links.length ? activeIndex : 0;
      window.location.assign(links[index].href);
    });

    input.addEventListener("input", function () {
      render(input.value);
    });

    closeBtn.addEventListener("click", function () {
      closeSearch();
    });

    overlay.addEventListener("pointerdown", function (e) {
      if (e.target === overlay) closeSearch();
    });

    list.addEventListener("focusin", function (e) {
      var link = e.target.closest ? e.target.closest(".search-result") : null;
      if (!link) return;
      var links = resultLinks();
      for (var i = 0; i < links.length; i++) {
        if (links[i] === link) {
          setActive(i, false);
          break;
        }
      }
    });

    overlay.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeSearch();
        return;
      }
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      var links = resultLinks();
      if (!links.length) return;
      e.preventDefault();
      var current = -1;
      for (var i = 0; i < links.length; i++) {
        if (document.activeElement === links[i]) {
          current = i;
          break;
        }
      }
      if (current < 0) current = activeIndex;
      if (e.key === "ArrowDown") {
        setActive(current < 0 ? 0 : Math.min(links.length - 1, current + 1), true);
        return;
      }
      if (current <= 0) {
        setActive(-1, false);
        input.focus();
        return;
      }
      setActive(current - 1, true);
    });
  }

  function boot() {
    if (overlay) return;
    var buttons = document.querySelectorAll(".search-open");
    if (!buttons.length) return;
    buildOverlay();

    buttons.forEach(function (button) {
      button.addEventListener("click", function (e) {
        e.preventDefault();
        if (isOpen && opener === button) closeSearch();
        else openSearch(button);
      });
    });

    document.addEventListener("pointerdown", function (e) {
      if (!isOpen) return;
      if (overlay.contains(e.target)) return;
      if (e.target.closest && e.target.closest(".search-open")) return;
      var interactive = e.target.closest && e.target.closest("a, button");
      closeSearch({ restoreFocus: !interactive });
    });

    document.addEventListener("keydown", function (e) {
      if (!isOpen || e.key !== "Escape") return;
      e.preventDefault();
      closeSearch();
    });

    window.addEventListener("resize", function () {
      if (isOpen) placeOverlay();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
