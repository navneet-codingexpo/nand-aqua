(function () {
  const api = window.NandAquaCatalog;
  if (!api) return;

  const params = new URLSearchParams(window.location.search);
  const catalogKey = params.get("cat") || "ro";
  const productId = params.get("id");
  const catalogHref =
    catalogKey === "ro" ? "ro.html" : catalogKey === "shink-ro" ? "shink-ro.html" : catalogKey + ".html";
  const catalogLabel =
    catalogKey === "ro" ? "RO" : catalogKey === "shink-ro" ? "Shink RO" : catalogKey.charAt(0).toUpperCase() + catalogKey.slice(1);

  document.querySelectorAll(".nav a").forEach(function (link) {
    const href = link.getAttribute("href") || "";
    link.classList.toggle("active", href === catalogHref);
  });

  const root = document.querySelector("[data-product-detail]");
  if (!root || !productId) {
    if (root) {
      root.innerHTML =
        '<p class="product-missing">Product not found. <a href="' +
        catalogHref +
        '">Back to ' +
        catalogLabel +
        "</a></p>";
    }
    return;
  }

  const product = api.findProduct(catalogKey, productId);
  if (!product) {
    root.innerHTML =
      '<p class="product-missing">Product not found. <a href="' +
      catalogHref +
      '">Back to ' +
      catalogLabel +
      "</a></p>";
    return;
  }

  document.title = product.name + " — Nand Aqua";

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute("content", product.description);

  let colorIndex = 0;
  let qty = 1;
  let galleryIndex = 0;

  const images =
    product.images && product.images.length
      ? product.images
      : product.colors.map(function (c) {
          return c.image;
        }).filter(Boolean);

  const primarySrc =
    (product.colors[0] && product.colors[0].image) || images[0] || "";

  root.innerHTML = "";

  const back = document.createElement("a");
  back.className = "product-back";
  back.href = catalogHref;
  back.textContent = "← Back to " + catalogLabel;

  const layout = document.createElement("div");
  layout.className = "product-detail-layout";

  const gallery = document.createElement("div");
  gallery.className = "product-detail-gallery";

  const mainImg = document.createElement("img");
  mainImg.className = "product-detail-main";
  mainImg.alt = product.name;
  mainImg.src = primarySrc;
  gallery.appendChild(mainImg);

  if (images.length > 1) {
    const thumbs = document.createElement("div");
    thumbs.className = "product-detail-thumbs";
    images.forEach(function (src, index) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "product-detail-thumb" + (index === 0 ? " is-active" : "");
      const timg = document.createElement("img");
      timg.src = src;
      timg.alt = "";
      btn.appendChild(timg);
      btn.addEventListener("click", function () {
        galleryIndex = index;
        mainImg.src = src;
        thumbs.querySelectorAll(".product-detail-thumb").forEach(function (el, i) {
          el.classList.toggle("is-active", i === index);
        });
      });
      thumbs.appendChild(btn);
    });
    gallery.appendChild(thumbs);
  }

  const info = document.createElement("div");
  info.className = "product-detail-info";

  const h1 = document.createElement("h1");
  h1.textContent = product.name;

  const priceRow = document.createElement("div");
  priceRow.className = "price-row price-row-lg";
  priceRow.innerHTML = api.buildPriceRowHTML(product.mrp, product.price);

  let colorWrap = null;
  if (catalogKey !== "parts") {
    colorWrap = document.createElement("div");
    const colorLabel = document.createElement("span");
    colorLabel.className = "field-label";
    colorLabel.textContent = product.colors.length > 1 ? "Variant" : "Color";
    const swatches = document.createElement("div");
    swatches.className = "swatches";

    product.colors.forEach(function (color, index) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "swatch swatch-lg";
      btn.style.background = color.hex;
      btn.title = color.name;
      btn.setAttribute("aria-label", color.name);
      btn.setAttribute("aria-pressed", index === 0 ? "true" : "false");
      btn.addEventListener("click", function () {
        colorIndex = index;
        if (color.image) mainImg.src = color.image;
        variantName.textContent = color.name;
        swatches.querySelectorAll(".swatch").forEach(function (s, i) {
          s.setAttribute("aria-pressed", i === index ? "true" : "false");
        });
      });
      swatches.appendChild(btn);
    });
    const variantName = document.createElement("p");
    variantName.className = "variant-name";
    variantName.textContent = product.colors[0].name;

    colorWrap.appendChild(colorLabel);
    colorWrap.appendChild(swatches);
    colorWrap.appendChild(variantName);
  }

  const qtyWrap = document.createElement("div");
  const qtyLabel = document.createElement("span");
  qtyLabel.className = "field-label";
  qtyLabel.textContent = "Quantity";
  const qtyRow = document.createElement("div");
  qtyRow.className = "qty-row";

  const minus = document.createElement("button");
  minus.type = "button";
  minus.className = "qty-btn";
  minus.textContent = "−";
  const input = document.createElement("input");
  input.className = "qty-input";
  input.type = "number";
  input.min = "1";
  input.value = "1";
  const plus = document.createElement("button");
  plus.type = "button";
  plus.className = "qty-btn";
  plus.textContent = "+";

  function syncQty(next) {
    qty = Math.max(1, parseInt(next, 10) || 1);
    input.value = String(qty);
  }
  minus.addEventListener("click", function () {
    syncQty(qty - 1);
  });
  plus.addEventListener("click", function () {
    syncQty(qty + 1);
  });
  input.addEventListener("change", function () {
    syncQty(input.value);
  });
  qtyRow.appendChild(minus);
  qtyRow.appendChild(input);
  qtyRow.appendChild(plus);
  qtyWrap.appendChild(qtyLabel);
  qtyWrap.appendChild(qtyRow);

  const orderBtn = document.createElement("a");
  orderBtn.className = "btn btn-whatsapp btn-lg";
  orderBtn.href = "#";
  orderBtn.textContent = "Order Now on WhatsApp";
  orderBtn.addEventListener("click", function (e) {
    e.preventDefault();
    const colorName = product.colors[colorIndex].name;
    window.open(api.buildWhatsAppUrl(product, colorName, qty), "_blank", "noopener,noreferrer");
  });

  info.appendChild(h1);
  info.appendChild(priceRow);
  if (colorWrap) info.appendChild(colorWrap);
  info.appendChild(qtyWrap);
  info.appendChild(orderBtn);

  layout.appendChild(gallery);
  layout.appendChild(info);

  const prose = document.createElement("div");
  prose.className = "product-prose section";
  if (product.bodyHtml) {
    prose.innerHTML = product.bodyHtml;
  } else {
    const p = document.createElement("p");
    p.textContent = product.description;
    prose.appendChild(p);
  }

  root.appendChild(back);
  root.appendChild(layout);
  root.appendChild(prose);
})();