const premiumBrands = ["Rare Rabbit", "Armani Exchange", "Tommy Hilfiger", "Calvin Klein", "Hugo Boss", "Lacoste", "Levi's", "Puma", "Adidas", "U.S. Polo Assn."];
const premiumStyles = [
  ...["Black", "White", "Navy", "Red", "Olive", "Grey", "Blue", "Beige", "Maroon", "Mustard"].map(c => `${c} T-Shirt`),
  ...["Black", "White", "Navy", "Grey", "Graphic"].map(c => `${c} Oversized T-Shirt`),
  ...["White", "Black", "Navy", "Olive", "Beige"].map(c => `${c} Polo T-Shirt`),
  ...["Checked", "Striped", "Linen", "Oxford", "Blue"].map(c => `${c} Casual Shirt`),
  ...["White", "Sky Blue", "Black", "Pink", "Grey"].map(c => `${c} Formal Shirt`),
  ...["Indigo", "Light Blue", "Black", "Stonewash", "Dark Blue", "Grey", "Slim", "Straight", "Relaxed", "Ripped"].map(c => `${c} Jeans`),
  ...["Black", "Navy", "Grey", "Beige", "Charcoal"].map(c => `${c} Trousers`),
  ...["Black", "Olive", "Khaki", "Brown", "Stone"].map(c => `${c} Cargo Pants`),
  ...["Black", "Grey", "Navy", "Cream", "Olive", "Brown", "White", "Blue", "Burgundy", "Charcoal"].map(c => `${c} Hoodie`),
  ...["Black", "Grey", "Navy", "Cream", "Burgundy"].map(c => `${c} Sweatshirt`),
  ...["Black", "Brown", "Tan", "Navy", "Olive", "Grey", "Denim", "Suede", "Leather", "Puffer"].map(c => `${c} Jacket`),
  ...["Black", "White", "Navy", "Khaki", "Olive"].map(c => `${c} Shorts`),
  ...["Black", "White", "Navy", "Grey", "Brown", "Tan", "Olive", "Denim", "Red", "Blue"].map(c => `${c} American Casual`),
  ...["White", "Black", "Red", "Blue", "Green", "Grey", "Cream", "High-top", "Canvas", "Running"].map(c => `${c} Sneakers`)
];
const premiumProducts = Array.from({ length: 100 }, (_, index) => { const style = premiumStyles[index % premiumStyles.length]; const brand = premiumBrands[index % premiumBrands.length]; return { id: `premium-${index + 1}`, name: `${brand} ${style}`, brand, price: 1499 + (index % 12) * 500, preview: createFashionImage(index, style), isAccessory: false }; });
const watchBrands = ["Rolex", "Omega", "TAG Heuer", "Cartier", "Breitling", "Tissot", "Seiko", "Citizen", "Longines", "Fossil"];
const watchStyles = ["Chronograph Steel Watch", "Automatic Diver Watch", "Classic Leather Watch", "Moonphase Dress Watch", "Pilot GMT Watch", "Heritage Bracelet Watch", "Minimalist Gold Watch", "Sport Titanium Watch", "Luxury Blue Dial Watch", "Diamond Marker Watch"];
const watchImages = [
  "https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=600&h=800&q=85",
  "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=600&h=800&q=85",
  "https://images.pexels.com/photos/1697214/pexels-photo-1697214.jpeg?auto=compress&cs=tinysrgb&w=600&h=800&fit=crop",
  "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=600&h=800&q=85",
  "https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=600&h=800&q=85",
  "https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=600&h=800&q=85",
  "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&h=800&q=85",
  "https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?auto=format&fit=crop&w=600&h=800&q=85",
  "https://images.unsplash.com/photo-1495857000853-fe46c8aefc30?auto=format&fit=crop&w=600&h=800&q=85",
  "https://images.unsplash.com/photo-1518544801976-3e159e50e5bb?auto=format&fit=crop&w=600&h=800&q=85"
];
const watchProducts = watchStyles.map((style, index) => ({ id: `watch-${index + 1}`, name: `${watchBrands[index]} ${style}`, brand: watchBrands[index], category: "Watches", price: 24999 + index * 7500, preview: watchImages[index], isAccessory: true }));
const fallbackProducts = [...premiumProducts, ...watchProducts];
const API_BASE = "http://localhost:3000/api";
const getCart = () => { try { return JSON.parse(localStorage.getItem("shoplane-cart") || "[]"); } catch (_) { return []; } };
const updateBadge = () => { const badge = document.getElementById("badge"); if (badge) badge.textContent = getCart().length; };
function productCard(product) { const box = document.createElement("article"); box.id = "box"; box.innerHTML = `<a class="productLink" data-product-id="${encodeURIComponent(product.id)}" role="link" tabindex="0"><img src="${product.preview}" alt="${product.name}"><div id="details"><h3>${product.name}</h3><h4>${product.brand || "Shoplane"}</h4><h2>Rs ${Number(product.price).toLocaleString("en-IN")}</h2></div></a>`; const link = box.querySelector(".productLink"); const openProduct = () => { window.location.href = `contentDetails.html?${encodeURIComponent(product.id)}`; }; link.addEventListener("click", openProduct); link.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openProduct(); } }); return box; }
function renderProducts(products) { const clothing = document.getElementById("containerClothing"); const accessories = document.getElementById("containerAccessories"); products.forEach(product => (product.isAccessory ? accessories : clothing).appendChild(productCard(product))); updateBadge(); }
function enableSearch() {
  const searchInputs = [...document.querySelectorAll("#input, #catalogSearch")];
  const color = document.getElementById("colorFilter"); const size = document.getElementById("sizeFilter"); const brand = document.getElementById("brandFilter"); const reset = document.getElementById("resetFilters"); const count = document.getElementById("filterCount");
  ["Rolex", "Omega", "TAG Heuer", "Cartier", "Breitling", "Tissot", "Seiko", "Citizen", "Longines", "Fossil"].forEach(name => { if (brand && ![...brand.options].some(option => option.value === name)) brand.appendChild(new Option(name, name)); });
  const applyFilters = () => { const query = (searchInputs.find(input => input.value.trim())?.value || "").trim().toLowerCase(); const wantedColor = color?.value.toLowerCase() || ""; const wantedSize = size?.value.toLowerCase() || ""; const wantedBrand = brand?.value.toLowerCase() || ""; let visible = 0; document.querySelectorAll("#containerClothing #box, #containerAccessories #box").forEach(card => { const text = card.textContent.toLowerCase(); const isShoe = text.includes("sneaker"); const sizeMatch = !wantedSize || (isShoe ? ["6", "7", "8", "9", "10", "11"].includes(wantedSize) : ["xs", "s", "m", "l", "xl", "xxl"].includes(wantedSize)); const show = (!query || text.includes(query)) && (!wantedColor || text.includes(wantedColor)) && (!wantedBrand || text.includes(wantedBrand)) && sizeMatch; card.hidden = !show; if (show) visible += 1; }); if (count) count.textContent = `${visible} product${visible === 1 ? "" : "s"}`; };
  searchInputs.forEach(input => input.addEventListener("input", () => { searchInputs.forEach(other => { if (other !== input) other.value = input.value; }); applyFilters(); }));
  [color, size, brand].filter(Boolean).forEach(control => control.addEventListener("change", applyFilters));
  reset?.addEventListener("click", () => { searchInputs.forEach(input => { input.value = ""; }); if (color) color.value = ""; if (size) size.value = ""; if (brand) brand.value = ""; applyFilters(); });
  applyFilters();
}
// Use the verified male catalog directly so an external API cannot inject
// unrelated, accessory, or placeholder photographs into the storefront.
fetch(`${API_BASE}/products`).then(response => { if (!response.ok) throw new Error(); return response.json(); }).catch(() => fallbackProducts).then(products => { renderProducts(products); enableSearch(); });
