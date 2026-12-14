(function () {
  const WHATSAPP = "917303095509";

  const CATALOG = {
    ro: [
      {
        id: "ro-pureflow-7",
        name: "PureFlow RO 7-Stage",
        description: "Mineral retention RO with UV + UF for homes. Soft taste, steady flow.",
        mrp: 18999,
        price: 14999,
        colors: [
          { name: "White", hex: "#f4f7fb", image: "assets/products/ro-white.svg" },
          { name: "Black", hex: "#1c2430", image: "assets/products/ro-black.svg" },
          { name: "Blue", hex: "#1a6cf0", image: "assets/products/ro-blue.svg" },
        ],
      },
      {
        id: "ro-crystal-max",
        name: "Crystal Max Copper RO",
        description: "Copper-infused tank with smart LED indicators and low maintenance filters.",
        mrp: 22999,
        price: 17999,
        colors: [
          { name: "Silver", hex: "#c5ced8", image: "assets/products/ro-silver.svg" },
          { name: "Navy", hex: "#0b3d91", image: "assets/products/ro-navy.svg" },
        ],
      },
      {
        id: "ro-compact-wall",
        name: "AquaCompact Wall RO",
        description: "Space-saving wall mount for apartments. Quiet pump, easy service access.",
        mrp: 15999,
        price: 12499,
        colors: [
          { name: "White", hex: "#f4f7fb", image: "assets/products/ro-white.svg" },
          { name: "Grey", hex: "#8a96a8", image: "assets/products/ro-grey.svg" },
        ],
      },
    ],
    ionizer: [
      {
        id: "ion-alkaline-pro",
        name: "Alkaline Ionizer Pro",
        description: "pH-balanced ionized water with multi-plate electrolysis and digital display.",
        mrp: 34999,
        price: 27999,
        colors: [
          { name: "White", hex: "#f4f7fb", image: "assets/products/ion-white.svg" },
          { name: "Black", hex: "#1c2430", image: "assets/products/ion-black.svg" },
        ],
      },
      {
        id: "ion-home-slim",
        name: "Home Slim Ionizer",
        description: "Slim countertop unit for daily alkaline drinking water and cooking.",
        mrp: 26999,
        price: 21999,
        colors: [
          { name: "Silver", hex: "#c5ced8", image: "assets/products/ion-silver.svg" },
          { name: "Blue", hex: "#1a6cf0", image: "assets/products/ion-blue.svg" },
        ],
      },
      {
        id: "ion-family-plus",
        name: "Family Plus Ionizer",
        description: "High-output ionizer for larger families with preset water modes.",
        mrp: 39999,
        price: 32999,
        colors: [
          { name: "White", hex: "#f4f7fb", image: "assets/products/ion-white.svg" },
          { name: "Navy", hex: "#0b3d91", image: "assets/products/ion-navy.svg" },
        ],
      },
    ],
    "shink-ro": [
      {
        id: "shink-ultra",
        name: "Shink Ultra RO",
        description: "Shink series RO with enhanced membrane life and mineral cartridge.",
        mrp: 20999,
        price: 16499,
        colors: [
          { name: "White", hex: "#f4f7fb", image: "assets/products/shink-white.svg" },
          { name: "Blue", hex: "#1a6cf0", image: "assets/products/shink-blue.svg" },
        ],
      },
      {
        id: "shink-smart",
        name: "Shink Smart Touch RO",
        description: "Touch panel controls, auto flush, and TDS display for clear monitoring.",
        mrp: 24999,
        price: 19999,
        colors: [
          { name: "Black", hex: "#1c2430", image: "assets/products/shink-black.svg" },
          { name: "Silver", hex: "#c5ced8", image: "assets/products/shink-silver.svg" },
        ],
      },
      {
        id: "shink-mini",
        name: "Shink Mini Kitchen RO",
        description: "Compact under-sink friendly design with strong purification stages.",
        mrp: 17499,
        price: 13999,
        colors: [
          { name: "White", hex: "#f4f7fb", image: "assets/products/shink-white.svg" },
          { name: "Grey", hex: "#8a96a8", image: "assets/products/shink-grey.svg" },
        ],
      },
    ],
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

  function formatINR(n) {
    return "₹" + Number(n).toLocaleString("en-IN");
  }

  function saveLabel(mrp, price) {
    const pct = Math.round(((mrp - price) / mrp) * 100);
    return pct + "% off";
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

  function createProductCard(product) {
    const card = document.createElement("article");
    card.className = "product-card";
    card.dataset.productId = product.id;

    let colorIndex = 0;
    let qty = 1;

    const media = document.createElement("div");
    media.className = "product-media";
    const img = document.createElement("img");
    img.alt = product.name;
    img.src = product.colors[0].image;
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
    prices.innerHTML =
      '<span class="price-now">' +
      formatINR(product.price) +
      '</span><span class="price-mrp">' +
      formatINR(product.mrp) +
      '</span><span class="price-save">' +
      saveLabel(product.mrp, product.price) +
      "</span>";

    const colorWrap = document.createElement("div");
    const colorLabel = document.createElement("span");
    colorLabel.className = "field-label";
    colorLabel.textContent = "Color";
    const swatches = document.createElement("div");
    swatches.className = "swatches";
    swatches.setAttribute("role", "group");
    swatches.setAttribute("aria-label", "Choose color");

    product.colors.forEach(function (color, index) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "swatch";
      btn.style.background = color.hex;
      btn.title = color.name;
      btn.setAttribute("aria-label", color.name);
      btn.setAttribute("aria-pressed", index === 0 ? "true" : "false");
      btn.addEventListener("click", function () {
        colorIndex = index;
        img.src = color.image;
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

    const actions = document.createElement("div");
    actions.className = "product-actions";
    const orderBtn = document.createElement("a");
    orderBtn.className = "btn btn-whatsapp";
    orderBtn.href = buildWhatsAppUrl(product, product.colors[0].name, 1);
    orderBtn.target = "_blank";
    orderBtn.rel = "noopener noreferrer";
    orderBtn.textContent = "Order Now";
    orderBtn.addEventListener("click", function (e) {
      e.preventDefault();
      const colorName = product.colors[colorIndex].name;
      window.open(buildWhatsAppUrl(product, colorName, qty), "_blank", "noopener,noreferrer");
    });
    actions.appendChild(orderBtn);

    body.appendChild(title);
    body.appendChild(desc);
    body.appendChild(prices);
    body.appendChild(colorWrap);
    body.appendChild(qtyWrap);
    body.appendChild(actions);

    card.appendChild(media);
    card.appendChild(body);
    return card;
  }

  function mountCatalog() {
    const root = document.querySelector("[data-catalog]");
    if (!root) return;
    const key = root.getAttribute("data-catalog");
    const items = CATALOG[key] || [];
    root.innerHTML = "";
    items.forEach(function (product) {
      root.appendChild(createProductCard(product));
    });
  }

  document.addEventListener("DOMContentLoaded", mountCatalog);
})();
