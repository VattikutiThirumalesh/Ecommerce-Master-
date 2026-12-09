const id = location.search.slice(1).split("&")[0] || "1";
const API_BASE = "http://localhost:3000/api";
const detailBrands = ["Rare Rabbit", "Armani Exchange", "Tommy Hilfiger", "Calvin Klein", "Hugo Boss", "Lacoste", "Levi's", "Puma", "Adidas", "U.S. Polo Assn."];
const detailStyles = [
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
const premiumIndex = id.startsWith("premium-") ? Number(id.split("-")[1]) - 1 : -1;
const watchIndex = id.startsWith("watch-") ? Number(id.split("-")[1]) - 1 : -1;
const watchBrands = ["Rolex", "Omega", "TAG Heuer", "Cartier", "Breitling", "Tissot", "Seiko", "Citizen", "Longines", "Fossil"];
const watchStyles = ["Chronograph Steel Watch", "Automatic Diver Watch", "Classic Leather Watch", "Moonphase Dress Watch", "Pilot GMT Watch", "Heritage Bracelet Watch", "Minimalist Gold Watch", "Sport Titanium Watch", "Luxury Blue Dial Watch", "Diamond Marker Watch"];
const watchImages = ["https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=600&h=800&q=85", "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=600&h=800&q=85", "https://images.pexels.com/photos/1697214/pexels-photo-1697214.jpeg?auto=compress&cs=tinysrgb&w=600&h=800&fit=crop", "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=600&h=800&q=85", "https://images.unsplash.com/photo-1508057198894-247b23fe5ade?auto=format&fit=crop&w=600&h=800&q=85", "https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=600&h=800&q=85", "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&h=800&q=85", "https://images.unsplash.com/photo-1509048191080-d2984bad6ae5?auto=format&fit=crop&w=600&h=800&q=85", "https://images.unsplash.com/photo-1495857000853-fe46c8aefc30?auto=format&fit=crop&w=600&h=800&q=85", "https://images.unsplash.com/photo-1518544801976-3e159e50e5bb?auto=format&fit=crop&w=600&h=800&q=85"];
const fallbackProduct = watchIndex >= 0 ? { id, name: `${watchBrands[watchIndex]} ${watchStyles[watchIndex]}`, brand: watchBrands[watchIndex], price: 24999 + watchIndex * 7500, preview: watchImages[watchIndex], description: "A premium timepiece selected for modern American menswear wardrobes.", photos: [watchImages[watchIndex]] } : premiumIndex >= 0 ? { id, name: `${detailBrands[premiumIndex % detailBrands.length]} ${detailStyles[premiumIndex % detailStyles.length]}`, brand: detailBrands[premiumIndex % detailBrands.length], price: 1499 + (premiumIndex % 12) * 500, preview: createFashionImage(premiumIndex, detailStyles[premiumIndex % detailStyles.length]), description: "A premium Rare Rabbit selection made for modern wardrobes.", photos: [createFashionImage(premiumIndex, detailStyles[premiumIndex % detailStyles.length])] } : { id, name: "Shoplane Product", brand: "Rare Rabbit", price: 999, preview: createFashionImage(101, "Premium Shirt"), description: "A quality product from Rare Rabbit.", photos: [createFashionImage(101, "Premium Shirt")] };
const getCart = () => { try { return JSON.parse(localStorage.getItem("shoplane-cart") || "[]"); } catch (_) { return []; } };
function render(product) {
  const root = document.getElementById("containerProduct");
  const photos = product.photos && product.photos.length ? product.photos : [product.preview];
  const isShoe = /shoe|sneaker|loafer|boot/i.test(product.name);
  const sizes = isShoe ? ["6", "7", "8", "9", "10", "11"] : ["XS", "S", "M", "L", "XL", "XXL"];
  root.innerHTML = `<div id="containerD"><div id="imageSection"><img id="imgDetails" src="${product.preview}" alt="${product.name}"></div><div id="productDetails"><h1>${product.name}</h1><h4>${product.brand || "Rare Rabbit"}</h4><div id="details"><h3>Rs ${Number(product.price).toLocaleString("en-IN")}</h3><h3>Description</h3><p>${product.description || "Quality products at great prices."}</p><label class="sizeLabel" for="sizeSelect">Choose size</label><select id="sizeSelect">${sizes.map(size => `<option value="${size}">${isShoe ? `UK ${size}` : size}</option>`).join("")}</select></div><div id="productPreview"><h3>Product Preview</h3></div><div id="button"><button type="button" id="addToCart">Add to Cart</button></div></div></div>`;
  const mainImage = document.getElementById("imgDetails");
  photos.forEach(photo => { const image = document.createElement("img"); image.src = photo; image.alt = product.name; image.addEventListener("click", () => { mainImage.src = photo; }); document.getElementById("productPreview").appendChild(image); });
  document.getElementById("addToCart").addEventListener("click", () => { const cart = getCart(); cart.push(String(product.id)); localStorage.setItem("shoplane-cart", JSON.stringify(cart)); const sizesInCart = JSON.parse(localStorage.getItem("shoplane-cart-sizes") || "{}"); sizesInCart[String(product.id)] = document.getElementById("sizeSelect").value; localStorage.setItem("shoplane-cart-sizes", JSON.stringify(sizesInCart)); const badge = document.getElementById("badge"); if (badge) badge.textContent = cart.length; });
}
function renderRecommendations(products) {
  const grid = document.getElementById("recommendationGrid");
  if (!grid) return;
  grid.innerHTML = products.map(product => `<a class="recommendationLink" data-product-id="${encodeURIComponent(product.id)}" role="link" tabindex="0"><img src="${product.preview}" alt="${product.name}"><strong>${product.name}</strong><span>$${Number(product.price).toLocaleString("en-US")}</span></a>`).join("");
  grid.querySelectorAll(".recommendationLink").forEach(link => { const openProduct = () => { window.location.href = `contentDetails.html?${link.dataset.productId}`; }; link.addEventListener("click", openProduct); link.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openProduct(); } }); });
}
const badge = document.getElementById("badge"); if (badge) badge.textContent = getCart().length;
fetch(`${API_BASE}/products/${encodeURIComponent(id)}`).then(response => { if (!response.ok) throw new Error(); return response.json(); }).catch(() => fallbackProduct).then(product => { render(product); return fetch(`${API_BASE}/recommendations?category=${encodeURIComponent(product.category || product.name.split(" ").slice(-1)[0])}`).then(response => response.ok ? response.json() : []).catch(() => []); }).then(renderRecommendations);
