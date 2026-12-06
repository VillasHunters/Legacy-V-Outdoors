// ===== 1. CONNECT TO YOUR DATABASE =====
var SUPABASE_URL = "https://lrvojhgnfefzwqhrwmph.supabase.co";
var SUPABASE_KEY = "sb_publishable_LinYTQfkW-6G8xwXIwmk0Q_RFLVatgI";

var db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// ===== 2. LOAD THE GEAR AND SHOW IT =====
async function loadGear() {
  var list = document.getElementById("gear-list");

  // Ask the database for every row in the gear table, sorted by brand
  var result = await db.from("gear").select("*").order("brand");

  // If something went wrong, show a message instead of a blank page
  if (result.error) {
    list.textContent = "Could not load gear: " + result.error.message;
    return;
  }

  var items = result.data;

  if (items.length === 0) {
    list.textContent = "No gear added yet.";
    return;
  }

  list.textContent = "";   // removes the "Loading gear..." message

  // Build one card for each row
  for (var i = 0; i < items.length; i++) {
    var item = items[i];

    var card = document.createElement("div");
    card.className = "gear-card";

    if (item.image_url) {
      var img = document.createElement("img");
      img.src = item.image_url;
      img.alt = item.name;
      card.appendChild(img);
    }

    var body = document.createElement("div");
    body.className = "gear-card-body";

    var brand = document.createElement("p");
    brand.className = "gear-brand";
    brand.textContent = item.brand || "";
    body.appendChild(brand);

    var name = document.createElement("h3");
    name.textContent = item.name;
    body.appendChild(name);

    if (item.description) {
      var description = document.createElement("p");
      description.textContent = item.description;
      body.appendChild(description);
    }

    if (item.buy_link) {
      var link = document.createElement("a");
      link.className = "button";
      link.href = item.buy_link;
      link.target = "_blank";    // opens the store in a new tab
      link.rel = "noopener";
      link.textContent = "WHERE TO BUY";
      body.appendChild(link);
    }

    card.appendChild(body);
    list.appendChild(card);
  }
}

loadGear();
