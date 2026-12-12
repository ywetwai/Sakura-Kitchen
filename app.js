const MENU_ITEMS = [
  {
    id: 1,
    name: "Herb Grilled Chicken",
    category: "Mains",
    price: 1280,
    description: "Pan-seared chicken with rosemary, garlic butter, and roasted potatoes."
  },
  {
    id: 2,
    name: "Crispy Tofu Rice Bowl",
    category: "Bowls & Noodles",
    price: 1080,
    description: "Steamed jasmine rice topped with crispy tofu, pickled greens, and sesame sauce."
  },
  {
    id: 3,
    name: "Spicy Sesame Noodles",
    category: "Bowls & Noodles",
    price: 1150,
    description: "Wheat noodles tossed in roasted chili-sesame dressing with scallions."
  },
  {
    id: 4,
    name: "Lemon Garlic Shrimp Plate",
    category: "Mains",
    price: 1450,
    description: "Sautéed shrimp with fresh lemon, parsley, and warm sourdough."
  },
  {
    id: 5,
    name: "Iced Matcha Latte",
    category: "Drinks",
    price: 580,
    description: "Stone-ground ceremonial matcha whisked over chilled milk."
  },
  {
    id: 6,
    name: "Cold Brew Black Coffee",
    category: "Drinks",
    price: 480,
    description: "Slow-steeped single-origin cold brew with clean cocoa notes."
  }
];

let activeCategory = "All";
let cart = [];

function formatYen(amount) {
  return `¥${amount.toLocaleString("en-US")}`;
}

function escapeHtml(text) {
  return String(text ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function renderMenu() {
  const grid = document.getElementById("menuGrid");
  const countEl = document.getElementById("itemCount");
  const filtered =
    activeCategory === "All"
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === activeCategory);

  countEl.textContent = `${filtered.length} items`;

  grid.innerHTML = filtered
    .map(
      (item) => `
      <article class="dish-card">
        <div>
          <span class="dish-meta">${escapeHtml(item.category)}</span>
          <h3 class="dish-title">${escapeHtml(item.name)}</h3>
          <p class="dish-desc">${escapeHtml(item.description)}</p>
        </div>
        <div class="dish-footer">
          <span class="price">${formatYen(item.price)}</span>
          <button type="button" class="btn-add" data-add-id="${item.id}">+ Add</button>
        </div>
      </article>
    `
    )
    .join("");
}

function renderCart() {
  const listEl = document.getElementById("selectedList");
  const totalEl = document.getElementById("totalPrice");

  if (cart.length === 0) {
    listEl.innerHTML =
      '<li class="selected-item" style="color:#64748b;">No dishes selected yet.</li>';
    totalEl.textContent = "¥0";
    return;
  }

  let total = 0;
  listEl.innerHTML = cart
    .map((entry, idx) => {
      total += entry.price;
      return `
        <li class="selected-item">
          <span>${escapeHtml(entry.name)} (${formatYen(entry.price)})</span>
          <button type="button" class="btn-remove" data-remove-idx="${idx}" aria-label="Remove item">×</button>
        </li>
      `;
    })
    .join("");

  totalEl.textContent = formatYen(total);
}

document.querySelector(".category-bar").addEventListener("click", (e) => {
  const btn = e.target.closest(".tab-btn");
  if (!btn) return;
  activeCategory = btn.dataset.category;
  document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
  renderMenu();
});

document.getElementById("menuGrid").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-add-id]");
  if (!btn) return;
  const id = Number(btn.dataset.addId);
  const dish = MENU_ITEMS.find((m) => m.id === id);
  if (dish) {
    cart.push(dish);
    renderCart();
  }
});

document.getElementById("selectedList").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-remove-idx]");
  if (!btn) return;
  const idx = Number(btn.dataset.removeIdx);
  cart.splice(idx, 1);
  renderCart();
});

document.getElementById("bookingForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const data = new FormData(e.target);
  const guestName = data.get("guestName").trim();
  const guestCount = data.get("guestCount");
  const visitTime = data.get("visitTime");
  const notes = data.get("notes").trim();

  const total = cart.reduce((sum, item) => sum + item.price, 0);
  const box = document.getElementById("confirmationBox");
  box.hidden = false;
  box.innerHTML = `
    <strong>Reservation Summary Created</strong><br />
    Guest: ${escapeHtml(guestName)} (${escapeHtml(guestCount)} people at ${escapeHtml(visitTime)})<br />
    Pre-selected Dishes: ${cart.length} item(s) — ${formatYen(total)}
    ${notes ? `<br />Notes: ${escapeHtml(notes)}` : ""}
  `;
});

renderMenu();
renderCart();
