const badge = document.getElementById("badge");
if (badge) badge.textContent = "0";
const orderStatus = document.getElementById("orderStatus");
let order = null;
try { order = JSON.parse(localStorage.getItem("shoplane-order") || "null"); } catch (_) { order = null; }
function updateOrderStatus() {
  if (!orderStatus || !order) return;
  const delivered = Date.now() - new Date(order.createdAt).getTime() >= 60000;
  if (delivered && order.status !== "Delivered") { order.status = "Delivered"; localStorage.setItem("shoplane-order", JSON.stringify(order)); }
  const message = delivered ? "Delivered" : `Expected delivery in ${Math.ceil(Math.max(0, 60000 - (Date.now() - new Date(order.createdAt).getTime())) / 1000)} seconds`;
  orderStatus.innerHTML = `<p><strong>Order ID:</strong> ${order.id}</p><p><strong>Payment:</strong> ${order.method} · <strong>Total:</strong> Rs ${Number(order.total).toLocaleString("en-IN")}</p><p><strong>Delivering to:</strong> ${order.address}</p><p class="deliveryMessage">${message}</p><div class="statusTrack"><span class="active">Order placed</span><span class="${delivered ? "active" : ""}">${delivered ? "Delivered" : "On the way"}</span></div>`;
}
updateOrderStatus();
setInterval(updateOrderStatus, 1000);
localStorage.removeItem("shoplane-cart");
document.cookie = "counter=0; path=/; SameSite=Lax";
