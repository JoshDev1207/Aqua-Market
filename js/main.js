/* ==========================================================================
   AQUA MARKET — main.js
   Navigation, landing + scroll animations, fish card rendering,
   quick-view / trade modals, reservations drawer, marketplace filters,
   and the sell/trade form. Vanilla JS, no build step, no ES modules
   (kept as plain scripts so the zip runs straight from file://).
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------
     Small helpers
     ------------------------------------------------------------------ */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function escapeHTML(str) {
    return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function peso(n) {
    if (n === null || n === undefined) return "";
    return "\u20B1" + Number(n).toLocaleString("en-PH");
  }
  function qs(name) {
    var params = new URLSearchParams(window.location.search);
    return params.get(name);
  }

  var ICON = {
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    swap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l6 6L20 6"/></svg>'
  };

  /* ==================================================================
     HEADER — sticky shadow, mobile menu
     ================================================================== */
  function initHeader() {
    var header = $("#siteHeader");
    if (header) {
      var onScroll = function () {
        if (window.scrollY > 12) header.classList.add("is-scrolled");
        else header.classList.remove("is-scrolled");
      };
      document.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    var toggle = $("#menuToggle"), nav = $("#mobileNav"), scrim = $("#scrim"), closeBtn = $("#mobileNavClose");
    function openMenu() {
      toggle.classList.add("is-open");
      nav.classList.add("is-open");
      scrim.classList.add("is-open");
      document.body.style.overflow = "hidden";
    }
    function closeMenu() {
      toggle.classList.remove("is-open");
      nav.classList.remove("is-open");
      scrim.classList.remove("is-open");
      document.body.style.overflow = "";
    }
    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        nav.classList.contains("is-open") ? closeMenu() : openMenu();
      });
      scrim.addEventListener("click", closeMenu);
      if (closeBtn) closeBtn.addEventListener("click", closeMenu);
      $all("#mobileNav a").forEach(function (a) { a.addEventListener("click", closeMenu); });
    }

    /* highlight active nav link */
    var path = window.location.pathname.split("/").pop() || "index.html";
    $all(".main-nav a, .mobile-nav a").forEach(function (a) {
      var href = a.getAttribute("href").split("#")[0] || "index.html";
      if (href === path || (path === "" && href === "index.html")) a.classList.add("active");
    });
  }

  /* ==================================================================
     HERO — landing sequence, triggered via JS on load
     ================================================================== */
  function initHeroLanding() {
    if (!$(".hero")) return;
    window.requestAnimationFrame(function () {
      setTimeout(function () { document.body.classList.add("is-loaded"); }, 120);
    });
    var scrollBtn = $("#heroScrollBtn");
    if (scrollBtn) {
      scrollBtn.addEventListener("click", function () {
        var target = $("#afterHero");
        if (target) target.scrollIntoView({ behavior: "smooth" });
      });
    }
  }

  /* ==================================================================
     SCROLL REVEAL + STAT COUNTERS
     ================================================================== */
  function initScrollReveal() {
    var targets = $all("[data-reveal], [data-reveal-group]");
    if (!targets.length) return;
    if (!("IntersectionObserver" in window)) {
      targets.forEach(function (t) { t.classList.add("in-view"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -60px 0px" });
    targets.forEach(function (t) { io.observe(t); });
  }

  function animateCount(el, target) {
    var duration = 1400, startTime = null;
    var suffix = el.getAttribute("data-suffix") || "";
    function step(ts) {
      if (!startTime) startTime = ts;
      var progress = Math.min((ts - startTime) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased).toLocaleString() + suffix;
      if (progress < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  function initStatCounters() {
    var stats = $all("[data-count]");
    if (!stats.length || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target, Number(entry.target.getAttribute("data-count")));
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    stats.forEach(function (s) { io.observe(s); });
  }

  /* ==================================================================
     BACK TO TOP
     ================================================================== */
  function initBackToTop() {
    var btn = $("#backToTop");
    if (!btn) return;
    document.addEventListener("scroll", function () {
      if (window.scrollY > 700) btn.classList.add("is-visible");
      else btn.classList.remove("is-visible");
    }, { passive: true });
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ==================================================================
     TOASTS
     ================================================================== */
  function showToast(message) {
    var stack = $("#toastStack");
    if (!stack) return;
    var toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = '<span class="toast-icon">' + ICON.check + "</span><span>" + escapeHTML(message) + "</span>";
    stack.appendChild(toast);
    requestAnimationFrame(function () { toast.classList.add("is-visible"); });
    setTimeout(function () {
      toast.classList.remove("is-visible");
      setTimeout(function () { toast.remove(); }, 300);
    }, 3600);
  }

  /* ==================================================================
     FISH CARD RENDERING (shared by featured grid + marketplace grid)
     ================================================================== */
  function fishCardHTML(listing) {
    var tag = listing.type === "sale"
      ? '<span class="hang-tag hang-tag--sale">' + peso(listing.price) + "</span>"
      : '<span class="hang-tag hang-tag--trade">' + ICON.swap + " Trade</span>";
    var actionLabel = listing.type === "sale" ? "Reserve This Fish" : "Propose a Trade";
    var actionKind = listing.type === "sale" ? "reserve" : "trade";
    var tradeNote = listing.type === "trade"
      ? '<p class="fish-card-trade-note">' + escapeHTML(listing.tradeFor) + "</p>" : "";
    return (
      '<article class="fish-card" data-reveal>' +
        '<div class="fish-card-media" data-action="quick-view" data-id="' + listing.id + '">' +
          '<img src="' + listing.image + '" alt="' + escapeHTML(listing.name) + '" loading="lazy">' +
          tag +
        "</div>" +
        '<div class="fish-card-body">' +
          '<h3 class="fish-card-name">' + escapeHTML(listing.name) + "</h3>" +
          '<p class="fish-card-species sci-name">' + escapeHTML(listing.species) + "</p>" +
          '<p class="fish-card-meta">' + ICON.pin + " " + escapeHTML(listing.seller) + " \u00b7 " + escapeHTML(listing.location) + "</p>" +
          tradeNote +
          '<button class="btn btn-outline btn-sm fish-card-action" data-action="' + actionKind + '" data-id="' + listing.id + '">' + actionLabel + "</button>" +
        "</div>" +
      "</article>"
    );
  }

  function renderGrid(container, listings) {
    if (!container) return;
    container.innerHTML = listings.map(fishCardHTML).join("");
    initScrollReveal();
  }

  /* ==================================================================
     FEATURED GRID — index.html
     ================================================================== */
  function initFeaturedGrid() {
    var grid = $("#featuredGrid");
    if (!grid) return;
    var all = AquaData.getAllListings();
    var featured = all.filter(function (l) { return l.featured; }).slice(0, 6);
    if (featured.length < 6) {
      var rest = all.filter(function (l) { return !l.featured; });
      featured = featured.concat(rest).slice(0, 6);
    }
    renderGrid(grid, featured);
  }

  /* ==================================================================
     MARKETPLACE GRID + FILTERS — marketplace.html
     ================================================================== */
  function initMarketplace() {
    var grid = $("#marketplaceGrid");
    if (!grid) return;

    var state = { type: "all", category: "all", search: "", sort: "newest" };
    var typeParam = qs("type");
    if (typeParam === "sale" || typeParam === "trade") state.type = typeParam;

    var pills = $all(".filter-pill");
    var categorySelect = $("#categoryFilter");
    var sortSelect = $("#sortFilter");
    var searchInput = $("#marketplaceSearch");
    var countEl = $("#resultsCount");
    var emptyState = $("#emptyState");

    function apply() {
      var all = AquaData.getAllListings();
      var list = all.filter(function (l) {
        if (state.type !== "all" && l.type !== state.type) return false;
        if (state.category !== "all" && l.category !== state.category) return false;
        if (state.search) {
          var haystack = (l.name + " " + l.species + " " + l.seller + " " + l.location).toLowerCase();
          if (haystack.indexOf(state.search.toLowerCase()) === -1) return false;
        }
        return true;
      });

      if (state.sort === "price-asc") {
        list.sort(function (a, b) { return (a.price === null ? Infinity : a.price) - (b.price === null ? Infinity : b.price); });
      } else if (state.sort === "price-desc") {
        list.sort(function (a, b) { return (b.price === null ? -1 : b.price) - (a.price === null ? -1 : a.price); });
      }
      /* "newest" keeps natural order — user listings are already unshifted first */

      renderGrid(grid, list);
      if (countEl) countEl.textContent = list.length + (list.length === 1 ? " fish listed" : " fish listed");
      if (emptyState) emptyState.style.display = list.length ? "none" : "block";
    }

    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        pills.forEach(function (p) { p.classList.remove("is-active"); });
        pill.classList.add("is-active");
        state.type = pill.getAttribute("data-type");
        apply();
      });
    });
    if (categorySelect) categorySelect.addEventListener("change", function () { state.category = categorySelect.value; apply(); });
    if (sortSelect) sortSelect.addEventListener("change", function () { state.sort = sortSelect.value; apply(); });
    if (searchInput) {
      var debounceTimer;
      searchInput.addEventListener("input", function () {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(function () { state.search = searchInput.value.trim(); apply(); }, 180);
      });
    }
    var resetBtn = $("#resetFilters");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        state = { type: "all", category: "all", search: "", sort: "newest" };
        pills.forEach(function (p) { p.classList.remove("is-active"); });
        pills[0].classList.add("is-active");
        if (categorySelect) categorySelect.value = "all";
        if (sortSelect) sortSelect.value = "newest";
        if (searchInput) searchInput.value = "";
        apply();
      });
    }

    /* reflect ?type= from a hero/CTA deep link on the initial pill state */
    pills.forEach(function (p) {
      if (p.getAttribute("data-type") === state.type) p.classList.add("is-active");
      else p.classList.remove("is-active");
    });

    apply();
  }

  /* ==================================================================
     QUICK VIEW MODAL + RESERVE / TRADE FLOW
     ================================================================== */
  function initQuickView() {
    var overlay = $("#quickViewOverlay");
    if (!overlay) return;

    var infoPane = $("#quickViewInfo"), formPane = $("#quickViewForm"), successPane = $("#quickViewSuccess");
    var current = null;

    function reset() {
      infoPane.style.display = "block";
      formPane.style.display = "none";
      successPane.style.display = "none";
      $("#qvOfferGroup").style.display = "none";
      $all(".modal-form-group", formPane).forEach(function (g) { g.classList.remove("has-error"); });
      $("#qvBuyerName").value = "";
      $("#qvBuyerContact").value = "";
      $("#qvOffer").value = "";
      $("#qvNote").value = "";
    }

    function openInfo(listing) {
      current = listing;
      reset();
      $("#qvImage").src = listing.image;
      $("#qvImage").alt = listing.name;
      $("#qvName").textContent = listing.name;
      $("#qvSpecies").textContent = listing.species;
      $("#qvSeller").textContent = listing.seller;
      $("#qvLocation").textContent = listing.location;
      $("#qvType").textContent = listing.type === "sale" ? "For Sale" : "For Trade";
      $("#qvDescription").textContent = listing.description;
      var priceEl = $("#qvPrice");
      if (listing.type === "sale") {
        priceEl.textContent = peso(listing.price);
        priceEl.style.display = "block";
      } else {
        priceEl.textContent = "Trade: " + listing.tradeFor;
        priceEl.style.display = "block";
      }
      var actionBtn = $("#qvActionBtn");
      actionBtn.textContent = listing.type === "sale" ? "Reserve This Fish" : "Propose a Trade";
      overlay.classList.add("is-open");
      document.body.style.overflow = "hidden";
    }

    function openForm(listing) {
      current = listing;
      reset();
      infoPane.style.display = "none";
      formPane.style.display = "block";
      var isTrade = listing.type === "trade";
      $("#qvFormTitle").textContent = isTrade ? "Propose a Trade" : "Reserve This Fish";
      $("#qvFormSub").textContent = isTrade
        ? "Tell " + listing.seller + " what you'd like to offer for the " + listing.name + "."
        : "Send your details to " + listing.seller + " to reserve the " + listing.name + ". They'll follow up to arrange pickup or delivery.";
      $("#qvOfferGroup").style.display = isTrade ? "block" : "none";
      overlay.classList.add("is-open");
      document.body.style.overflow = "hidden";
    }

    function close() {
      overlay.classList.remove("is-open");
      document.body.style.overflow = "";
    }

    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) close();
    });
    $all("[data-action='close-modal']", overlay).forEach(function (b) { b.addEventListener("click", close); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && overlay.classList.contains("is-open")) close();
    });

    $("#qvActionBtn").addEventListener("click", function () { openForm(current); });

    $("#qvSubmitBtn").addEventListener("click", function () {
      var nameEl = $("#qvBuyerName"), contactEl = $("#qvBuyerContact"), offerEl = $("#qvOffer");
      var valid = true;
      [nameEl, contactEl].forEach(function (el) {
        var group = el.closest(".modal-form-group");
        if (!el.value.trim()) { group.classList.add("has-error"); valid = false; }
        else group.classList.remove("has-error");
      });
      if (current.type === "trade") {
        var offerGroup = offerEl.closest(".modal-form-group");
        if (!offerEl.value.trim()) { offerGroup.classList.add("has-error"); valid = false; }
        else offerGroup.classList.remove("has-error");
      }
      if (!valid) return;

      AquaData.addReservation({
        listingId: current.id,
        name: current.name,
        image: current.image,
        type: current.type,
        price: current.price,
        seller: current.seller,
        buyerName: nameEl.value.trim(),
        buyerContact: contactEl.value.trim(),
        offer: offerEl.value.trim(),
        note: $("#qvNote").value.trim(),
        ts: Date.now()
      });
      updateReservationBadge();

      infoPane.style.display = "none";
      formPane.style.display = "none";
      successPane.style.display = "block";
      $("#qvSuccessTitle").textContent = current.type === "trade" ? "Trade proposal sent!" : "Reservation requested!";
      $("#qvSuccessSub").textContent = current.seller + " will reach out to " + contactEl.value.trim() + " to arrange the next step.";

      setTimeout(function () {
        close();
        showToast(current.type === "trade" ? "Trade proposal sent to " + current.seller : current.name + " added to your reservations");
      }, 1600);
    });

    /* event delegation for any [data-action="quick-view" | "reserve" | "trade"] on the page */
    document.addEventListener("click", function (e) {
      var el = e.target.closest("[data-action]");
      if (!el) return;
      var action = el.getAttribute("data-action");
      if (action !== "quick-view" && action !== "reserve" && action !== "trade") return;
      var listing = AquaData.getListingById(el.getAttribute("data-id"));
      if (!listing) return;
      if (action === "quick-view") openInfo(listing);
      else openForm(listing);
    });
  }

  /* ==================================================================
     RESERVATIONS DRAWER
     ================================================================== */
  function updateReservationBadge() {
    var badge = $("#reservationsBadge");
    if (!badge) return;
    var count = AquaData.getReservations().length;
    badge.textContent = count;
    if (count > 0) {
      badge.classList.add("show");
      badge.classList.remove("pulse");
      void badge.offsetWidth;
      badge.classList.add("pulse");
    } else {
      badge.classList.remove("show");
    }
  }

  function initReservationDrawer() {
    var btn = $("#reservationsBtn");
    var overlay = $("#drawerOverlay");
    if (!btn || !overlay) return;
    var body = $("#drawerBody");

    function render() {
      var list = AquaData.getReservations();
      if (!list.length) {
        body.innerHTML =
          '<div class="drawer-empty">' + ICON.pin.replace("currentColor", "currentColor") +
          "<p>No reservations yet. Browse the marketplace and reserve or propose a trade on any listing.</p></div>";
        return;
      }
      body.innerHTML = list.map(function (r) {
        var priceLine = r.type === "sale" ? peso(r.price) : "Trade offer: " + escapeHTML(r.offer || "\u2014");
        return (
          '<div class="drawer-item">' +
            '<img src="' + r.image + '" alt="' + escapeHTML(r.name) + '">' +
            '<div class="drawer-item-body">' +
              '<div class="drawer-item-name">' + escapeHTML(r.name) + "</div>" +
              '<div class="drawer-item-meta">' + escapeHTML(r.seller) + " \u00b7 " + (r.type === "sale" ? "Reservation" : "Trade proposal") + "</div>" +
              '<div class="drawer-item-price">' + priceLine + "</div>" +
              '<button class="drawer-item-remove" data-remove="' + r.listingId + '">Cancel</button>' +
            "</div>" +
          "</div>"
        );
      }).join("");
    }

    function open() { render(); overlay.classList.add("is-open"); document.body.style.overflow = "hidden"; }
    function close() { overlay.classList.remove("is-open"); document.body.style.overflow = ""; }

    btn.addEventListener("click", open);
    overlay.addEventListener("click", function (e) { if (e.target === overlay) close(); });
    $all("[data-action='close-drawer']", overlay).forEach(function (b) { b.addEventListener("click", close); });
    body.addEventListener("click", function (e) {
      var rm = e.target.closest("[data-remove]");
      if (!rm) return;
      AquaData.removeReservation(rm.getAttribute("data-remove"));
      updateReservationBadge();
      render();
    });

    updateReservationBadge();
  }

  /* ==================================================================
     NEWSLETTER (footer) — front-end only, confirms via toast
     ================================================================== */
  function initNewsletter() {
    var form = $("#newsletterForm");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = $("input", form);
      if (!input.value.trim() || !input.value.includes("@")) {
        input.focus();
        return;
      }
      showToast("You're on the list \u2014 thanks for subscribing!");
      input.value = "";
    });
  }

  /* ==================================================================
     SELL / TRADE FORM — sell.html
     ================================================================== */
  function initSellForm() {
    var form = $("#sellForm");
    if (!form) return;

    var typeRadios = $all('input[name="listingType"]', form);
    var priceGroup = $("#priceGroup");
    var tradeGroup = $("#tradeForGroup");
    var dropzone = $("#dropzone");
    var fileInput = $("#photoInput");
    var previewImg = $("#dropzonePreview");
    var photoDataUrl = null;

    var previewCard = $("#livePreviewCard");
    var previewPlaceholder = $("#previewPlaceholder");

    function currentType() {
      var checked = typeRadios.filter(function (r) { return r.checked; })[0];
      return checked ? checked.value : "sale";
    }

    function updateTypeUI() {
      var isTrade = currentType() === "trade";
      priceGroup.style.display = isTrade ? "none" : "block";
      tradeGroup.style.display = isTrade ? "block" : "none";
    }
    typeRadios.forEach(function (r) { r.addEventListener("change", function () { updateTypeUI(); updatePreview(); }); });
    updateTypeUI();

    /* photo dropzone */
    function handleFile(file) {
      if (!file || file.type.indexOf("image/") !== 0) return;
      var reader = new FileReader();
      reader.onload = function (e) {
        var img = new Image();
        img.onload = function () {
          var maxW = 720;
          var scale = Math.min(1, maxW / img.width);
          var canvas = document.createElement("canvas");
          canvas.width = img.width * scale;
          canvas.height = img.height * scale;
          var ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          photoDataUrl = canvas.toDataURL("image/jpeg", 0.85);
          previewImg.src = photoDataUrl;
          dropzone.classList.add("has-image");
          updatePreview();
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    }
    if (dropzone && fileInput) {
      fileInput.addEventListener("change", function () { handleFile(fileInput.files[0]); });
      ["dragenter", "dragover"].forEach(function (evt) {
        dropzone.addEventListener(evt, function (e) { e.preventDefault(); dropzone.classList.add("is-dragover"); });
      });
      ["dragleave", "drop"].forEach(function (evt) {
        dropzone.addEventListener(evt, function (e) { e.preventDefault(); dropzone.classList.remove("is-dragover"); });
      });
      dropzone.addEventListener("drop", function (e) {
        if (e.dataTransfer.files && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
      });
    }

    /* live preview card */
    function updatePreview() {
      var name = $("#fishName").value.trim();
      var speciesSel = $("#speciesSelect");
      var species = speciesSel.value === "other"
        ? $("#speciesOther").value.trim()
        : (speciesSel.selectedOptions[0] ? speciesSel.selectedOptions[0].text : "");
      var seller = $("#sellerName").value.trim() || "Your Shop Name";
      var location = $("#locationSelect").value || "Bohol";
      var type = currentType();
      var price = $("#priceInput").value;
      var tradeFor = $("#tradeForInput").value.trim();

      if (!name && !photoDataUrl) {
        previewPlaceholder.style.display = "flex";
        previewCard.style.display = "none";
        return;
      }
      previewPlaceholder.style.display = "none";
      previewCard.style.display = "flex";

      $("#pvImage").src = photoDataUrl || "https://images.pexels.com/photos/4365564/pexels-photo-4365564.jpeg?auto=compress&cs=tinysrgb&w=800";
      $("#pvName").textContent = name || "Your fish's name";
      $("#pvSpecies").textContent = species && speciesSel.value !== "" ? species : "Species";
      $("#pvMeta").innerHTML = ICON.pin + " " + escapeHTML(seller) + " \u00b7 " + escapeHTML(location);

      var tagWrap = $("#pvTag");
      if (type === "sale") {
        tagWrap.className = "hang-tag hang-tag--sale";
        tagWrap.innerHTML = price ? peso(price) : "\u20B1\u2014";
      } else {
        tagWrap.className = "hang-tag hang-tag--trade";
        tagWrap.innerHTML = ICON.swap + " Trade";
      }
      $("#pvTradeNote").textContent = type === "trade" && tradeFor ? tradeFor : "";
      $("#pvTradeNote").style.display = type === "trade" && tradeFor ? "block" : "none";
    }

    ["input", "change"].forEach(function (evt) {
      form.addEventListener(evt, function (e) {
        if (e.target.id === "speciesOther" || e.target.id === "speciesSelect") toggleSpeciesOther();
        updatePreview();
      });
    });

    function toggleSpeciesOther() {
      var isOther = $("#speciesSelect").value === "other";
      $("#speciesOtherGroup").style.display = isOther ? "block" : "none";
    }
    toggleSpeciesOther();

    /* validation + submit */
    function setError(id, hasError) {
      var group = document.getElementById(id).closest(".form-group");
      group.classList.toggle("has-error", hasError);
      return !hasError;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var isTrade = currentType() === "trade";
      var valid = true;

      valid = setError("fishName", !$("#fishName").value.trim()) && valid;
      valid = setError("speciesSelect", !$("#speciesSelect").value) && valid;
      if ($("#speciesSelect").value === "other") {
        valid = setError("speciesOther", !$("#speciesOther").value.trim()) && valid;
      }
      if (isTrade) {
        valid = setError("tradeForInput", !$("#tradeForInput").value.trim()) && valid;
      } else {
        valid = setError("priceInput", !$("#priceInput").value || Number($("#priceInput").value) <= 0) && valid;
      }
      valid = setError("descriptionInput", !$("#descriptionInput").value.trim()) && valid;
      valid = setError("sellerName", !$("#sellerName").value.trim()) && valid;
      valid = setError("locationSelect", !$("#locationSelect").value) && valid;
      valid = setError("contactInput", !$("#contactInput").value.trim()) && valid;

      var dzGroup = dropzone.closest(".form-group");
      if (!photoDataUrl) { dzGroup.classList.add("has-error"); valid = false; } else { dzGroup.classList.remove("has-error"); }

      if (!valid) {
        var firstError = $(".form-group.has-error", form);
        if (firstError) firstError.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }

      var speciesLabel = $("#speciesSelect").value === "other" ? $("#speciesOther").value.trim() : $("#speciesSelect").selectedOptions[0].text;
      var categoryValue = $("#speciesSelect").value === "other" ? "other" : $("#speciesSelect").value;

      var listing = {
        name: $("#fishName").value.trim(),
        species: speciesLabel,
        category: categoryValue,
        type: isTrade ? "trade" : "sale",
        price: isTrade ? null : Number($("#priceInput").value),
        tradeFor: isTrade ? $("#tradeForInput").value.trim() : null,
        seller: $("#sellerName").value.trim(),
        location: $("#locationSelect").value,
        image: photoDataUrl,
        description: $("#descriptionInput").value.trim()
      };
      var saved = AquaData.addListing(listing);

      $("#sellFormWrap").style.display = "none";
      var success = $("#sellSuccess");
      success.classList.add("is-visible");
      $("#successListingLink").href = "marketplace.html?type=" + (isTrade ? "trade" : "sale");
      showToast(listing.name + " is now listed on the marketplace!");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    $("#listAnotherBtn") && $("#listAnotherBtn").addEventListener("click", function () {
      form.reset();
      photoDataUrl = null;
      dropzone.classList.remove("has-image");
      updateTypeUI();
      toggleSpeciesOther();
      updatePreview();
      $("#sellSuccess").classList.remove("is-visible");
      $("#sellFormWrap").style.display = "block";
      $all(".form-group", form).forEach(function (g) { g.classList.remove("has-error"); });
    });

    updatePreview();
  }

  /* ==================================================================
     INIT
     ================================================================== */
  document.addEventListener("DOMContentLoaded", function () {
    initHeader();
    initHeroLanding();
    initScrollReveal();
    initStatCounters();
    initBackToTop();
    initNewsletter();
    initFeaturedGrid();
    initMarketplace();
    initQuickView();
    initReservationDrawer();
    initSellForm();
  });
})();
