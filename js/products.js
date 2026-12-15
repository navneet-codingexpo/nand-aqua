(function () {
  const WHATSAPP = "917303095509";

  const STATIC_CATALOG = {
    ionizer: [],
    parts: [
      {
        id: "part-sediment",
        name: "Sediment Filter Cartridge",
        description: "5-micron pre-filter for sand and rust. Fits standard Nand Aqua housings.",
        mrp: 499,
        price: 349,
        colors: [{ name: "Standard", hex: "#8ec0ff", image: "assets/products/part-filter.svg" }],
      },
      {
        id: "part-membrane",
        name: "RO Membrane 75 GPD",
        description: "High-rejection membrane for consistent TDS reduction and flow.",
        mrp: 1499,
        price: 999,
        colors: [{ name: "Standard", hex: "#0b3d91", image: "assets/products/part-membrane.svg" }],
      },
      {
        id: "part-faucet",
        name: "Chrome RO Faucet",
        description: "Durable faucet with ceramic cartridge. Available in multiple finishes.",
        mrp: 899,
        price: 649,
        colors: [
          { name: "Chrome", hex: "#c5ced8", image: "assets/products/part-faucet-chrome.svg" },
          { name: "Black", hex: "#1c2430", image: "assets/products/part-faucet-black.svg" },
          { name: "Gold", hex: "#d4a84b", image: "assets/products/part-faucet-gold.svg" },
        ],
      },
    ],
  };

  function getCatalogItems(key) {
    if (key === "shink-ro") key = "ro";
    if (key === "ro") {
      const roItems =
        window.NAND_RO_CATALOG && window.NAND_RO_CATALOG.length ? window.NAND_RO_CATALOG : [];
      const shinkItems =
        window.NAND_SHINK_CATALOG && window.NAND_SHINK_CATALOG.length ? window.NAND_SHINK_CATALOG : [];
      if (roItems.length || shinkItems.length) return roItems.concat(shinkItems);
    }
    if (key === "parts" && window.NAND_PARTS_CATALOG && window.NAND_PARTS_CATALOG.length) {
      return window.NAND_PARTS_CATALOG;
    }
    if (key === "ionizer" && window.NAND_IONIZER_CATALOG && window.NAND_IONIZER_CATALOG.length) {
      return window.NAND_IONIZER_CATALOG;
    }
    return STATIC_CATALOG[key] || [];
  }

  function findProduct(catalogKey, productId) {
    return getCatalogItems(catalogKey).find(function (p) {
      return p.id === productId;
    });
  }

  function productDetailHref(catalogKey, productId) {
    return (
      "product.html?cat=" +
      encodeURIComponent(catalogKey) +
      "&id=" +
      encodeURIComponent(productId)
    );
  }

  function formatINR(n) {
    return "₹" + Number(n).toLocaleString("en-IN");
  }

  function saveLabel(mrp, price) {
    const pct = Math.round(((mrp - price) / mrp) * 100);
    return pct + "% off";
  }

  function hasDiscount(mrp, price) {
    return mrp > price;
  }

  function buildPriceRowHTML(mrp, price) {
    if (!hasDiscount(mrp, price)) {
      return '<span class="price-now">' + formatINR(price) + "</span>";
    }
    return (
      '<span class="price-now">' +
      formatINR(price) +
      '</span><span class="price-mrp">' +
      formatINR(mrp) +
      '</span><span class="price-save">' +
      saveLabel(mrp, price) +
      "</span>"
    );
  }

  function buildWhatsAppUrl(product, colorName, qty) {
    const lineTotal = product.price * qty;
    const text =
      "Hi Nand Aqua, I want to order: " +
      product.name +
      " | Color: " +
      colorName +
      " | Qty: " +
      qty +
      " | Price: " +
      formatINR(product.price) +
      " each (Total: " +
      formatINR(lineTotal) +
      ")";
    return "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(text);
  }

  function stopNav(e) {
    e.stopPropagation();
  }

  function createCompactRoCard(product, catalogKey) {
    const detailUrl = productDetailHref(catalogKey, product.id);
    const colorName =
      (product.colors && product.colors[0] && product.colors[0].name) || "";
    const primaryImage =
      (product.colors && product.colors[0] && product.colors[0].image) ||
      (product.images && product.images[0]) ||
      "";

    const card = document.createElement("article");
    card.className = "product-card product-card--linkable product-card--compact";
    card.dataset.productId = product.id;

    const hit = document.createElement("a");
    hit.className = "product-card-hit";
    hit.href = detailUrl;
    hit.setAttribute("aria-label", product.name);
    card.appendChild(hit);

    const media = document.createElement("div");
    media.className = "product-media";
    const img = document.createElement("img");
    img.alt = product.name;
    img.src = primaryImage;
    media.appendChild(img);

    const body = document.createElement("div");
    body.className = "product-body";

    const title = document.createElement("h3");
    title.textContent = product.name;

    const desc = document.createElement("p");
    desc.className = "product-desc";
    desc.textContent = product.description || "";

    const prices = document.createElement("div");
    prices.className = "price-row";
    prices.innerHTML = buildPriceRowHTML(product.mrp, product.price);

    body.appendChild(title);
    body.appendChild(desc);

    if (catalogKey === "ro" || catalogKey === "ionizer" || catalogKey === "parts" || catalogKey === "shink-ro") {
      const orderBtn = document.createElement("a");
      orderBtn.className = "btn btn-whatsapp btn-compact";
      orderBtn.href = buildWhatsAppUrl(product, colorName, 1);
      orderBtn.target = "_blank";
      orderBtn.rel = "noopener noreferrer";
      orderBtn.textContent = "Order Now";
      orderBtn.addEventListener("click", function (e) {
        e.preventDefault();
        stopNav(e);
        window.open(buildWhatsAppUrl(product, colorName, 1), "_blank", "noopener,noreferrer");
      });

      const buyRow = document.createElement("div");
      buyRow.className = "product-buy-row";
      buyRow.appendChild(prices);
      buyRow.appendChild(orderBtn);
      body.appendChild(buyRow);
    } else {
      body.appendChild(prices);
    }
    card.appendChild(media);
    card.appendChild(body);
    return card;
  }

  function createProductCard(product, catalogKey) {
    if (catalogKey === "ro" || catalogKey === "ionizer" || catalogKey === "parts" || catalogKey === "shink-ro") {
      return createCompactRoCard(product, catalogKey);
    }

    const linkable = Boolean(product.bodyHtml);
    const card = document.createElement("article");
    card.className = "product-card" + (linkable ? " product-card--linkable" : "");
    card.dataset.productId = product.id;

    let colorIndex = 0;
    let qty = 1;

    const primaryImage =
      (product.colors && product.colors[0] && product.colors[0].image) ||
      (product.images && product.images[0]) ||
      "";

    const media = document.createElement("div");
    media.className = "product-media";
    const img = document.createElement("img");
    img.alt = product.name;
    img.src = primaryImage;
    media.appendChild(img);

    const body = document.createElement("div");
    body.className = "product-body";

    const title = document.createElement("h3");
    title.textContent = product.name;

    const desc = document.createElement("p");
    desc.className = "product-desc";
    desc.textContent = product.description;

    const prices = document.createElement("div");
    prices.className = "price-row";
    prices.innerHTML = buildPriceRowHTML(product.mrp, product.price);

    const colorWrap = document.createElement("div");
    const colorLabel = document.createElement("span");
    colorLabel.className = "field-label";
    colorLabel.textContent = product.colors.length > 1 ? "Variant" : "Color";
    const swatches = document.createElement("div");
    swatches.className = "swatches";
    swatches.setAttribute("role", "group");
    swatches.setAttribute("aria-label", "Choose variant");

    product.colors.forEach(function (color, index) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "swatch";
      btn.style.background = color.hex;
      btn.title = color.name;
      btn.setAttribute("aria-label", color.name);
      btn.setAttribute("aria-pressed", index === 0 ? "true" : "false");
      btn.addEventListener("click", function (e) {
        stopNav(e);
        colorIndex = index;
        if (color.image) img.src = color.image;
        swatches.querySelectorAll(".swatch").forEach(function (s, i) {
          s.setAttribute("aria-pressed", i === index ? "true" : "false");
        });
      });
      swatches.appendChild(btn);
    });

    colorWrap.appendChild(colorLabel);
    colorWrap.appendChild(swatches);

    const qtyWrap = document.createElement("div");
    const qtyLabel = document.createElement("span");
    qtyLabel.className = "field-label";
    qtyLabel.textContent = "Quantity";
    const qtyRow = document.createElement("div");
    qtyRow.className = "qty-row";

    const minus = document.createElement("button");
    minus.type = "button";
    minus.className = "qty-btn";
    minus.setAttribute("aria-label", "Decrease quantity");
    minus.textContent = "−";

    const input = document.createElement("input");
    input.className = "qty-input";
    input.type = "number";
    input.min = "1";
    input.value = "1";
    input.setAttribute("aria-label", "Quantity");

    const plus = document.createElement("button");
    plus.type = "button";
    plus.className = "qty-btn";
    plus.setAttribute("aria-label", "Increase quantity");
    plus.textContent = "+";

    function syncQty(next) {
      qty = Math.max(1, parseInt(next, 10) || 1);
      input.value = String(qty);
    }

    minus.addEventListener("click", function (e) {
      stopNav(e);
      syncQty(qty - 1);
    });
    plus.addEventListener("click", function (e) {
      stopNav(e);
      syncQty(qty + 1);
    });
    input.addEventListener("change", function (e) {
      stopNav(e);
      syncQty(input.value);
    });
    input.addEventListener("click", stopNav);

    qtyRow.appendChild(minus);
    qtyRow.appendChild(input);
    qtyRow.appendChild(plus);
    qtyWrap.appendChild(qtyLabel);
    qtyWrap.appendChild(qtyRow);

    const actions = document.createElement("div");
    actions.className = "product-actions";
    if (linkable) {
      const detailsLink = document.createElement("a");
      detailsLink.className = "btn btn-secondary btn-details";
      detailsLink.href = productDetailHref(catalogKey, product.id);
      detailsLink.textContent = "View details";
      actions.appendChild(detailsLink);
    }

    const orderBtn = document.createElement("a");
    orderBtn.className = "btn btn-whatsapp";
    orderBtn.href = buildWhatsAppUrl(product, product.colors[0].name, 1);
    orderBtn.target = "_blank";
    orderBtn.rel = "noopener noreferrer";
    orderBtn.textContent = "Order Now";
    orderBtn.addEventListener("click", function (e) {
      stopNav(e);
      e.preventDefault();
      const colorName = product.colors[colorIndex].name;
      window.open(buildWhatsAppUrl(product, colorName, qty), "_blank", "noopener,noreferrer");
    });
    actions.appendChild(orderBtn);

    body.appendChild(title);
    body.appendChild(desc);
    body.appendChild(prices);
    if (catalogKey !== "parts") {
      body.appendChild(colorWrap);
    }
    body.appendChild(qtyWrap);
    body.appendChild(actions);

    card.appendChild(media);
    card.appendChild(body);

    if (linkable) {
      const detailUrl = productDetailHref(catalogKey, product.id);
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "link");
      card.setAttribute("aria-label", "View " + product.name);
      card.addEventListener("click", function (e) {
        if (e.target.closest("button, a, input")) return;
        window.location.href = detailUrl;
      });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          window.location.href = detailUrl;
        }
      });
      title.classList.add("product-title-link");
      media.addEventListener("click", function (e) {
        if (e.target.closest("button, a, input")) return;
        window.location.href = detailUrl;
      });
    }

    return card;
  }

  function mountCatalog() {
    document.querySelectorAll("[data-catalog]").forEach(function (root) {
      const key = root.getAttribute("data-catalog");
      let items = getCatalogItems(key);
      const limit = parseInt(root.getAttribute("data-catalog-limit") || "", 10);
      if (limit > 0) items = items.slice(0, limit);
      root.innerHTML = "";
      items.forEach(function (product) {
        root.appendChild(createProductCard(product, key));
      });
    });
  }

  window.NandAquaCatalog = {
    WHATSAPP: WHATSAPP,
    getCatalogItems: getCatalogItems,
    findProduct: findProduct,
    productDetailHref: productDetailHref,
    formatINR: formatINR,
    buildPriceRowHTML: buildPriceRowHTML,
    buildWhatsAppUrl: buildWhatsAppUrl,
    hasDiscount: hasDiscount,
  };

  document.addEventListener("DOMContentLoaded", mountCatalog);
})();