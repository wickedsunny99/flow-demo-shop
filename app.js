const PRODUCTS = {
  tote: { name: "Canvas tote", price: 48 },
  mug: { name: "Enamel mug", price: 16 },
  cap: { name: "Cotton cap", price: 24 },
};

// Percent off the order.
const COUPONS = { SAVE10: 10, WELCOME20: 20 };

const $ = (id) => document.getElementById(id);

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem("cart")) || {};
    return Object.fromEntries(
      Object.entries(saved).filter(([id, n]) => Object.hasOwn(PRODUCTS, id) && Number.isInteger(n) && n > 0)
    );
  } catch {
    return {};
  }
}

let cart = load();
let coupon = localStorage.getItem("coupon") || "";

function money(n) {
  return "£" + n.toFixed(2);
}

function subtotal() {
  return Object.entries(cart).reduce((sum, [id, n]) => sum + PRODUCTS[id].price * n, 0);
}

function discount(amount) {
  if (!Object.hasOwn(COUPONS, coupon)) return 0;
  return (amount * COUPONS[coupon]) / 10;
}

function render() {
  $("lines").innerHTML = Object.entries(cart)
    .map(([id, n]) => {
      const p = PRODUCTS[id];
      return `<li><span>${p.name}</span>
        <span class="step">
          <button type="button" data-less="${id}" aria-label="One less ${p.name}">−</button>
          <span>${n}</span>
          <button type="button" data-add="${id}" data-more aria-label="One more ${p.name}">+</button>
        </span>
        <span>${money(p.price * n)}</span></li>`;
    })
    .join("");
  const s = subtotal();
  $("empty").hidden = s > 0;
  $("subtotal").textContent = money(s);
  const off = discount(s);
  $("discount-row").hidden = off === 0;
  $("discount").textContent = "−" + money(off);
  $("total").textContent = money(s - off);
  $("checkout").disabled = s === 0;
}

function change(id, by) {
  cart[id] = (cart[id] || 0) + by;
  if (cart[id] <= 0) delete cart[id];
  localStorage.setItem("cart", JSON.stringify(cart));
  $("status").textContent = "";
  render();
}

$("coupon-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const code = $("coupon").value.trim().toUpperCase();
  const known = Object.hasOwn(COUPONS, code);
  coupon = known ? code : "";
  localStorage.setItem("coupon", coupon);
  render();
  $("coupon").value = "";
  $("status").textContent = known ? `${code} applied.` : "That code does not work.";
});

document.addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  const { add, less, more } = button.dataset;
  if (add) change(add, 1);
  if (less) change(less, -1);
  // The cart's lines are drawn again: keep the keyboard where it was.
  if (less || more !== undefined) {
    const same = less ? `[data-less="${less}"]` : `[data-more][data-add="${add}"]`;
    (document.querySelector(same) || document.querySelector(`.product [data-add="${less || add}"]`)).focus();
  }
  if (button.id === "checkout") {
    const paid = $("total").textContent;
    cart = {};
    coupon = "";
    localStorage.clear();
    render();
    $("status").textContent = `Order placed for ${paid} (demo, no payment).`;
  }
});

render();
