(function () {
  var MAX = 6;
  var CATALOGS = {
    ro: { global: "NAND_RO_CATALOG", page: "ro.html" },
    ionizer: { global: "NAND_IONIZER_CATALOG", page: "ionizer.html" },
    parts: { global: "NAND_PARTS_CATALOG", page: "parts.html" },
  };

  function formatINR(n) {
    return "₹" + Number(n).toLocaleString("en-IN");
  }

  function catalogItems(key) {
    var api = window.NandAquaCatalog;
    if (api && typeof api.getCatalogItems === "function") {
      var items = api.getCatalogItems(key);
      if (Array.isArray(items)) return items;
    }
    var meta = CATALOGS[key];
    var list = meta && window[meta.global];
    return Array.isArray(list) ? list : [];
  }

  function primaryImage(product) {
    var color = product.colors && product.colors[0];
    if (color && color.image) return color.image;
    if (product.images && product.images[0]) return product.images[0];
    return "";
  }

  function productHref(key, id) {
    return (
      "product.html?cat=" +
      encodeURIComponent(key) +
      "&id=" +
      encodeURIComponent(id)
    );
  }

  function firstColorName(product) {
    var color = product.colors && product.colors[0];
    return (color && color.name) || "";
  }

  function whatsAppUrl(product) {
    var colorName = firstColorName(product);
    var api = window.NandAquaCatalog;
    if (api && typeof api.buildWhatsAppUrl === "function") {
      return api.buildWhatsAppUrl(product, colorName, 1);
    }
    var price = formatINR(product.price);
    var text =
      "Hi Nand Aqua, I want to order: " +
      (product.name || "") +
      " | Color: " +
      colorName +
      " | Qty: 1 | Price: " +
      price +
      " each (Total: " +
      price +
      ")";
    return "https://wa.me/917303095509?text=" + encodeURIComponent(text);
  }

  function render(key) {
    var root = document.querySelector("[data-home-picks]");
    if (!root) return;
    var grid = root.querySelector("[data-home-picks-grid]");
    if (!grid) return;
    var more = root.querySelector("[data-home-picks-more]");
    if (!CATALOGS[key]) key = "ro";
    var meta = CATALOGS[key];
    var items = catalogItems(key).slice(0, MAX);

    grid.replaceChildren();
    items.forEach(function (product) {
      var card = document.createElement("article");
      card.className = "home-pick";

      var hit = document.createElement("a");
      hit.className = "home-pick-hit";
      hit.href = productHref(key, product.id);
      hit.setAttribute("aria-label", product.name || "View product");

      var media = document.createElement("span");
      media.className = "home-pick-media";
      var img = document.createElement("img");
      img.src = primaryImage(product);
      img.alt = "";
      img.loading = "lazy";
      media.appendChild(img);

      var body = document.createElement("span");
      body.className = "home-pick-body";

      var name = document.createElement("span");
      name.className = "home-pick-name";
      name.textContent = product.name || "";

      var desc = document.createElement("span");
      desc.className = "home-pick-desc";
      desc.textContent = product.description || "";

      var prices = document.createElement("span");
      prices.className = "home-pick-prices";
      var now = document.createElement("span");
      now.className = "home-pick-price";
      now.textContent = formatINR(product.price);
      prices.appendChild(now);
      if (Number(product.mrp) > Number(product.price)) {
        var mrp = document.createElement("span");
        mrp.className = "home-pick-mrp";
        mrp.textContent = formatINR(product.mrp);
        prices.appendChild(mrp);
      }

      var orderBtn = document.createElement("a");
      orderBtn.className = "btn btn-whatsapp btn-compact";
      orderBtn.href = whatsAppUrl(product);
      orderBtn.target = "_blank";
      orderBtn.rel = "noopener noreferrer";
      orderBtn.textContent = "Order Now";
      orderBtn.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        window.open(whatsAppUrl(product), "_blank", "noopener,noreferrer");
      });

      var buyRow = document.createElement("span");
      buyRow.className = "product-buy-row";
      buyRow.appendChild(prices);
      buyRow.appendChild(orderBtn);

      body.appendChild(name);
      body.appendChild(desc);
      body.appendChild(buyRow);
      card.appendChild(hit);
      card.appendChild(media);
      card.appendChild(body);
      grid.appendChild(card);
    });

    if (more) more.href = meta.page;

    root.querySelectorAll(".home-picks-toggle").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-cat") === key ? "true" : "false");
    });
  }

  function init() {
    var root = document.querySelector("[data-home-picks]");
    if (!root) return;
    root.querySelectorAll(".home-picks-toggle").forEach(function (btn) {
      btn.addEventListener("click", function () {
        render(btn.getAttribute("data-cat"));
      });
    });
    var current = root.querySelector('.home-picks-toggle[aria-pressed="true"]');
    render((current && current.getAttribute("data-cat")) || "ro");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
