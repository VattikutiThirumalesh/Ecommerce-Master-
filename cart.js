const MERCHANT_UPI_ID = "shoplane@upi"; // Replace with your verified merchant UPI ID.
const API_BASE = "http://localhost:3000/api";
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
const premiumProducts = Array.from({ length: 100 }, (_, index) => { const style = premiumStyles[index % premiumStyles.length]; const brand = premiumBrands[index % premiumBrands.length]; return { id: `premium-${index + 1}`, name: `${brand} ${style}`, brand, price: 1499 + (index % 12) * 500, preview: createFashionImage(index, style) }; });

function getCart() { try { return JSON.parse(localStorage.getItem("shoplane-cart") || "[]"); } catch (_) { return []; } }
function setCart(cart) { localStorage.setItem("shoplane-cart", JSON.stringify(cart)); document.cookie = `counter=${cart.length}; path=/; SameSite=Lax`; }
function updateBadge() { const badge = document.getElementById("badge"); if (badge) badge.textContent = getCart().length; }
function loadProducts() { return fetch(`${API_BASE}/products`).then(response => { if (!response.ok) throw new Error(); return response.json(); }).catch(() => premiumProducts); }

function renderCart(products) {
  const cartContainer = document.getElementById("cartContainer");
  const totalItem = document.getElementById("totalItem");
  if (!cartContainer || !totalItem) return;
  const cart = getCart();
  const sizesInCart = JSON.parse(localStorage.getItem("shoplane-cart-sizes") || "{}");
  const items = cart.reduce((result, id) => {
    const product = products.find(item => String(item.id) === String(id));
    if (!product) return result;
    const existing = result.find(item => String(item.product.id) === String(id));
    if (existing) existing.quantity += 1; else result.push({ product, quantity: 1 });
    return result;
  }, []);
  totalItem.textContent = `Total Items: ${cart.length}`;
  cartContainer.replaceChildren();
  if (!items.length) { cartContainer.innerHTML = '<div class="emptyCart"><h2>Your cart is empty</h2><a href="index.html">Continue shopping</a></div>'; return; }

  const productList = document.createElement("div"); productList.id = "boxContainer";
  const summary = document.createElement("aside"); summary.id = "totalContainer";
  const total = items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
  summary.innerHTML = `<h2>Total Amount</h2><h4>Amount: $${total.toLocaleString("en-US")}</h4><button type="button" id="placeOrder">Checkout with UPI / COD</button>`;

  items.forEach(({ product, quantity }) => {
    const box = document.createElement("article"); box.id = "box";
    box.innerHTML = `<img src="${product.preview}" alt="${product.name}"><div class="cartProductInfo"><h3>${product.name} × <span class="quantity">${quantity}</span></h3><h4>Rs ${Number(product.price).toLocaleString("en-IN")} each</h4><p class="selectedSize">Size: ${sizesInCart[String(product.id)] || "Standard"}</p><div class="quantityControls"><button type="button" data-action="decrease" aria-label="Decrease ${product.name}">−</button><span>${quantity}</span><button type="button" data-action="increase" aria-label="Increase ${product.name}">+</button><button type="button" class="removeProduct" data-action="remove">Remove</button></div></div>`;
    box.querySelectorAll("button").forEach(button => button.addEventListener("click", () => {
      const nextCart = getCart(); const index = nextCart.findIndex(id => String(id) === String(product.id));
      if (button.dataset.action === "increase") nextCart.push(String(product.id));
      if (button.dataset.action === "decrease" && index >= 0) nextCart.splice(index, 1);
      if (button.dataset.action === "remove") while ((nextCart.findIndex(id => String(id) === String(product.id))) >= 0) nextCart.splice(nextCart.findIndex(id => String(id) === String(product.id)), 1);
      if (!nextCart.some(id => String(id) === String(product.id))) { delete sizesInCart[String(product.id)]; localStorage.setItem("shoplane-cart-sizes", JSON.stringify(sizesInCart)); }
      setCart(nextCart); updateBadge(); renderCart(products);
    }));
    productList.appendChild(box);
  });
  cartContainer.append(productList, summary);
  document.getElementById("placeOrder").addEventListener("click", () => openPaymentPanel(total));
}

function openPaymentPanel(total) {
  if (document.getElementById("paymentPanel")) return;
  const panel = document.createElement("div"); panel.id = "paymentPanel";
  panel.innerHTML = `<div class="paymentCard" role="dialog" aria-modal="true" aria-labelledby="paymentTitle">
    <button class="closePayment" type="button" aria-label="Close payment">×</button><h2 id="paymentTitle">Checkout</h2>
    <p class="paymentAmount">Amount payable: <strong>$${total.toLocaleString("en-US")}</strong></p>
    <h3>Delivery address</h3><label for="customerName">Full name</label><input id="customerName" type="text" autocomplete="name" placeholder="Your name"><label for="customerEmail">Email</label><input id="customerEmail" type="email" autocomplete="email" placeholder="you@example.com">
    <label for="addressLine">Street address</label><input id="addressLine" type="text" autocomplete="street-address" placeholder="House number and street">
    <div class="addressGrid"><div><label for="city">City</label><input id="city" type="text" autocomplete="address-level2" placeholder="City"></div><div><label for="state">State</label><input id="state" type="text" autocomplete="address-level1" placeholder="State"></div></div><label for="pincode">ZIP code</label><input id="pincode" type="text" inputmode="numeric" autocomplete="postal-code" placeholder="5 digits">
    <label for="paymentMethod">Payment method</label><select id="paymentMethod"><option value="upi">UPI</option><option value="cod">Cash on Delivery</option></select>
    <div id="upiFields"><label for="upiId">Your UPI ID</label><input id="upiId" type="text" inputmode="email" placeholder="yourname@upi"><p class="paymentHint">Payment will be sent to ${MERCHANT_UPI_ID}.</p></div>
    <div id="codFields" class="paymentHint" hidden>Pay in cash when your order is delivered. No payment is required now.</div><p id="paymentError" class="paymentError" role="alert"></p><button id="payNow" type="button">Continue to payment</button><button id="confirmPayment" class="confirmPayment" type="button" hidden>Confirm order</button>
  </div>`;
  document.body.appendChild(panel);
  try { const auth = JSON.parse(localStorage.getItem("rare-rabbit-auth") || "null"); const profile = JSON.parse(localStorage.getItem("shoplane-profile") || "{}"); panel.querySelector("#customerEmail").value = auth?.user?.email || profile.email || ""; panel.querySelector("#customerName").value = auth?.user?.name || profile.name || ""; } catch (_) {}
  const error = panel.querySelector("#paymentError"); const method = panel.querySelector("#paymentMethod");
  method.addEventListener("change", () => { const cod = method.value === "cod"; panel.querySelector("#upiFields").hidden = cod; panel.querySelector("#codFields").hidden = !cod; panel.querySelector("#payNow").textContent = cod ? "Place COD order" : "Continue to UPI app"; error.textContent = ""; });
  panel.querySelector(".closePayment").addEventListener("click", () => panel.remove());
  panel.querySelector("#payNow").addEventListener("click", () => {
    const required = ["customerName", "addressLine", "city", "pincode"].every(id => panel.querySelector(`#${id}`).value.trim());
    if (!required || !panel.querySelector("#state").value.trim() || !/^\d{5}(-\d{4})?$/.test(panel.querySelector("#pincode").value.trim())) { error.textContent = "Enter your name, complete address, state, city, and a valid 5-digit ZIP code."; return; }
    if (method.value === "upi" && !/^[\w.-]{2,}@[\w.-]{2,}$/.test(panel.querySelector("#upiId").value.trim())) { error.textContent = "Enter a valid UPI ID, for example name@upi."; return; }
    const paymentName = method.value === "upi" ? "UPI" : "Cash on Delivery";
    const order = { id: `SL-${Date.now().toString().slice(-8)}`, status: "Order placed", total, method: paymentName, address: `${panel.querySelector("#addressLine").value.trim()}, ${panel.querySelector("#city").value.trim()}, ${panel.querySelector("#state").value.trim()} ${panel.querySelector("#pincode").value.trim()}`, createdAt: new Date().toISOString() };
    const persistOrder = savedOrder => { localStorage.setItem("shoplane-order", JSON.stringify(savedOrder)); const orders = JSON.parse(localStorage.getItem("shoplane-orders") || "[]"); orders.unshift(savedOrder); localStorage.setItem("shoplane-orders", JSON.stringify(orders)); };
    const sizesInCart = JSON.parse(localStorage.getItem("shoplane-cart-sizes") || "{}");
    fetch(`${API_BASE}/orders`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ customerName: panel.querySelector("#customerName").value.trim(), email: panel.querySelector("#customerEmail").value.trim(), address: panel.querySelector("#addressLine").value.trim(), city: panel.querySelector("#city").value.trim(), state: panel.querySelector("#state").value.trim(), postalCode: panel.querySelector("#pincode").value.trim(), paymentMethod: method.value, items: getCart().map(id => ({ productId: String(id), quantity: 1, size: sizesInCart[String(id)] || "M" })) }) }).then(response => { if (!response.ok) throw new Error(); return response.json(); }).then(remoteOrder => persistOrder({ ...order, id: remoteOrder.id, status: remoteOrder.status, tracking: remoteOrder.trackingEvents })).catch(() => persistOrder(order));
    error.textContent = method.value === "upi" ? "Complete payment in your UPI app, then confirm below." : "Your COD order is ready. Confirm below to place it.";
    if (method.value === "upi") window.open(`upi://pay?pa=${encodeURIComponent(MERCHANT_UPI_ID)}&pn=Shoplane&am=${encodeURIComponent(total.toFixed(2))}&cu=INR&tn=Shoplane%20order`, "_blank", "noopener,noreferrer");
    panel.querySelector("#confirmPayment").textContent = method.value === "upi" ? "I've completed payment" : "Place order";
    panel.querySelector("#confirmPayment").hidden = false;
  });
  panel.querySelector("#confirmPayment").addEventListener("click", () => { setCart([]); window.location.href = "orderPlaced.html"; });
}

updateBadge(); loadProducts().then(renderCart);
