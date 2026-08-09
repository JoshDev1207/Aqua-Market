/* ==========================================================================
   AQUA MARKET — Data layer
   Seed listings + localStorage helpers for user-submitted listings
   and reservations. No backend — everything persists in the browser.
   ========================================================================== */

var AquaData = (function () {
  "use strict";

  var STORAGE_LISTINGS = "aquaMarket_userListings";
  var STORAGE_RESERVATIONS = "aquaMarket_reservations";

  /* Seed catalogue — ten real listings covering sale + trade */
  var SEED_LISTINGS = [
    {
      id: "AQM-1001",
      name: "Crowntail Betta \u2013 Galaxy Blue",
      species: "Betta splendens",
      category: "betta",
      type: "sale",
      price: 450,
      tradeFor: null,
      seller: "BoholBettas",
      location: "Tagbilaran City",
      image: "https://images.pexels.com/photos/17984109/pexels-photo-17984109.jpeg?auto=compress&cs=tinysrgb&w=800",
      description: "Deep blue crowntail with sharp, fully-reduced webbing and strong ray extension. Calm temperament and already eating pellets and frozen bloodworms well. Best kept alone or with peaceful bottom dwellers in a 5-gallon tank or larger.",
      featured: true
    },
    {
      id: "AQM-1002",
      name: "Fancy Ranchu Goldfish (Pair)",
      species: "Carassius auratus",
      category: "goldfish",
      type: "sale",
      price: 1200,
      tradeFor: null,
      seller: "Isla Fish Co.",
      location: "Panglao",
      image: "https://images.pexels.com/photos/4365564/pexels-photo-4365564.jpeg?auto=compress&cs=tinysrgb&w=800",
      description: "Matched pair of young ranchu, smooth-backed with a developing wen. Raised outdoors on a varied diet of pellets and duckweed. Hardy, active eaters \u2014 a solid starter pair for a pond or a 40-gallon-plus tank.",
      featured: false
    },
    {
      id: "AQM-1003",
      name: "Kohaku Koi \u2013 8 in",
      species: "Cyprinus rubrofuscus",
      category: "koi",
      type: "sale",
      price: 3500,
      tradeFor: null,
      seller: "Loon Koi Farm",
      location: "Loon",
      image: "https://images.pexels.com/photos/28536474/pexels-photo-28536474.jpeg?auto=compress&cs=tinysrgb&w=800",
      description: "Clean white ground with a bold, unbroken red pattern along the back. Farm-raised in aerated ponds, dewormed and quarantined for three weeks before listing. Will outgrow an aquarium \u2014 a pond or large stock tank is recommended.",
      featured: true
    },
    {
      id: "AQM-1004",
      name: "Silver Arowana \u2013 10 in",
      species: "Osteoglossum bicirrhosum",
      category: "arowana",
      type: "sale",
      price: 8500,
      tradeFor: null,
      seller: "Tagbilaran Exotics",
      location: "Tagbilaran City",
      image: "https://images.pexels.com/photos/30663720/pexels-photo-30663720.jpeg?auto=compress&cs=tinysrgb&w=800",
      description: "Feeding confidently on pellets, crickets, and prawns. Straight barbels, no fin curl. Needs a tightly-covered tank of at least 150 gallons as it matures \u2014 arowana are strong jumpers. Viewing by appointment.",
      featured: true
    },
    {
      id: "AQM-1005",
      name: "Blue Discus (Juvenile Pair)",
      species: "Symphysodon aequifasciatus",
      category: "discus",
      type: "trade",
      price: null,
      tradeFor: "Looking to trade for a Super Red Flowerhorn or a high-grade halfmoon betta.",
      seller: "Dauis Discus",
      location: "Dauis",
      image: "https://images.pexels.com/photos/78790/perch-cichlid-discus-cichlid-freshwater-fish-78790.jpeg?auto=compress&cs=tinysrgb&w=800",
      description: "Captive-bred juveniles, round-bodied and eating flake and a beef-heart mix. Raised in soft, warm water alongside their parents. Would rather trade than sell \u2014 open to reasonable offers.",
      featured: true
    },
    {
      id: "AQM-1006",
      name: "Super Red Flowerhorn",
      species: "Amphilophus citrinellus \u00d7 hybrid",
      category: "flowerhorn",
      type: "trade",
      price: null,
      tradeFor: "Looking for an Arowana, or a serious cash-plus-trade offer.",
      seller: "Cortes Cichlids",
      location: "Cortes",
      image: "https://images.pexels.com/photos/18256861/pexels-photo-18256861.jpeg?auto=compress&cs=tinysrgb&w=800",
      description: "Developing a prominent nuchal hump and deep red pigmentation across the flanks. Bold personality and hand-feeds from the glass. Territorial \u2014 needs its own tank. Open to a viewing before any trade is agreed.",
      featured: true
    },
    {
      id: "AQM-1007",
      name: "Silver Angelfish (Trio)",
      species: "Pterophyllum scalare",
      category: "angelfish",
      type: "sale",
      price: 600,
      tradeFor: null,
      seller: "Baclayon Aquatics",
      location: "Baclayon",
      image: "https://images.pexels.com/photos/1739809/pexels-photo-1739809.jpeg?auto=compress&cs=tinysrgb&w=800",
      description: "Three young angels raised together with no fin nipping. Classic silver coloring with faint vertical banding. Great starter angels for a planted 20-gallon-plus community tank.",
      featured: true
    },
    {
      id: "AQM-1008",
      name: "Neon Tetra (School of 10)",
      species: "Paracheirodon innesi",
      category: "tetra",
      type: "sale",
      price: 380,
      tradeFor: null,
      seller: "Tubigon Tropicals",
      location: "Tubigon",
      image: "https://images.pexels.com/photos/36851956/pexels-photo-36851956.jpeg?auto=compress&cs=tinysrgb&w=800",
      description: "Ten healthy, evenly-sized neons with tight schooling behavior and no visible signs of neon tetra disease. Kept in soft, slightly acidic water \u2014 they'll color up further in a similarly planted tank.",
      featured: false
    },
    {
      id: "AQM-1009",
      name: "Halfmoon Betta \u2013 Copper Gold",
      species: "Betta splendens",
      category: "betta",
      type: "sale",
      price: 550,
      tradeFor: null,
      seller: "BoholBettas",
      location: "Tagbilaran City",
      image: "https://images.pexels.com/photos/15671714/pexels-photo-15671714.jpeg?auto=compress&cs=tinysrgb&w=800",
      description: "Full 180-degree fin spread with a metallic copper-to-gold gradient. Show-quality form, calm, and flares readily. Kept in a divided tank with no fin damage. Includes a small bottle of blackwater extract.",
      featured: false
    },
    {
      id: "AQM-1010",
      name: "Panda Corydoras (School of 6)",
      species: "Corydoras panda",
      category: "corydoras",
      type: "trade",
      price: null,
      tradeFor: "Looking for a bristlenose pleco, or healthy aquatic plants (anubias, java fern, etc).",
      seller: "Panglao Aquascapes",
      location: "Panglao",
      image: "https://images.pexels.com/photos/32224428/pexels-photo-32224428.jpeg?auto=compress&cs=tinysrgb&w=800",
      description: "Six active, same-batch panda corys with whiskers intact, always foraging together. Would rather trade toward a cleanup crew or plants for a new aquascape build.",
      featured: false
    }
  ];

  var CATEGORY_LABELS = {
    betta: "Betta",
    goldfish: "Goldfish",
    koi: "Koi",
    arowana: "Arowana",
    discus: "Discus",
    flowerhorn: "Flowerhorn",
    angelfish: "Angelfish",
    tetra: "Tetra",
    corydoras: "Corydoras",
    other: "Other"
  };

  function safeParse(json, fallback) {
    try {
      var v = JSON.parse(json);
      return v === null || v === undefined ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }

  function getUserListings() {
    try {
      return safeParse(localStorage.getItem(STORAGE_LISTINGS), []);
    } catch (e) {
      return [];
    }
  }

  function getAllListings() {
    var user = getUserListings();
    /* newest user listings first, then seed catalogue */
    return user.concat(SEED_LISTINGS);
  }

  function getListingById(id) {
    var all = getAllListings();
    for (var i = 0; i < all.length; i++) {
      if (all[i].id === id) return all[i];
    }
    return null;
  }

  function addListing(listing) {
    var user = getUserListings();
    listing.id = "AQM-U" + Date.now().toString().slice(-6);
    listing.featured = false;
    user.unshift(listing);
    try {
      localStorage.setItem(STORAGE_LISTINGS, JSON.stringify(user));
    } catch (e) { /* storage unavailable — proceed without persistence */ }
    return listing;
  }

  function getReservations() {
    try {
      return safeParse(localStorage.getItem(STORAGE_RESERVATIONS), []);
    } catch (e) {
      return [];
    }
  }

  function addReservation(entry) {
    var list = getReservations();
    list.push(entry);
    try {
      localStorage.setItem(STORAGE_RESERVATIONS, JSON.stringify(list));
    } catch (e) { /* ignore */ }
    return list;
  }

  function removeReservation(listingId) {
    var list = getReservations().filter(function (r) { return r.listingId !== listingId; });
    try {
      localStorage.setItem(STORAGE_RESERVATIONS, JSON.stringify(list));
    } catch (e) { /* ignore */ }
    return list;
  }

  function isReserved(listingId) {
    var list = getReservations();
    for (var i = 0; i < list.length; i++) {
      if (list[i].listingId === listingId) return true;
    }
    return false;
  }

  return {
    getAllListings: getAllListings,
    getListingById: getListingById,
    addListing: addListing,
    getReservations: getReservations,
    addReservation: addReservation,
    removeReservation: removeReservation,
    isReserved: isReserved,
    categoryLabels: CATEGORY_LABELS
  };
})();
