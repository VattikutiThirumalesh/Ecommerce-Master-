import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { clothingBrands, colors, fallbackProducts } from "./catalog.js";

const API = "/api";
const MERCHANT_UPI_ID = "shoplane@upi";
const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
const shoeSizes = ["6", "7", "8", "9", "10", "11"];
const orderStatuses = ["Order placed", "Processing", "Shipped", "Out for delivery", "Delivered", "Cancelled"];
const profileDefaults = { name: "Rare Rabbit Customer", email: "", phone: "", birthDate: "", address: "", city: "", state: "", pincode: "", category: "Shirts", size: "M" };

function readStorage(key, fallback) {
  try {
    const stored = localStorage.getItem(key);
    return stored === null ? fallback : JSON.parse(stored);
  } catch {
    return fallback;
  }
}

function saveCart(cart) {
  localStorage.setItem("shoplane-cart", JSON.stringify(cart));
  document.cookie = `counter=${cart.length}; path=/; SameSite=Lax`;
  window.dispatchEvent(new Event("cart-change"));
}

function currentCart() {
  const cart = readStorage("shoplane-cart", []);
  return Array.isArray(cart) ? cart : [];
}

function isAccessoryProduct(product) {
  return product.isAccessory ?? (product.category === "Watches" || String(product.id).startsWith("watch-"));
}

function useCartCount() {
  const [count, setCount] = useState(() => currentCart().length);
  useEffect(() => {
    const update = () => setCount(currentCart().length);
    window.addEventListener("cart-change", update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener("cart-change", update);
      window.removeEventListener("storage", update);
    };
  }, []);
  return count;
}

function RabbitMark() {
  return <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M19 24c-5-12-2-20 3-20 6 0 6 11 7 17 3-3 5-9 10-14 4-4 8-2 7 3-1 7-6 13-6 18 8 2 14 8 14 16 0 11-9 16-22 16S9 55 9 44c0-9 4-16 10-20Z"/><circle cx="40" cy="35" r="2.5"/></svg>;
}

async function fetchProducts() {
  try {
    const response = await fetch(`${API}/products`);
    if (!response.ok) throw new Error("Could not load products");
    return await response.json();
  } catch {
    return fallbackProducts;
  }
}

function PageFrame({ children, searchValue, onSearch }) {
  return (
    <>
      <SiteHeader searchValue={searchValue} onSearch={onSearch} />
      {children}
      <SiteFooter />
    </>
  );
}

function SiteHeader({ searchValue = "", onSearch }) {
  const count = useCartCount();
  const [search, setSearch] = useState(searchValue);
  const [profile, setProfile] = useState(() => readStorage("shoplane-profile", {}));
  const auth = readStorage("rare-rabbit-auth", null);

  useEffect(() => setSearch(searchValue), [searchValue]);
  useEffect(() => {
    const update = () => setProfile(readStorage("shoplane-profile", {}));
    window.addEventListener("storage", update);
    window.addEventListener("profile-change", update);
    return () => {
      window.removeEventListener("storage", update);
      window.removeEventListener("profile-change", update);
    };
  }, []);

  function submitSearch(event) {
    event.preventDefault();
    if (onSearch) {
      onSearch(search);
      return;
    }
    window.location.href = `content.html?search=${encodeURIComponent(search.trim())}`;
  }

  return (
    <header className="siteHeader">
      <section>
        <div id="container">
          <div id="shopName"><a href="index.html"><span className="rabbitLogo"><RabbitMark /></span><span className="brandName">Rare Rabbit</span></a></div>
          <nav id="collection" aria-label="Collections">
            <div><a href="index.html#containerClothing">CLOTHING</a></div>
            <div><a href="index.html#containerAccessories">FOOTWEAR</a></div>
            <div><a href="index.html#watchCollection">WATCHES</a></div>
          </nav>
          <form id="search" onSubmit={submitSearch}>
            <span className="search" aria-hidden="true">⌕</span>
            <input id="input" type="search" name="searchBox" placeholder="Search men's clothing, footwear and watches" value={search} onChange={event => {
              const next = event.target.value;
              setSearch(next);
              if (onSearch) onSearch(next);
            }} />
          </form>
          <nav id="user" aria-label="Account and cart">
            <a className="ordersLink" href="orders.html">Orders</a>
            <a className="cartLink" href="cart.html" aria-label={`Shopping cart, ${count} items`}><span className="cartLogo" aria-hidden="true">🛒</span><span id="badge">{count}</span></a>
            {!auth?.user && <a href="auth.html" className="authLink" aria-label="Log in or sign up">Log in / Sign up</a>}
            <a href="profile.html" aria-label="My profile">
              {profile.photo ? <span className="headerAvatar"><img src={profile.photo} alt="" /></span> : <span className="userIcon" aria-hidden="true">●</span>}
              <span className="userLabel">Profile</span>
            </a>
          </nav>
        </div>
      </section>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer>
      <section>
        <div id="containerFooter">
          <div id="webFooter"><h3>online store</h3><p><a href="index.html#containerClothing">men clothing</a></p><p><a href="content.html">men's clothing</a></p><p><a href="content.html#watchCollection">men's sneakers</a></p><p><a href="content.html#containerClothing">footwear essentials</a></p></div>
          <div id="webFooter"><h3>helpful link</h3><p><a href="index.html">home</a></p><p><a href="index.html#about">about</a></p><p><a href="https://www.google.com/maps/search/?api=1&query=Building+101%2C+Central+Avenue%2C+LA+902722%2C+United+States" target="_blank" rel="noopener noreferrer">contact</a></p></div>
          <div id="webFooter"><h3>partners</h3><p><a href="https://www.zara.com/" target="_blank" rel="noopener noreferrer">zara</a></p><p><a href="https://www.pantaloons.com/" target="_blank" rel="noopener noreferrer">pantaloons</a></p><p><a href="https://www.levi.in/" target="_blank" rel="noopener noreferrer">levis</a></p><p><a href="https://www.benetton.com/" target="_blank" rel="noopener noreferrer">ucb</a></p><p><a href="content.html">+ many more</a></p></div>
          <div id="webFooter"><h3>address</h3><p><a href="https://www.google.com/maps/search/?api=1&query=Building+101%2C+Central+Avenue%2C+LA+902722%2C+United+States" target="_blank" rel="noopener noreferrer">building 101</a></p><p><a href="https://www.google.com/maps/search/?api=1&query=Building+101%2C+Central+Avenue%2C+LA+902722%2C+United+States" target="_blank" rel="noopener noreferrer">central avenue</a></p><p><a href="https://www.google.com/maps/search/?api=1&query=Building+101%2C+Central+Avenue%2C+LA+902722%2C+United+States" target="_blank" rel="noopener noreferrer">la - 902722</a></p><p><a href="https://www.google.com/maps/search/?api=1&query=Building+101%2C+Central+Avenue%2C+LA+902722%2C+United+States" target="_blank" rel="noopener noreferrer">united states</a></p></div>
        </div>
      </section>
    </footer>
  );
}

const slides = [
  { title: "Sneaker Edit", image: "https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=1600&h=600&fit=crop", alt: "Men's sneakers product photography", brands: ["NIKE", "adidas", "PUMA"] },
  { title: "Shirt Collection", image: "https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=1600&h=600&fit=crop", alt: "Male model wearing a casual shirt", brands: ["ZARA", "H&M", "UNIQLO"] },
  { title: "T-Shirt Essentials", image: "https://images.pexels.com/photos/1040881/pexels-photo-1040881.jpeg?auto=compress&cs=tinysrgb&w=1600&h=600&fit=crop", alt: "Male model wearing a premium T-shirt", brands: ["NIKE", "JORDAN", "NEW BALANCE"] },
  { title: "Jacket Collection", image: "https://images.pexels.com/photos/1124465/pexels-photo-1124465.jpeg?auto=compress&cs=tinysrgb&w=1600&h=600&fit=crop", alt: "Male model wearing a premium jacket", brands: ["HUGO BOSS", "RALPH LAUREN", "CALVIN KLEIN"] }
];

function SlideShow({ interval = 1500 }) {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setActive(index => (index + 1) % slides.length), interval);
    return () => window.clearInterval(timer);
  }, [interval]);
  const slide = slides[active];
  return (
    <section aria-label="Featured collections">
      <div id="containerSlider">
        <div id="slidingImage">
          <img src={slide.image} alt={slide.alt} />
          <div className="slideContent"><h2>{slide.title}</h2><div className="brandRow">{slide.brands.map(brand => <span className="brandMark" key={brand}>{brand}</span>)}</div></div>
        </div>
        <div className="sliderDots" aria-label="Choose featured collection">
          {slides.map((item, index) => <button key={item.title} type="button" className={index === active ? "active" : ""} aria-label={`Show ${item.title}`} aria-current={index === active} onClick={() => setActive(index)} />)}
        </div>
      </div>
    </section>
  );
}

function ProductCard({ product }) {
  const accessory = isAccessoryProduct(product);
  return (
    <article id="box" className="productCard" data-accessory={accessory}>
      <a className="productLink" href={`contentDetails.html?${encodeURIComponent(product.id)}`}>
        <img src={product.preview} alt={product.name} />
        <div id="details"><h3>{product.name}</h3><h4>{product.brand || "Shoplane"}</h4><h2>Rs {Number(product.price).toLocaleString("en-IN")}</h2></div>
      </a>
    </article>
  );
}

function ProductCatalog({ home = false, initialQuery = "" }) {
  const [products, setProducts] = useState([]);
  const [query, setQuery] = useState(initialQuery);
  const [color, setColor] = useState("");
  const [size, setSize] = useState("");
  const [brand, setBrand] = useState("");

  useEffect(() => {
    let active = true;
    fetchProducts().then(data => { if (active) setProducts(data); });
    return () => { active = false; };
  }, []);
  useEffect(() => setQuery(initialQuery), [initialQuery]);

  const filtered = useMemo(() => products.filter(product => {
    const text = `${product.name} ${product.brand || ""}`.toLowerCase();
    const isShoe = /sneaker|shoe/.test(text);
    const wantedSize = !size || (isShoe ? shoeSizes.includes(size) : sizes.includes(size));
    return (!query.trim() || text.includes(query.trim().toLowerCase()))
      && (!color || text.includes(color.toLowerCase()))
      && (!brand || String(product.brand || "").toLowerCase() === brand.toLowerCase())
      && wantedSize;
  }), [products, query, color, size, brand]);

  const clothing = filtered.filter(product => !isAccessoryProduct(product));
  const accessories = filtered.filter(isAccessoryProduct);

  function reset() {
    setQuery("");
    setColor("");
    setSize("");
    setBrand("");
  }

  return (
    <>
      {home && <SlideShow />}
      <main id="mainContainer">
        <h1>men's clothing</h1>
        <div id="catalogFilters" aria-label="Filter products">
          <label>Search products<input id="catalogSearch" type="search" placeholder="Search products or brands" value={query} onChange={event => setQuery(event.target.value)} /></label>
          <label>Colour<select id="colorFilter" value={color} onChange={event => setColor(event.target.value)}><option value="">All colours</option>{colors.map(value => <option key={value}>{value}</option>)}</select></label>
          <label>Size<select id="sizeFilter" value={size} onChange={event => setSize(event.target.value)}><option value="">All sizes</option>{[...sizes, ...shoeSizes].map(value => <option key={value}>{value}</option>)}</select></label>
          <label>Brand<select id="brandFilter" value={brand} onChange={event => setBrand(event.target.value)}><option value="">All brands</option>{clothingBrands.map(value => <option key={value}>{value}</option>)}</select></label>
          <button id="resetFilters" type="button" onClick={reset}>Reset filters</button>
          <span id="filterCount" role="status">{filtered.length} product{filtered.length === 1 ? "" : "s"}</span>
        </div>
        <div id="containerClothing">{clothing.map(product => <ProductCard key={product.id} product={product} />)}</div>
        <h1 id="watchCollection">men's sneakers &amp; luxury watches</h1>
        <div id="containerAccessories">{accessories.map(product => <ProductCard key={product.id} product={product} />)}</div>
      </main>
      {home && <section id="about" className="storeAbout"><h2>About Rare Rabbit</h2><p>Explore men's clothing, sneakers, and accessories in our online store.</p></section>}
    </>
  );
}

function HomePage() {
  const [search, setSearch] = useState("");
  return (
    <>
      <div id="brandIntro" role="status" aria-label="Rare Rabbit loading"><div className="introMark"><RabbitMark /></div><div className="introName" aria-hidden="true"><span>Rare</span> <span>Rabbit</span></div></div>
      <SiteHeader searchValue={search} onSearch={setSearch} />
      <ProductCatalog home initialQuery={search} />
      <SiteFooter />
    </>
  );
}

function ProductDetailsPage() {
  const id = decodeURIComponent(window.location.search.slice(1).split("&")[0] || "premium-1");
  const [product, setProduct] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [mainImage, setMainImage] = useState("");
  const [size, setSize] = useState("M");
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let active = true;
    const fallback = fallbackProducts.find(item => String(item.id) === id) || fallbackProducts[0];
    fetch(`${API}/products/${encodeURIComponent(id)}`)
      .then(response => response.ok ? response.json() : Promise.reject(new Error("Product not found")))
      .catch(() => fallback)
      .then(async selected => {
        if (!active) return;
        setProduct(selected);
        setMainImage(selected.preview);
        const isShoe = /shoe|sneaker|loafer|boot/i.test(selected.name);
        setSize(isShoe ? shoeSizes[0] : "M");
        try {
          const response = await fetch(`${API}/recommendations?category=${encodeURIComponent(selected.category || selected.name.split(" ").slice(-1)[0])}`);
          if (response.ok && active) setRecommendations(await response.json());
        } catch {
          if (active) setRecommendations([]);
        }
      });
    return () => { active = false; };
  }, [id]);

  if (!product) return <PageFrame><div id="containerProduct"><p>Loading product…</p></div></PageFrame>;
  const photos = product.photos?.length ? product.photos : [product.preview];
  const productSizes = /shoe|sneaker|loafer|boot/i.test(product.name) ? shoeSizes : sizes;

  function addToCart() {
    const cart = currentCart();
    cart.push(String(product.id));
    saveCart(cart);
    const cartSizes = readStorage("shoplane-cart-sizes", {});
    cartSizes[String(product.id)] = size;
    localStorage.setItem("shoplane-cart-sizes", JSON.stringify(cartSizes));
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  return (
    <PageFrame>
      <main id="containerProduct">
        <div id="containerD">
          <div id="imageSection"><img id="imgDetails" src={mainImage} alt={product.name} /></div>
          <div id="productDetails"><h1>{product.name}</h1><h4>{product.brand || "Rare Rabbit"}</h4>
            <div id="details"><h3>Rs {Number(product.price).toLocaleString("en-IN")}</h3><h3>Description</h3><p>{product.description || "Quality products at great prices."}</p>
              <label className="sizeLabel" htmlFor="sizeSelect">Choose size</label><select id="sizeSelect" value={size} onChange={event => setSize(event.target.value)}>{productSizes.map(value => <option key={value} value={value}>{productSizes === shoeSizes ? `UK ${value}` : value}</option>)}</select>
            </div>
            <div id="productPreview"><h3>Product Preview</h3>{photos.map(photo => <button className="thumbnailButton" key={photo} type="button" onClick={() => setMainImage(photo)} aria-label={`View ${product.name} image`}><img src={photo} alt={product.name} /></button>)}</div>
            <div id="button"><button type="button" id="addToCart" onClick={addToCart}>{added ? "Added to Cart" : "Add to Cart"}</button></div>
          </div>
        </div>
      </main>
      <section id="recommendations" aria-labelledby="recommendationTitle"><h2 id="recommendationTitle">Recommended for you</h2><div id="recommendationGrid">{recommendations.map(item => <a className="recommendationLink" key={item.id} href={`contentDetails.html?${encodeURIComponent(item.id)}`}><img src={item.preview} alt={item.name} /><strong>{item.name}</strong><span>${Number(item.price).toLocaleString("en-US")}</span></a>)}</div></section>
    </PageFrame>
  );
}

function CartPage() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState(currentCart);
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [method, setMethod] = useState("upi");
  const [message, setMessage] = useState("");
  const [orderToConfirm, setOrderToConfirm] = useState(null);
  const [fields, setFields] = useState(() => {
    const auth = readStorage("rare-rabbit-auth", null);
    const profile = readStorage("shoplane-profile", {});
    return { customerName: auth?.user?.name || profile.name || "", customerEmail: auth?.user?.email || profile.email || "", addressLine: profile.address || "", city: profile.city || "", state: profile.state || "", pincode: profile.pincode || "", upiId: "" };
  });
  const cartSizes = readStorage("shoplane-cart-sizes", {});

  useEffect(() => {
    let active = true;
    fetchProducts().then(data => { if (active) setProducts(data); });
    const update = () => setCart(currentCart());
    window.addEventListener("cart-change", update);
    return () => {
      active = false;
      window.removeEventListener("cart-change", update);
    };
  }, []);

  const items = useMemo(() => cart.reduce((result, id) => {
    const product = products.find(item => String(item.id) === String(id));
    if (!product) return result;
    const existing = result.find(item => String(item.product.id) === String(id));
    if (existing) existing.quantity += 1;
    else result.push({ product, quantity: 1 });
    return result;
  }, []), [cart, products]);
  const total = items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);

  function changeQuantity(productId, action) {
    const next = [...currentCart()];
    const index = next.findIndex(id => String(id) === String(productId));
    if (action === "increase") next.push(String(productId));
    if (action === "decrease" && index >= 0) next.splice(index, 1);
    if (action === "remove") {
      for (let cursor = next.length - 1; cursor >= 0; cursor -= 1) {
        if (String(next[cursor]) === String(productId)) next.splice(cursor, 1);
      }
    }
    if (!next.some(id => String(id) === String(productId))) {
      const savedSizes = readStorage("shoplane-cart-sizes", {});
      delete savedSizes[String(productId)];
      localStorage.setItem("shoplane-cart-sizes", JSON.stringify(savedSizes));
    }
    saveCart(next);
    setCart(next);
  }

  function updateField(event) {
    setFields(current => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function prepareOrder() {
    setMessage("");
    const completeAddress = ["customerName", "addressLine", "city", "state", "pincode"].every(key => fields[key].trim());
    if (!completeAddress || !/^\d{5}(-\d{4})?$/.test(fields.pincode.trim())) {
      setMessage("Enter your name, complete address, state, city, and a valid 5-digit ZIP code.");
      return;
    }
    if (method === "upi" && !/^[\w.-]{2,}@[\w.-]{2,}$/.test(fields.upiId.trim())) {
      setMessage("Enter a valid UPI ID, for example name@upi.");
      return;
    }
    const localOrder = {
      id: `SL-${Date.now().toString().slice(-8)}`,
      status: "Order placed",
      total,
      method: method === "upi" ? "UPI" : "Cash on Delivery",
      address: `${fields.addressLine.trim()}, ${fields.city.trim()}, ${fields.state.trim()} ${fields.pincode.trim()}`,
      createdAt: new Date().toISOString()
    };
    const payload = {
      customerName: fields.customerName.trim(),
      email: fields.customerEmail.trim(),
      address: fields.addressLine.trim(),
      city: fields.city.trim(),
      state: fields.state.trim(),
      postalCode: fields.pincode.trim(),
      paymentMethod: method,
      items: cart.map(id => ({ productId: String(id), quantity: 1, size: cartSizes[String(id)] || "M" }))
    };
    try {
      const response = await fetch(`${API}/orders`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || "Could not submit order");
      }
      const remoteOrder = await response.json();
      localOrder.id = remoteOrder.id;
      localOrder.status = remoteOrder.status;
      localOrder.tracking = remoteOrder.trackingEvents;
    } catch (error) {
      if (error instanceof TypeError) {
        setMessage("The order will be saved on this device because the store server is unavailable.");
      } else {
        setMessage(error.message || "The order could not be submitted.");
        return;
      }
    }
    const orders = readStorage("shoplane-orders", []);
    orders.unshift(localOrder);
    localStorage.setItem("shoplane-order", JSON.stringify(localOrder));
    localStorage.setItem("shoplane-orders", JSON.stringify(orders));
    setOrderToConfirm(localOrder);
    if (method === "upi") {
      window.open(`upi://pay?pa=${encodeURIComponent(MERCHANT_UPI_ID)}&pn=Shoplane&am=${encodeURIComponent(total.toFixed(2))}&cu=INR&tn=Shoplane%20order`, "_blank", "noopener,noreferrer");
    }
  }

  function confirmOrder() {
    saveCart([]);
    window.location.href = "orderPlaced.html";
  }

  return (
    <PageFrame>
      <main id="cartMainContainer"><h1>Checkout</h1><h3 id="totalItem">Total Items: {cart.length}</h3>
        <div id="cartContainer">
          {items.length ? <>
            <div id="boxContainer">{items.map(({ product, quantity }) => <article id="box" key={product.id}>
              <img src={product.preview} alt={product.name} /><div className="cartProductInfo"><h3>{product.name} × <span className="quantity">{quantity}</span></h3><h4>Rs {Number(product.price).toLocaleString("en-IN")} each</h4><p className="selectedSize">Size: {cartSizes[String(product.id)] || "Standard"}</p><div className="quantityControls">
                <button type="button" data-action="decrease" aria-label={`Decrease ${product.name}`} onClick={() => changeQuantity(product.id, "decrease")}>−</button><span>{quantity}</span>
                <button type="button" data-action="increase" aria-label={`Increase ${product.name}`} onClick={() => changeQuantity(product.id, "increase")}>+</button>
                <button type="button" className="removeProduct" onClick={() => changeQuantity(product.id, "remove")}>Remove</button>
              </div></div>
            </article>)}</div>
            <aside id="totalContainer"><h2>Total Amount</h2><h4>Amount: ${total.toLocaleString("en-US")}</h4><button type="button" id="placeOrder" onClick={() => { setPaymentOpen(true); setOrderToConfirm(null); setMessage(""); }}>Checkout with UPI / COD</button></aside>
          </> : <div className="emptyCart"><h2>Your cart is empty</h2><a href="index.html">Continue shopping</a></div>}
        </div>
      </main>
      {paymentOpen && <div id="paymentPanel" onMouseDown={event => { if (event.target === event.currentTarget) setPaymentOpen(false); }}>
        <div className="paymentCard" role="dialog" aria-modal="true" aria-labelledby="paymentTitle">
          <button className="closePayment" type="button" aria-label="Close payment" onClick={() => setPaymentOpen(false)}>×</button><h2 id="paymentTitle">Checkout</h2>
          <p className="paymentAmount">Amount payable: <strong>${total.toLocaleString("en-US")}</strong></p><h3>Delivery address</h3>
          <label htmlFor="customerName">Full name</label><input id="customerName" name="customerName" autoComplete="name" placeholder="Your name" value={fields.customerName} onChange={updateField} />
          <label htmlFor="customerEmail">Email</label><input id="customerEmail" name="customerEmail" type="email" autoComplete="email" placeholder="you@example.com" value={fields.customerEmail} onChange={updateField} />
          <label htmlFor="addressLine">Street address</label><input id="addressLine" name="addressLine" autoComplete="street-address" placeholder="House number and street" value={fields.addressLine} onChange={updateField} />
          <div className="addressGrid"><div><label htmlFor="city">City</label><input id="city" name="city" autoComplete="address-level2" placeholder="City" value={fields.city} onChange={updateField} /></div><div><label htmlFor="state">State</label><input id="state" name="state" autoComplete="address-level1" placeholder="State" value={fields.state} onChange={updateField} /></div></div>
          <label htmlFor="pincode">ZIP code</label><input id="pincode" name="pincode" inputMode="numeric" autoComplete="postal-code" placeholder="5 digits" value={fields.pincode} onChange={updateField} />
          <label htmlFor="paymentMethod">Payment method</label><select id="paymentMethod" value={method} onChange={event => { setMethod(event.target.value); setMessage(""); setOrderToConfirm(null); }}><option value="upi">UPI</option><option value="cod">Cash on Delivery</option></select>
          {method === "upi" ? <div id="upiFields"><label htmlFor="upiId">Your UPI ID</label><input id="upiId" name="upiId" inputMode="email" placeholder="yourname@upi" value={fields.upiId} onChange={updateField} /><p className="paymentHint">Payment will be sent to {MERCHANT_UPI_ID}.</p></div> : <div className="paymentHint">Pay in cash when your order is delivered. No payment is required now.</div>}
          <p id="paymentError" className="paymentError" role="alert">{message || (orderToConfirm ? method === "upi" ? "Complete payment in your UPI app, then confirm below." : "Your COD order is ready. Confirm below to place it." : "")}</p>
          {!orderToConfirm ? <button id="payNow" type="button" onClick={prepareOrder}>{method === "cod" ? "Place COD order" : "Continue to UPI app"}</button> : <button id="confirmPayment" className="confirmPayment" type="button" onClick={confirmOrder}>{method === "upi" ? "I've completed payment" : "Place order"}</button>}
        </div>
      </div>}
    </PageFrame>
  );
}

function readProfile() {
  const profile = { ...profileDefaults, ...readStorage("shoplane-profile", {}) };
  const auth = readStorage("rare-rabbit-auth", null);
  if (auth?.user?.email) profile.email = auth.user.email;
  if (auth?.user?.name && profile.name === profileDefaults.name) profile.name = auth.user.name;
  return profile;
}

function initials(name) {
  return name.split(" ").filter(Boolean).slice(0, 2).map(part => part[0]).join("").toUpperCase() || "RR";
}

function ProfilePage() {
  const [profile, setProfile] = useState(readProfile);
  const [saved, setSaved] = useState("");
  const orders = readStorage("shoplane-orders", []);

  function change(event) {
    setProfile(current => ({ ...current, [event.target.name]: event.target.value }));
  }

  function save(event) {
    event.preventDefault();
    localStorage.setItem("shoplane-profile", JSON.stringify(profile));
    window.dispatchEvent(new Event("profile-change"));
    setSaved("Profile saved successfully.");
  }

  function uploadPhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setSaved("Choose a valid image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const updated = { ...profile, photo: reader.result };
      setProfile(updated);
      localStorage.setItem("shoplane-profile", JSON.stringify(updated));
      window.dispatchEvent(new Event("profile-change"));
    };
    reader.onerror = () => setSaved("The selected image could not be read.");
    reader.readAsDataURL(file);
  }

  return (
    <PageFrame><main id="profilePage">
      <section className="profileHero"><label className="avatarPicker" htmlFor="profilePhoto"><div className="avatar" id="avatar" style={profile.photo ? { backgroundImage: `url("${profile.photo}")` } : undefined}>{profile.photo ? "" : initials(profile.name)}</div><span>Change photo</span><input id="profilePhoto" type="file" accept="image/png,image/jpeg,image/webp" onChange={uploadPhoto} /></label>
        <div><p className="eyebrow">RARE RABBIT MEMBER</p><h1 id="profileHeading">{profile.name}</h1><p>Manage your personal information, address, preferences, and orders.</p></div>
      </section>
      <form id="profileForm" onSubmit={save}>
        <section className="profileSection"><h2>Personal information</h2><div className="formGrid"><label>Full name<input name="name" required value={profile.name} onChange={change} /></label><label>Email<input name="email" type="email" required value={profile.email} onChange={change} /></label><label>Phone<input name="phone" type="tel" required value={profile.phone} onChange={change} /></label><label>Date of birth<input name="birthDate" type="date" value={profile.birthDate} onChange={change} /></label></div></section>
        <section className="profileSection"><h2>Delivery address</h2><div className="formGrid"><label>Address<input name="address" required value={profile.address} onChange={change} /></label><label>City<input name="city" required value={profile.city} onChange={change} /></label><label>State<input name="state" required value={profile.state} onChange={change} /></label><label>PIN code<input name="pincode" inputMode="numeric" pattern="[0-9]{6}" required value={profile.pincode} onChange={change} /></label></div></section>
        <section className="profileSection"><h2>Shopping preferences</h2><div className="formGrid"><label>Favourite category<select name="category" value={profile.category} onChange={change}>{["Shirts", "T-shirts", "Jackets", "Trousers", "Accessories"].map(item => <option key={item}>{item}</option>)}</select></label><label>Preferred size<select name="size" value={profile.size} onChange={change}>{sizes.slice(1).map(item => <option key={item}>{item}</option>)}</select></label></div></section>
        <div className="profileActions"><p id="saveMessage" role="status">{saved}</p><button type="submit">Save changes</button></div>
      </form>
      <section className="profileSection recentOrders"><h2>Recent orders</h2>{orders.length ? orders.slice(0, 3).map(order => <p key={order.id}><strong>{order.id}</strong> · {order.method} · Rs {Number(order.total).toLocaleString("en-IN")} · <span className="orderState">{order.status}</span></p>) : <p>No orders yet. Your completed orders will appear here.</p>}</section>
    </main></PageFrame>
  );
}

function normalizeOrders(orders) {
  return orders.map(order => ({
    id: order.id,
    status: order.status,
    total: order.total,
    method: order.payment?.method || order.method,
    address: order.address && typeof order.address === "object" ? `${order.address.line}, ${order.address.city}, ${order.address.state} ${order.address.postalCode}` : order.address,
    createdAt: order.createdAt,
    deliveryEta: order.deliveryEta
  }));
}

function OrdersPage() {
  const [orders, setOrders] = useState(() => {
    const local = readStorage("shoplane-orders", []);
    const previous = readStorage("shoplane-order", null);
    if (!local.length && previous) return [previous];
    return local;
  });

  useEffect(() => {
    let active = true;
    async function refresh() {
      try {
        const response = await fetch(`${API}/orders`);
        if (!response.ok) return;
        const remote = await response.json();
        if (active && remote.length) setOrders(normalizeOrders(remote));
      } catch {
        // Local order history remains visible while the API is offline.
      }
    }
    refresh();
    const timer = window.setInterval(refresh, 1000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const now = Date.now();
  const shownOrders = orders.map(order => {
    const created = new Date(order.createdAt).getTime();
    const delivered = order.status !== "Delivered" && Number.isFinite(created) && now - created >= 60000;
    return { ...order, status: delivered ? "Delivered" : order.status };
  });

  return (
    <PageFrame><main id="ordersPage"><h1>My Orders</h1>
      {shownOrders.length ? shownOrders.map(order => {
        const created = new Date(order.createdAt).getTime();
        const remaining = Math.max(0, 60000 - (now - created));
        const delivered = order.status === "Delivered";
        const status = delivered ? "Delivered" : `Delivering in ${Math.ceil(remaining / 1000)} seconds`;
        return <article className="orderCard" key={order.id}><div className="orderHeading"><h2>Order {order.id}</h2><span className={`status ${delivered ? "delivered" : "onTheWay"}`}>{status}</span></div>
          <p><strong>Placed:</strong> {Number.isFinite(created) ? new Date(created).toLocaleString() : "—"}</p><p><strong>Payment:</strong> {order.method} · <strong>Total:</strong> Rs {Number(order.total).toLocaleString("en-IN")}</p><p><strong>Delivery address:</strong> {order.address}</p>
          <div className="progress"><span className="active">Placed</span><span className={delivered ? "active" : ""}>{delivered ? "Delivered" : "On the way"}</span></div>
        </article>;
      }) : <div className="noOrders"><h2>No orders yet</h2><a href="index.html">Start shopping</a></div>}
    </main></PageFrame>
  );
}

function OrderPlacedPage() {
  const [order, setOrder] = useState(() => readStorage("shoplane-order", null));
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    saveCart([]);
    const timer = window.setInterval(() => {
      const current = readStorage("shoplane-order", null);
      setNow(Date.now());
      if (!current) return;
      const createdAt = new Date(current.createdAt).getTime();
      if (Number.isFinite(createdAt) && Date.now() - createdAt >= 60000 && current.status !== "Delivered") {
        const updated = { ...current, status: "Delivered" };
        localStorage.setItem("shoplane-order", JSON.stringify(updated));
        setOrder(updated);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);
  const created = order ? new Date(order.createdAt).getTime() : 0;
  const delivered = order?.status === "Delivered" || (Number.isFinite(created) && now - created >= 60000);

  return (
    <PageFrame><main id="orderContainer"><div id="check" aria-hidden="true"><svg className="orderCheck" viewBox="0 0 64 64"><circle cx="32" cy="32" r="29" fill="currentColor" /><path d="m18 32 9 9 19-20" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></svg></div><div id="aboutCheck"><h1>Order Placed Successfully!</h1><p>Your order details and delivery status are shown below.</p>
      {order && <div id="orderStatus" aria-live="polite"><p><strong>Order ID:</strong> {order.id}</p><p><strong>Payment:</strong> {order.method} · <strong>Total:</strong> Rs {Number(order.total).toLocaleString("en-IN")}</p><p><strong>Delivering to:</strong> {order.address}</p><p className="deliveryMessage">{delivered ? "Delivered" : `Expected delivery in ${Math.ceil(Math.max(0, 60000 - (now - created)) / 1000)} seconds`}</p><div className="statusTrack"><span className="active">Order placed</span><span className={delivered ? "active" : ""}>{delivered ? "Delivered" : "On the way"}</span></div></div>}
      {!order && <div id="orderStatus" aria-live="polite"><p>No recent order details were found.</p><a href="index.html">Continue shopping</a></div>}
    </div></main></PageFrame>
  );
}

function AuthPage() {
  const [mode, setMode] = useState("login");
  const [message, setMessage] = useState("");
  const [values, setValues] = useState({ name: "", email: "", password: "" });
  const [googleId, setGoogleId] = useState("");

  useEffect(() => {
    fetch(`${API}/config`).then(response => response.ok ? response.json() : Promise.reject(new Error("Could not load sign-in configuration")))
      .then(config => setGoogleId(config.googleClientId || ""))
      .catch(() => setGoogleId(""));
  }, []);

  useEffect(() => {
    if (!googleId) return;
    const interval = window.setInterval(() => {
      if (!window.google?.accounts?.id) return;
      window.clearInterval(interval);
      window.google.accounts.id.initialize({ client_id: googleId, callback: handleGoogle });
      const target = document.getElementById("googleButton");
      if (target) window.google.accounts.id.renderButton(target, { theme: "outline", size: "large", width: 360, text: "continue_with" });
    }, 100);
    return () => window.clearInterval(interval);
  }, [googleId]);

  function finishAuth(result) {
    localStorage.setItem("rare-rabbit-auth", JSON.stringify(result));
    const profile = readStorage("shoplane-profile", {});
    profile.email = result.user.email;
    profile.name = result.user.name || profile.name;
    if (result.user.photo) profile.photo = result.user.photo;
    localStorage.setItem("shoplane-profile", JSON.stringify(profile));
    window.location.href = "index.html";
  }

  async function handleGoogle(response) {
    try {
      const result = await fetch(`${API}/auth/google`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ credential: response.credential }) });
      const data = await result.json();
      if (!result.ok) throw new Error(data.error || "Google sign-in failed");
      finishAuth(data);
    } catch (error) {
      setMessage(error.message || "Google sign-in failed");
    }
  }

  async function submit(event) {
    event.preventDefault();
    setMessage("");
    try {
      const response = await fetch(`${API}/auth/${mode === "signup" ? "signup" : "login"}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: values.email.trim(), password: values.password, ...(mode === "signup" ? { name: values.name.trim() } : {}) })
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Authentication failed");
      finishAuth(result);
    } catch (error) {
      setMessage(error.message || "Authentication failed");
    }
  }

  return <main className="authShell"><a className="back" href="index.html">← Rare Rabbit</a><section className="authCard">
    <div className="authBrand"><span className="rabbit">◆</span><h1>Rare Rabbit</h1><p>Premium American menswear.</p></div>
    <div className="tabs"><button className={mode === "login" ? "active" : ""} type="button" onClick={() => { setMode("login"); setMessage(""); }}>Log in</button><button className={mode === "signup" ? "active" : ""} type="button" onClick={() => { setMode("signup"); setMessage(""); }}>Sign up</button></div>
    <p id="authMessage" className="message" role="alert">{message}</p>
    <form id="authForm" onSubmit={submit}>
      {mode === "signup" && <label>Full name<input name="name" autoComplete="name" required value={values.name} onChange={event => setValues(current => ({ ...current, name: event.target.value }))} /></label>}
      <label>Email<input name="email" type="email" autoComplete="email" required value={values.email} onChange={event => setValues(current => ({ ...current, email: event.target.value }))} /></label>
      <label>Password<input name="password" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength="8" required value={values.password} onChange={event => setValues(current => ({ ...current, password: event.target.value }))} /></label>
      <button className="primary" type="submit">{mode === "login" ? "Log in" : "Create account"}</button>
    </form>
    <div className="divider"><span>or</span></div><div id="googleButton" className="googleButton">{!googleId && <small>Google sign-in becomes available after GOOGLE_CLIENT_ID is configured.</small>}</div>
    <p className="privacy">Your password is hashed by the backend. Google sign-in is verified through Google Identity Services when configured.</p>
  </section></main>;
}

function AdminPage() {
  const [token, setToken] = useState("dev-admin-token");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function request(path, options = {}) {
    const response = await fetch(`${API}${path}`, { ...options, headers: { "content-type": "application/json", "x-admin-token": token.trim(), ...(options.headers || {}) } });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Request failed");
    return result;
  }

  async function load() {
    setLoading(true);
    try {
      const [productData, orderData] = await Promise.all([request("/products"), request("/orders")]);
      setProducts(productData);
      setOrders(orderData);
      setMessage("");
    } catch (error) {
      setMessage(`${error.message}. Start the backend first.`);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function updateProduct(id, key, value) {
    setProducts(current => current.map(product => product.id === id ? { ...product, [key]: value } : product));
  }

  async function saveProduct(product) {
    try {
      await request(`/products/${product.id}`, { method: "PATCH", body: JSON.stringify({ category: product.category, price: Number(product.price), stock: Number(product.stock) }) });
      setMessage("Inventory updated");
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function updateStatus(orderId, status) {
    try {
      const updated = await request(`/orders/${orderId}`, { method: "PATCH", body: JSON.stringify({ status }) });
      setOrders(current => current.map(order => order.id === orderId ? updated : order));
      setMessage("Shipment status updated");
    } catch (error) {
      setMessage(error.message);
    }
  }

  return <main className="adminShell">
    <header><a href="index.html">← Rare Rabbit</a><h1>Merchant Console</h1><p>Manage inventory and shipment status.</p></header>
    <section className="adminControls"><label>Admin token<input id="adminToken" type="password" value={token} onChange={event => setToken(event.target.value)} /></label><button id="refresh" type="button" disabled={loading} onClick={load}>{loading ? "Loading…" : "Refresh data"}</button><span id="message" role="status">{message}</span></section>
    <section><h2>Inventory</h2><div className="tableWrap"><table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Save</th></tr></thead><tbody id="products">{products.map(product => <tr key={product.id}><td><img src={product.preview} alt={product.name} />{product.name}</td><td><input aria-label={`${product.name} category`} value={product.category} onChange={event => updateProduct(product.id, "category", event.target.value)} /></td><td><input aria-label={`${product.name} price`} type="number" min="0" value={product.price} onChange={event => updateProduct(product.id, "price", event.target.value)} /></td><td><input aria-label={`${product.name} stock`} type="number" min="0" value={product.stock} onChange={event => updateProduct(product.id, "stock", event.target.value)} /></td><td><button type="button" onClick={() => saveProduct(product)}>Save</button></td></tr>)}</tbody></table></div></section>
    <section><h2>Orders</h2><div id="orders" className="orderGrid">{orders.length ? orders.map(order => <article className="orderCard" key={order.id}><h3>{order.id}</h3><p>{order.customer.name} · {order.customer.email || "No email"}</p><p>{order.items.map(item => `${item.name} × ${item.quantity}`).join(" · ")}</p><p>Total: ${Number(order.total).toFixed(2)} · {order.payment.method.toUpperCase()}</p><select aria-label={`Shipment status for ${order.id}`} value={order.status} onChange={event => updateStatus(order.id, event.target.value)}>{orderStatuses.map(status => <option key={status}>{status}</option>)}</select></article>) : <p>No orders yet.</p>}</div></section>
  </main>;
}

function App() {
  const page = window.location.pathname.split("/").pop() || "index.html";

  if (page === "content.html") {
    const initialQuery = new URLSearchParams(window.location.search).get("search") || "";
    return <ShopRoute initialQuery={initialQuery} />;
  }
  if (page === "contentDetails.html") return <ProductDetailsPage />;
  if (page === "cart.html") return <CartPage />;
  if (page === "orderPlaced.html") return <OrderPlacedPage />;
  if (page === "orders.html") return <OrdersPage />;
  if (page === "profile.html") return <ProfilePage />;
  if (page === "auth.html") return <AuthPage />;
  if (page === "admin.html") return <AdminPage />;
  if (page === "slider.html") return <SlideShow interval={2000} />;
  return <HomePage />;
}

function ShopRoute({ initialQuery }) {
  const [search, setSearch] = useState(initialQuery);
  return <PageFrame searchValue={search} onSearch={setSearch}><ProductCatalog initialQuery={search} /></PageFrame>;
}

const page = window.location.pathname.split("/").pop() || "index.html";
const styleImports = {
  "index.html": () => Promise.all([import("../css/brandIntro.css"), import("../css/header.css"), import("../css/content.css"), import("../css/footer.css"), import("./slider.css")]),
  "content.html": () => Promise.all([import("../css/header.css"), import("../css/content.css"), import("../css/footer.css")]),
  "contentDetails.html": () => Promise.all([import("../css/header.css"), import("../css/contetDetails.css"), import("../css/footer.css")]),
  "cart.html": () => Promise.all([import("../css/header.css"), import("../css/cart.css"), import("../css/footer.css")]),
  "orderPlaced.html": () => Promise.all([import("../css/header.css"), import("../css/orderPlaced.css"), import("../css/footer.css")]),
  "orders.html": () => Promise.all([import("../css/header.css"), import("../css/orders.css"), import("../css/footer.css")]),
  "profile.html": () => Promise.all([import("../css/header.css"), import("../css/profile.css"), import("../css/footer.css")]),
  "auth.html": () => import("../auth.css"),
  "admin.html": () => import("../admin.css"),
  "slider.html": () => import("./slider.css")
};
document.title = ({
  "index.html": "Rare Rabbit | Premium Fashion",
  "content.html": "Shop | Rare Rabbit",
  "contentDetails.html": "Product Details | Rare Rabbit",
  "cart.html": "Cart | Rare Rabbit",
  "orderPlaced.html": "Order Status | Rare Rabbit",
  "orders.html": "My Orders | Rare Rabbit",
  "profile.html": "My Profile | Rare Rabbit",
  "auth.html": "Sign in | Rare Rabbit",
  "admin.html": "Rare Rabbit | Merchant Console",
  "slider.html": "Rare Rabbit | Collections"
})[page] || "Rare Rabbit | Premium Fashion";
document.body.className = `page-${page.replace(".html", "")}`;
(styleImports[page] || styleImports["index.html"])().then(() => createRoot(document.getElementById("root")).render(<App />));
