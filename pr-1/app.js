const PRODUCTS = [
  { id: "tote", name: "Canvas tote", price: 18.0 },
  { id: "mug", name: "Enamel mug", price: 12.5 },
  { id: "cap", name: "Cotton cap", price: 15.0 },
];

const cart = JSON.parse(localStorage.getItem("cart") || "{}");

// Percent off the subtotal.
const COUPONS = { SAVE10: 10, WELCOME20: 20 };
let coupon = null;

function discount(s) {
  if (!coupon) return 0;
  return s * COUPONS[coupon] / 10;
}

function money(n) {
  return "£" + n.toFixed(2);
}

function subtotal() {
  return Object.entries(cart).reduce((sum, [id, qty]) => {
    const p = PRODUCTS.find((x) => x.id === id);
    return sum + (p ? p.price * qty : 0);
  }, 0);
}

function render() {
  document.getElementById("products").innerHTML = PRODUCTS.map(
    (p) => `<div class="product"><h3>${p.name}</h3><p>${money(p.price)}</p>
      <button type="button" data-add="${p.id}">Add to cart</button></div>`
  ).join("");
  document.getElementById("lines").innerHTML = Object.entries(cart)
    .map(([id, qty]) => {
      const p = PRODUCTS.find((x) => x.id === id);
      return p ? `<li>${p.name} × ${qty}</li>` : "";
    })
    .join("");
  const s = subtotal();
  const d = discount(s);
  document.getElementById("subtotal").textContent = money(s);
  document.getElementById("discount-row").hidden = d === 0;
  document.getElementById("discount").textContent = "−" + money(d);
  document.getElementById("total").textContent = money(s - d);
  document.getElementById("checkout").disabled = s === 0;
}

document.addEventListener("click", (e) => {
  const id = e.target.dataset.add;
  if (id) {
    cart[id] = (cart[id] || 0) + 1;
    localStorage.setItem("cart", JSON.stringify(cart));
    document.getElementById("coupon-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const code = document.getElementById("coupon").value.trim();
  if (COUPONS[code]) {
    coupon = code;
    document.getElementById("status").textContent = code + " applied.";
  } else {
    document.getElementById("status").textContent = "That code does not work.";
  }
  render();
});

render();
  }
  if (e.target.id === "checkout") {
    document.getElementById("status").textContent =
      "Order placed for " + document.getElementById("total").textContent + " (demo, no payment).";
  }
});

document.getElementById("coupon-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const code = document.getElementById("coupon").value.trim();
  if (COUPONS[code]) {
    coupon = code;
    document.getElementById("status").textContent = code + " applied.";
  } else {
    document.getElementById("status").textContent = "That code does not work.";
  }
  render();
});

render();
