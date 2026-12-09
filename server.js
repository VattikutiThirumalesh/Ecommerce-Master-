const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const ROOT = __dirname;
const DIST_DIR = path.join(ROOT, "dist");
const PORT = Number(process.env.PORT || 3000);
const ADMIN_TOKEN = process.env.RARE_RABBIT_ADMIN_TOKEN || "dev-admin-token";
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
const STORE_DIR = path.join(ROOT, "data");
const STORE_FILE = path.join(STORE_DIR, "store.json");
const IMAGE_SOURCE = fs.readFileSync(path.join(ROOT, "catalogImages.js"), "utf8");
const PHOTO_IDS = (IMAGE_SOURCE.match(/const verifiedFashionPhotos = \[(.*?)\];/s)?.[1] || "")
  .replace(/\/\/.*$/gm, "")
  .match(/\b\d{6,8}\b/g)
  .map(Number)
  .slice(0, 100);
const BRANDS = ["Rare Rabbit", "Armani Exchange", "Tommy Hilfiger", "Calvin Klein", "Hugo Boss", "Lacoste", "Levi's", "Puma", "Adidas", "U.S. Polo Assn."];
const WATCH_BRANDS = ["Rolex", "Omega", "TAG Heuer", "Cartier", "Breitling", "Tissot", "Seiko", "Citizen", "Longines", "Fossil"];
const WATCH_STYLES = ["Chronograph Steel Watch", "Automatic Diver Watch", "Classic Leather Watch", "Moonphase Dress Watch", "Pilot GMT Watch", "Heritage Bracelet Watch", "Minimalist Gold Watch", "Sport Titanium Watch", "Luxury Blue Dial Watch", "Diamond Marker Watch"];
const WATCH_IMAGES = [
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
const STYLES = [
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
  ...["White", "Black", "Red", "Blue", "Green", "Grey", "Cream", "High-top", "Canvas", "Running"].map(c => `${c} Sneakers`),
  ...WATCH_STYLES
];
const sessions = new Map();

const imageUrl = id => `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=600&h=800&fit=crop`;
const seedProducts = () => STYLES.map((style, index) => {
  const isWatch = index >= 100;
  const watchIndex = index - 100;
  return {
    id: isWatch ? `watch-${watchIndex + 1}` : `premium-${index + 1}`,
    name: isWatch ? `${WATCH_BRANDS[watchIndex]} ${style}` : `${BRANDS[index % BRANDS.length]} ${style}`,
    brand: isWatch ? WATCH_BRANDS[watchIndex] : BRANDS[index % BRANDS.length],
    category: isWatch ? "Watches" : style.replace(/^(Black|White|Navy|Red|Olive|Grey|Blue|Beige|Maroon|Mustard|Graphic|Checked|Striped|Linen|Oxford|Sky Blue|Pink|Indigo|Light Blue|Stonewash|Dark Blue|Slim|Straight|Relaxed|Ripped|Charcoal|Khaki|Brown|Stone|Cream|Burgundy|Denim|Suede|Leather|Puffer|Tan|Green|High-top|Canvas|Running)\s+/, ""),
    price: isWatch ? 24999 + watchIndex * 7500 : 1499 + (index % 12) * 500,
    stock: 8,
    preview: isWatch ? WATCH_IMAGES[watchIndex] : imageUrl(PHOTO_IDS[index])
  };
});

function readStore() {
  fs.mkdirSync(STORE_DIR, { recursive: true });
  if (!fs.existsSync(STORE_FILE)) {
    const initial = { products: seedProducts(), orders: [], users: [] };
    fs.writeFileSync(STORE_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  const store = JSON.parse(fs.readFileSync(STORE_FILE, "utf8"));
  if (!Array.isArray(store.users)) { store.users = []; writeStore(store); }
  if (store.products.length !== 110 || store.products.some(product => !product.preview || product.preview.includes("undefined"))) { store.products = seedProducts(); writeStore(store); }
  return store;
}
function writeStore(store) { fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2)); }
function sendJson(res, status, body) { res.writeHead(status, { "content-type": "application/json; charset=utf-8", "access-control-allow-origin": "*", "access-control-allow-headers": "content-type,x-admin-token", "access-control-allow-methods": "GET,POST,PATCH,OPTIONS" }); res.end(JSON.stringify(body)); }
function body(req) { return new Promise((resolve, reject) => { let raw = ""; req.on("data", chunk => { raw += chunk; if (raw.length > 1_000_000) req.destroy(); }); req.on("end", () => { try { resolve(raw ? JSON.parse(raw) : {}); } catch (_) { reject(new Error("Invalid JSON body")); } }); req.on("error", reject); }); }
function publicOrder(order) { return { ...order, payment: { method: order.payment.method, status: order.payment.status } }; }
function refreshOrder(order) { if (order.status !== "Delivered" && Date.now() >= new Date(order.deliveryEta).getTime()) order.status = "Delivered"; return order; }
function adminOnly(req, res) { if (req.headers["x-admin-token"] !== ADMIN_TOKEN) { sendJson(res, 401, { error: "Admin authentication required" }); return false; } return true; }
function safeUser(user) { return { id: user.id, name: user.name, email: user.email, provider: user.provider }; }
function passwordHash(password, salt = crypto.randomBytes(16).toString("hex")) { return `${salt}:${crypto.scryptSync(password, salt, 64).toString("hex")}`; }
function passwordMatches(password, stored) { const [salt, hash] = String(stored || "").split(":"); if (!salt || !hash) return false; const candidate = crypto.scryptSync(password, salt, 64).toString("hex"); return crypto.timingSafeEqual(Buffer.from(candidate, "hex"), Buffer.from(hash, "hex")); }
function createSession(user) { const token = crypto.randomBytes(32).toString("hex"); sessions.set(token, user.id); return { token, user: safeUser(user) }; }

async function api(req, res, pathname, query) {
  const store = readStore();
  if (req.method === "POST" && pathname === "/api/auth/signup") {
    const input = await body(req); const email = String(input.email || "").trim().toLowerCase(); const name = String(input.name || "").trim(); const password = String(input.password || "");
    if (!/^\S+@\S+\.\S+$/.test(email) || !name || password.length < 8) return sendJson(res, 400, { error: "Enter a name, valid email, and password of at least 8 characters" });
    if (store.users.some(user => user.email === email)) return sendJson(res, 409, { error: "An account already exists for this email" });
    const user = { id: `user-${crypto.randomUUID()}`, name: name.slice(0, 120), email, provider: "email", passwordHash: passwordHash(password), createdAt: new Date().toISOString() };
    store.users.push(user); writeStore(store); return sendJson(res, 201, createSession(user));
  }
  if (req.method === "POST" && pathname === "/api/auth/login") {
    const input = await body(req); const email = String(input.email || "").trim().toLowerCase(); const user = store.users.find(item => item.email === email);
    if (!user || !user.passwordHash || !passwordMatches(String(input.password || ""), user.passwordHash)) return sendJson(res, 401, { error: "Incorrect email or password" });
    return sendJson(res, 200, createSession(user));
  }
  if (req.method === "POST" && pathname === "/api/auth/google") {
    if (!GOOGLE_CLIENT_ID) return sendJson(res, 503, { error: "Google sign-in is not configured. Set GOOGLE_CLIENT_ID on the backend." });
    const input = await body(req); if (!input.credential) return sendJson(res, 400, { error: "Google credential is required" });
    const verification = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(input.credential)}`);
    if (!verification.ok) return sendJson(res, 401, { error: "Google credential could not be verified" });
    const claims = await verification.json(); if (claims.aud !== GOOGLE_CLIENT_ID || claims.email_verified !== "true") return sendJson(res, 401, { error: "Google account verification failed" });
    let user = store.users.find(item => item.email === String(claims.email).toLowerCase());
    if (!user) { user = { id: `user-${crypto.randomUUID()}`, name: claims.name || claims.email.split("@")[0], email: String(claims.email).toLowerCase(), provider: "google", photo: claims.picture || "", createdAt: new Date().toISOString() }; store.users.push(user); writeStore(store); }
    return sendJson(res, 200, createSession(user));
  }
  if (req.method === "GET" && pathname === "/api/auth/me") {
    const token = String(req.headers.authorization || "").replace(/^Bearer\s+/i, ""); const userId = sessions.get(token); const user = store.users.find(item => item.id === userId); return user ? sendJson(res, 200, { user: safeUser(user) }) : sendJson(res, 401, { error: "Not signed in" });
  }
  if (req.method === "GET" && pathname === "/api/health") return sendJson(res, 200, { ok: true, service: "rare-rabbit-api", products: store.products.length });
  if (req.method === "GET" && pathname === "/api/config") return sendJson(res, 200, { googleClientId: GOOGLE_CLIENT_ID });
  if (req.method === "GET" && pathname === "/api/products") return sendJson(res, 200, store.products);
  if (req.method === "GET" && pathname.startsWith("/api/products/")) {
    const product = store.products.find(item => item.id === decodeURIComponent(pathname.split("/").pop()));
    return product ? sendJson(res, 200, { ...product, description: "Premium American menswear designed for everyday confidence.", photos: [product.preview] }) : sendJson(res, 404, { error: "Product not found" });
  }
  if (req.method === "GET" && pathname === "/api/recommendations") {
    const category = query.get("category") || "";
    const recommendations = store.products.filter(item => item.category.toLowerCase().includes(category.toLowerCase())).slice(0, 6);
    return sendJson(res, 200, recommendations.length ? recommendations : store.products.slice(0, 6));
  }
  if (req.method === "GET" && pathname === "/api/orders") {
    const email = query.get("email");
    const orders = store.orders.map(refreshOrder).filter(order => !email || order.customer.email === email);
    writeStore(store);
    return sendJson(res, 200, orders.map(publicOrder));
  }
  if (req.method === "GET" && pathname.startsWith("/api/orders/")) {
    const order = store.orders.find(item => item.id === decodeURIComponent(pathname.split("/").pop()));
    if (!order) return sendJson(res, 404, { error: "Order not found" });
    refreshOrder(order); writeStore(store); return sendJson(res, 200, publicOrder(order));
  }
  if (req.method === "POST" && pathname === "/api/orders") {
    const input = await body(req);
    const items = Array.isArray(input.items) ? input.items : [];
    if (!items.length || !input.customerName || !input.address || !input.city || !/^\d{5}(-\d{4})?$/.test(String(input.postalCode || ""))) return sendJson(res, 400, { error: "Complete US delivery details and at least one item are required" });
    if (!["upi", "cod"].includes(input.paymentMethod)) return sendJson(res, 400, { error: "Unsupported payment method" });
    const lineItems = []; let total = 0;
    for (const line of items) {
      const product = store.products.find(item => item.id === String(line.productId));
      const quantity = Math.max(1, Math.min(20, Number(line.quantity) || 1));
      if (!product) return sendJson(res, 400, { error: `Unknown product: ${line.productId}` });
      if (product.stock < quantity) return sendJson(res, 409, { error: `${product.name} is out of stock` });
      product.stock -= quantity; total += product.price * quantity;
      lineItems.push({ productId: product.id, name: product.name, quantity, size: line.size || "M", price: product.price, image: product.preview });
    }
    const now = new Date(); const eta = new Date(now.getTime() + 60_000);
    const order = { id: `RR-${crypto.randomUUID().slice(0, 8).toUpperCase()}`, customer: { name: String(input.customerName).slice(0, 120), email: String(input.email || "").slice(0, 160) }, address: { line: String(input.address).slice(0, 200), city: String(input.city).slice(0, 80), state: String(input.state || "").slice(0, 80), postalCode: String(input.postalCode) }, items: lineItems, total, status: "Order placed", payment: { method: input.paymentMethod, status: input.paymentMethod === "cod" ? "Pay on delivery" : "Pending provider confirmation" }, createdAt: now.toISOString(), deliveryEta: eta.toISOString(), trackingEvents: [{ status: "Order placed", at: now.toISOString() }] };
    store.orders.unshift(order); writeStore(store); return sendJson(res, 201, publicOrder(order));
  }
  if (req.method === "PATCH" && pathname.startsWith("/api/orders/")) {
    if (!adminOnly(req, res)) return;
    const order = store.orders.find(item => item.id === decodeURIComponent(pathname.split("/").pop()));
    if (!order) return sendJson(res, 404, { error: "Order not found" });
    const input = await body(req); const allowed = ["Order placed", "Processing", "Shipped", "Out for delivery", "Delivered", "Cancelled"];
    if (!allowed.includes(input.status)) return sendJson(res, 400, { error: "Invalid shipment status" });
    order.status = input.status; order.trackingEvents.push({ status: input.status, at: new Date().toISOString() }); writeStore(store); return sendJson(res, 200, publicOrder(order));
  }
  if (req.method === "PATCH" && pathname.startsWith("/api/products/")) {
    if (!adminOnly(req, res)) return;
    const product = store.products.find(item => item.id === decodeURIComponent(pathname.split("/").pop()));
    if (!product) return sendJson(res, 404, { error: "Product not found" });
    const input = await body(req); ["name", "brand", "category"].forEach(key => { if (typeof input[key] === "string" && input[key].trim()) product[key] = input[key].trim().slice(0, 120); });
    if (Number.isFinite(Number(input.price)) && Number(input.price) >= 0) product.price = Number(input.price);
    if (Number.isInteger(Number(input.stock)) && Number(input.stock) >= 0) product.stock = Number(input.stock);
    writeStore(store); return sendJson(res, 200, product);
  }
  sendJson(res, 404, { error: "Route not found" });
}

const MIME = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml" };
const server = http.createServer(async (req, res) => {
  if (req.method === "OPTIONS") return sendJson(res, 204, {});
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  if (url.pathname.startsWith("/api/")) { try { return await api(req, res, url.pathname, url.searchParams); } catch (error) { return sendJson(res, 500, { error: error.message }); } }
  let requested;
  try { requested = decodeURIComponent(url.pathname === "/" ? "/index.html" : url.pathname); }
  catch (_) { return sendJson(res, 400, { error: "Invalid file path" }); }
  const staticRoot = fs.existsSync(path.join(DIST_DIR, "index.html")) ? DIST_DIR : ROOT;
  let file = path.resolve(staticRoot, `.${requested}`);
  const relative = path.relative(staticRoot, file);
  if (relative.startsWith("..") || path.isAbsolute(relative)) return sendJson(res, 404, { error: "File not found" });
  if ((!fs.existsSync(file) || fs.statSync(file).isDirectory()) && staticRoot === DIST_DIR) file = path.join(DIST_DIR, "index.html");
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) return sendJson(res, 404, { error: "File not found" });
  res.writeHead(200, { "content-type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream" }); fs.createReadStream(file).pipe(res);
});
server.listen(PORT, () => console.log(`Rare Rabbit backend running at http://localhost:${PORT}`));
