const PRODUCTS = {
  tote: { name: "Canvas tote", price: 48 },
  mug: { name: "Enamel mug", price: 16 },
  cap: { name: "Cotton cap", price: 24 },
};

const DELIVERY = 4.95;
const FREE_FROM = 60;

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

function money(n) {
  return "£" + n.toFixed(2);
}

function subtotal() {
  return Object.entries(cart).reduce((sum, [id, n]) => sum + PRODUCTS[id].price * n, 0);
}

function delivery(s) {
  return s > FREE_FROM ? 0 : DELIVERY;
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
  $("delivery").textContent = delivery(s) ? money(delivery(s)) : "Free";
  $("total").textContent = money(s + delivery(s));
  $("checkout").disabled = s === 0;
}

function change(id, by) {
  cart[id] = (cart[id] || 0) + by;
  if (cart[id] <= 0) delete cart[id];
  localStorage.setItem("cart", JSON.stringify(cart));
  $("status").textContent = "";
  render();
}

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
    localStorage.removeItem("cart");
    render();
    $("status").textContent = `Order placed for ${paid} (demo, no payment).`;
  }
});

render();
