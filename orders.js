function readOrders() {
  try {
    const orders = JSON.parse(localStorage.getItem("shoplane-orders") || "[]");
    const previousOrder = JSON.parse(localStorage.getItem("shoplane-order") || "null");
    if (!orders.length && previousOrder) { orders.push(previousOrder); localStorage.setItem("shoplane-orders", JSON.stringify(orders)); }
    return orders;
  } catch (_) { return []; }
}
function saveOrders(orders) { localStorage.setItem("shoplane-orders", JSON.stringify(orders)); }
async function renderOrders() {
  const list = document.getElementById("ordersList");
  let orders = readOrders();
  try { const response = await fetch("http://localhost:3000/api/orders"); if (response.ok) { const remoteOrders = await response.json(); if (remoteOrders.length) orders = remoteOrders.map(order => ({ id: order.id, status: order.status, total: order.total, method: order.payment.method, address: `${order.address.line}, ${order.address.city}, ${order.address.state} ${order.address.postalCode}`, createdAt: order.createdAt })); } } catch (_) { /* local history remains available when the backend is offline */ }
  if (!orders.length) { list.innerHTML = '<div class="noOrders"><h2>No orders yet</h2><a href="index.html">Start shopping</a></div>'; return; }
  const now = Date.now(); let changed = false;
  orders.forEach(order => { if (order.status !== "Delivered" && now - new Date(order.createdAt).getTime() >= 60000) { order.status = "Delivered"; changed = true; } });
  if (changed) saveOrders(orders);
  list.innerHTML = orders.map(order => {
    const remaining = Math.max(0, 60000 - (now - new Date(order.createdAt).getTime()));
    const status = order.status === "Delivered" ? "Delivered" : `Delivering in ${Math.ceil(remaining / 1000)} seconds`;
    return `<article class="orderCard"><div class="orderHeading"><h2>Order ${order.id}</h2><span class="status ${order.status === "Delivered" ? "delivered" : "onTheWay"}">${status}</span></div><p><strong>Placed:</strong> ${new Date(order.createdAt).toLocaleString()}</p><p><strong>Payment:</strong> ${order.method} · <strong>Total:</strong> Rs ${Number(order.total).toLocaleString("en-IN")}</p><p><strong>Delivery address:</strong> ${order.address}</p><div class="progress"><span class="active">Placed</span><span class="${order.status === "Delivered" ? "active" : ""}">${order.status === "Delivered" ? "Delivered" : "On the way"}</span></div></article>`;
  }).join("");
}
renderOrders();
setInterval(renderOrders, 1000);
