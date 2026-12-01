/* =========================================================
   Yamaha Motorcycle Shop - Simple E-Commerce Shopping Cart
   Sections: 1) Data  2) State  3) Helpers  4) Rendering
             5) Cart actions  6) Checkout  7) Events  8) Init
   ========================================================= */

/* ---------- 1) PRODUCT DATA ---------- */
const products = [
  {
    id: 1,
    name: "Yamaha Mio i 125",
    category: "Scooter",
    description: "Lightweight automatic scooter with an easy-to-ride feel, ideal for daily city commuting.",
    price: 78000,
    image: "images/mio-i-125.jpg"
  },
  {
    id: 2,
    name: "Yamaha Mio Gravis",
    category: "Scooter",
    description: "Stylish compact scooter with comfortable seating and practical underseat storage.",
    price: 84000,
    image: "images/mio-gravis.jpg"
  },
  {
    id: 3,
    name: "Yamaha Fazzio Hybrid",
    category: "Scooter",
    description: "Retro-styled scooter with hybrid assist for smooth starts and good fuel economy.",
    price: 95000,
    image: "images/fazzio.jpg"
  },
  {
    id: 4,
    name: "Yamaha NMAX 155",
    category: "Scooter",
    description: "Premium maxi-scooter with a roomy seat and strong highway performance.",
    price: 155000,
    image: "images/nmax-155.jpg"
  },
  {
    id: 5,
    name: "Yamaha Aerox 155",
    category: "Scooter",
    description: "Sporty scooter with aggressive styling and a powerful 155cc engine.",
    price: 145000,
    image: "images/aerox-155.jpg"
  },
  {
    id: 6,
    name: "Yamaha Sniper 155",
    category: "Underbone",
    description: "Popular sporty underbone with quick acceleration and agile handling.",
    price: 120000,
    image: "images/sniper-155.jpg"
  },
  {
    id: 7,
    name: "Yamaha XSR155",
    category: "Retro",
    description: "Neo-retro roadster that mixes classic looks with modern 155cc performance.",
    price: 155000,
    image: "images/xsr155.jpg"
  },
  {
    id: 8,
    name: "Yamaha MT-15",
    category: "Naked",
    description: "Aggressive naked bike with sharp styling and responsive everyday power.",
    price: 165000,
    image: "images/mt-15.jpg"
  },
  {
    id: 9,
    name: "Yamaha YZF-R15M",
    category: "Sport",
    description: "Race-inspired sportbike with full fairings, built for the thrill seeker.",
    price: 285000,
    image: "images/yzf-r15m.jpg"
  },
  {
    id: 10,
    name: "Yamaha WR155R",
    category: "Adventure",
    description: "Lightweight dual-sport made for both city streets and rough trails.",
    price: 195000,
    image: "images/wr155r.jpg"
  },
  {
    id: 11,
    name: "Yamaha Ténéré 700",
    category: "Adventure",
    description: "Rally-bred adventure bike with long-travel suspension for far-off roads.",
    price: 690000,
    image: "images/tenere-700.jpg"
  },
  {
    id: 12,
    name: "Yamaha MT-09",
    category: "Naked",
    description: "Powerful triple-cylinder hyper-naked bike with sharp, muscular styling.",
    price: 560000,
    image: "images/mt-09.jpg"
  }
];

/* ---------- 2) STATE ---------- */
const USERS_KEY   = "motohub_users";      // all registered accounts
const SESSION_KEY = "motohub_session";    // email of the logged-in user
const DATA_PREFIX = "motohub_data_";      // per-account data: cart, orders, theme
let currentUser = null;  // { name, email, profile: { address, payment } } or null
let cart = [];           // array of { id, quantity } (belongs to the logged-in account)
let orders = [];         // order history of the logged-in account
let activeCategory = "All";   // current product filter

/* ---------- DOM references ---------- */
const productGrid   = document.getElementById("product-grid");
const filtersEl     = document.getElementById("filters");
const cartSidebar   = document.getElementById("cart-sidebar");
const overlay       = document.getElementById("overlay");
const cartItemsEl   = document.getElementById("cart-items");
const cartCountEl   = document.getElementById("cart-count");
const cartTotalEl   = document.getElementById("cart-total");
const checkoutBtn   = document.getElementById("checkout-btn");
const clearBtn      = document.getElementById("clear-btn");
const checkoutModal = document.getElementById("checkout-modal");
const checkoutForm  = document.getElementById("checkout-form");
const checkoutTotal = document.getElementById("checkout-total");
const confirmModal  = document.getElementById("confirm-modal");
const confirmMsg    = document.getElementById("confirm-message");
const confirmSummary = document.getElementById("confirm-summary");
const receiptModal  = document.getElementById("receipt-modal");
const receiptEl     = document.getElementById("receipt");

let lastOrder = null;    // stores the most recent order for the receipt

/* ---------- 3) HELPERS ---------- */
function formatPrice(amount) {
  return "₱" + amount.toLocaleString("en-PH", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function getProduct(id) {
  return products.find(p => p.id === id);
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + getProduct(item.id).price * item.quantity, 0);
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

// Storage helpers. If the browser blocks localStorage (private mode, strict
// settings) we fall back to memory so sign up / log in still work for this visit.
const memoryStore = {};
let storageWarned = false;

function warnStorage() {
  if (storageWarned) return;
  storageWarned = true;
  console.warn("Browser storage is blocked: data will only last until this tab closes.");
  setTimeout(() => showToast("Your browser blocks saving, so your account will only last until you close this tab."), 400);
}

function lsGet(key) {
  try {
    const v = localStorage.getItem(key);
    if (v !== null) return v;
  } catch (e) {}
  return key in memoryStore ? memoryStore[key] : null;
}

function lsSet(key, value) {
  memoryStore[key] = value;                // always keep a copy in memory
  try {
    localStorage.setItem(key, value);
  } catch (e) {
    warnStorage();
  }
}

function lsRemove(key) {
  delete memoryStore[key];
  try { localStorage.removeItem(key); } catch (e) {}
}

// sessionStorage = "log me out when the tab closes"
function ssGet(key) {
  try {
    const v = sessionStorage.getItem(key);
    if (v !== null) return v;
  } catch (e) {}
  return ("s:" + key) in memoryStore ? memoryStore["s:" + key] : null;
}

function ssSet(key, value) {
  memoryStore["s:" + key] = value;
  try { sessionStorage.setItem(key, value); } catch (e) {}
}

function ssRemove(key) {
  delete memoryStore["s:" + key];
  try { sessionStorage.removeItem(key); } catch (e) {}
}

function readJSON(key, fallback) {
  try {
    const raw = lsGet(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function writeJSON(key, value) {
  lsSet(key, JSON.stringify(value));
}

// Keep only valid cart items that still exist in the catalog
function sanitizeCart(list) {
  if (!Array.isArray(list)) return [];
  return list.filter(i => products.some(p => p.id === i.id) && i.quantity > 0);
}

// Save everything that belongs to the logged-in account
function saveUserData() {
  if (!currentUser) return;                // guests have nothing saved
  writeJSON(DATA_PREFIX + currentUser.email, { cart: cart, orders: orders, theme: getTheme() });
}

function saveCart() {
  saveUserData();
}

// Load the account's saved cart, orders and theme
function loadUserData() {
  const data = readJSON(DATA_PREFIX + currentUser.email, {});
  cart = sanitizeCart(data.cart);
  orders = Array.isArray(data.orders) ? data.orders : [];
  if (data.theme === "dark" || data.theme === "light") {
    document.documentElement.setAttribute("data-theme", data.theme);
    updateThemeButton();
  }
}

// Escape text before inserting into HTML (prevents HTML injection)
function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

/* ---------- 4) RENDERING ---------- */
// Featured motorcycle shown in the hero (with the glowing background)
function renderHeroBike() {
  const heroBike = document.getElementById("hero-bike");
  const featured = products.find(p => p.name.includes("MT-09")) || products[0];
  heroBike.src = featured.image;
  heroBike.alt = featured.name;
}

function renderProducts() {
  const list = activeCategory === "All"
    ? products
    : products.filter(p => p.category === activeCategory);

  productGrid.innerHTML = list.map((p, i) => `
    <article class="product-card" style="--i:${i}">
      <div class="product-media">
        <span class="tag">${escapeHTML(p.category)}</span>
        <img src="${p.image}" alt="${escapeHTML(p.name)}">
      </div>
      <div class="product-info">
        <h3>${escapeHTML(p.name)}</h3>
        <p class="desc">${escapeHTML(p.description)}</p>
        <p class="price">${formatPrice(p.price)}</p>
        <button class="btn btn-primary" data-add="${p.id}">Add to Cart</button>
      </div>
    </article>
  `).join("");
}

// Category filter chips (All, Scooter, Underbone, ...)
function renderFilters() {
  const categories = ["All", ...new Set(products.map(p => p.category))];
  filtersEl.innerHTML = categories.map(c => `
    <button class="chip${c === activeCategory ? " active" : ""}" data-cat="${escapeHTML(c)}" type="button">${escapeHTML(c)}</button>
  `).join("");
}

// Numbers shown in the hero
function renderHeroStats() {
  const cheapest = Math.min(...products.map(p => p.price));
  document.getElementById("stat-models").textContent = products.length;
  document.getElementById("stat-cats").textContent = new Set(products.map(p => p.category)).size;
  document.getElementById("stat-from").textContent = formatPrice(cheapest).replace(/\.00$/, "");
}

function renderCart() {
  if (cart.length === 0) {
    cartItemsEl.innerHTML = currentUser
      ? `<p class="empty-cart">Your cart is empty.<br>Add a motorcycle to get started!</p>`
      : `<div class="empty-cart">
           <p>Log in to start shopping.<br>Your cart will be saved to your account.</p>
           <button class="btn btn-primary" data-login type="button" style="margin-top:14px">Log in / Sign up</button>
         </div>`;
  } else {
    cartItemsEl.innerHTML = cart.map(item => {
      const p = getProduct(item.id);
      return `
        <div class="cart-item">
          <img src="${p.image}" alt="${escapeHTML(p.name)}">
          <div>
            <h4>${escapeHTML(p.name)}</h4>
            <div class="unit">${formatPrice(p.price)} each</div>
            <div class="subtotal">${formatPrice(p.price * item.quantity)}</div>
          </div>
          <div class="item-actions">
            <div class="qty-controls">
              <button class="qty-btn" data-dec="${p.id}" aria-label="Decrease quantity">−</button>
              <span class="qty">${item.quantity}</span>
              <button class="qty-btn" data-inc="${p.id}" aria-label="Increase quantity">+</button>
            </div>
            <button class="remove-btn" data-remove="${p.id}">🗑 Remove</button>
          </div>
        </div>
      `;
    }).join("");
  }

  cartCountEl.textContent = getCartCount();
  cartTotalEl.textContent = formatPrice(getCartTotal());
  checkoutBtn.disabled = cart.length === 0;
  clearBtn.classList.toggle("hidden", cart.length === 0);
}

// Single function that updates everything after the cart changes
function updateCart() {
  saveCart();
  renderCart();
}

/* ---------- 5) CART ACTIONS (CRUD) ---------- */
// CREATE: add item, or increment if it already exists
function addToCart(id) {
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ id: id, quantity: 1 });
  }
  updateCart();
}

// UPDATE: change quantity; remove automatically at 0
function changeQuantity(id, change) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.quantity += change;
  if (item.quantity <= 0) {
    removeFromCart(id);
    return;
  }
  updateCart();
}

// DELETE: remove item completely
function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  updateCart();
}

function clearCart() {
  cart = [];
  updateCart();
}

/* ---------- UI open / close ---------- */
function openCart() {
  cartSidebar.classList.add("open");
  overlay.classList.remove("hidden");
}

function closeCart() {
  cartSidebar.classList.remove("open");
  overlay.classList.add("hidden");
}

function openCheckout() {
  if (!currentUser) {                      // must be logged in to check out
    closeCart();
    openAuth("login", "Please log in to check out.");
    return;
  }
  if (cart.length === 0) return;           // safety: empty cart cannot check out
  checkoutTotal.textContent = formatPrice(getCartTotal());
  clearErrors();
  // Pre-fill the form from the account's saved details
  document.getElementById("fullname").value = currentUser.name;
  document.getElementById("email").value    = currentUser.email;
  document.getElementById("address").value  = (currentUser.profile && currentUser.profile.address) || "";
  document.getElementById("payment").value  = (currentUser.profile && currentUser.profile.payment) || "";
  checkoutModal.classList.remove("hidden");
}

function closeCheckout() {
  checkoutModal.classList.add("hidden");
}

/* ---------- 6) CHECKOUT & VALIDATION ---------- */
function clearErrors() {
  checkoutForm.querySelectorAll(".form-group").forEach(g => g.classList.remove("invalid"));
  checkoutForm.querySelectorAll(".error").forEach(e => (e.textContent = ""));
}

function setError(fieldId, message) {
  const input = document.getElementById(fieldId);
  input.closest(".form-group").classList.add("invalid");
  document.getElementById("err-" + fieldId).textContent = message;
}

function validateForm(data) {
  clearErrors();
  let valid = true;

  if (data.fullname.trim() === "") {
    setError("fullname", "Full name is required.");
    valid = false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (data.email.trim() === "") {
    setError("email", "Email is required.");
    valid = false;
  } else if (!emailPattern.test(data.email.trim())) {
    setError("email", "Please enter a valid email address.");
    valid = false;
  }

  if (data.address.trim() === "") {
    setError("address", "Shipping address is required.");
    valid = false;
  }

  if (data.payment === "") {
    setError("payment", "Please select a payment method.");
    valid = false;
  }

  return valid;
}

function handleCheckoutSubmit(event) {
  event.preventDefault();
  if (cart.length === 0) return;

  const data = {
    fullname: document.getElementById("fullname").value,
    email:    document.getElementById("email").value,
    address:  document.getElementById("address").value,
    payment:  document.getElementById("payment").value
  };

  if (!validateForm(data)) return;

  // Build the order summary BEFORE clearing the cart
  const orderLines = cart.map(item => {
    const p = getProduct(item.id);
    return `
      <div class="row">
        <span>${escapeHTML(p.name)} × ${item.quantity}</span>
        <span>${formatPrice(p.price * item.quantity)}</span>
      </div>`;
  }).join("");

  const orderNumber = "MH-" + Date.now().toString().slice(-6);

  confirmMsg.textContent =
    `Thank you, ${data.fullname.trim()}! Order ${orderNumber} will be shipped to your address. ` +
    `Payment method: ${data.payment}. A confirmation was sent to ${data.email.trim()}.`;

  confirmSummary.innerHTML = `
    ${orderLines}
    <div class="row total-row"><span>Total</span><span>${formatPrice(getCartTotal())}</span></div>
  `;

  // Save the order details so the receipt can be shown after the cart is cleared
  lastOrder = {
    number: orderNumber,
    date: new Date().toLocaleString("en-PH", { dateStyle: "medium", timeStyle: "short" }),
    customer: {
      name: data.fullname.trim(),
      email: data.email.trim(),
      address: data.address.trim(),
      payment: data.payment
    },
    items: cart.map(item => {
      const p = getProduct(item.id);
      return { id: p.id, name: p.name, quantity: item.quantity, unitPrice: p.price, subtotal: p.price * item.quantity };
    }),
    total: getCartTotal()
  };

  // Save this order (and the shipping details) to the logged-in account
  if (currentUser) {
    orders.push(lastOrder);
    saveProfile(data.address.trim(), data.payment);
  }

  // Clear cart (this also saves the account data), reset form, switch modals
  clearCart();
  checkoutForm.reset();
  closeCheckout();
  closeCart();
  confirmModal.classList.remove("hidden");
}

/* ---------- RECEIPT ---------- */
function renderReceipt(order) {
  const rows = order.items.map(i => `
    <tr>
      <td>${escapeHTML(i.name)}</td>
      <td class="num">${i.quantity}</td>
      <td class="num">${formatPrice(i.unitPrice)}</td>
      <td class="num">${formatPrice(i.subtotal)}</td>
    </tr>`).join("");

  const totalQty = order.items.reduce((sum, i) => sum + i.quantity, 0);

  receiptEl.innerHTML = `
    <div class="receipt-head">
      <h2 id="receipt-title">🏍️ Yamaha Moto Shop</h2>
      <p>Official Order Receipt</p>
    </div>

    <div class="receipt-meta">
      <div><span class="label">Order No.:</span><span class="value">${escapeHTML(order.number)}</span></div>
      <div><span class="label">Date:</span><span class="value">${escapeHTML(order.date)}</span></div>
      <div><span class="label">Customer:</span><span class="value">${escapeHTML(order.customer.name)}</span></div>
      <div><span class="label">Email:</span><span class="value">${escapeHTML(order.customer.email)}</span></div>
      <div><span class="label">Ship to:</span><span class="value">${escapeHTML(order.customer.address)}</span></div>
      <div><span class="label">Payment:</span><span class="value">${escapeHTML(order.customer.payment)}</span></div>
    </div>

    <table class="receipt-table">
      <thead>
        <tr><th>Item</th><th class="num">Qty</th><th class="num">Price</th><th class="num">Amount</th></tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>

    <div class="receipt-meta">
      <div><span class="label">Total items:</span><span class="value">${totalQty}</span></div>
    </div>
    <div class="receipt-total"><span>TOTAL</span><span>${formatPrice(order.total)}</span></div>

    <p class="receipt-foot">Thank you for your purchase!<br>This is a simulated receipt for a school activity.</p>
  `;
}

function openReceipt() {
  if (!lastOrder) return;
  renderReceipt(lastOrder);
  confirmModal.classList.add("hidden");
  receiptModal.classList.remove("hidden");
}

function closeReceipt() {
  receiptModal.classList.add("hidden");
}

/* ---------- 7) EVENT LISTENERS ---------- */
// Event delegation: one listener for all "Add to Cart" buttons
productGrid.addEventListener("click", e => {
  const btn = e.target.closest("[data-add]");
  if (btn) {
    if (!currentUser) {                    // must be logged in to shop
      openAuth("login", "Please log in to add items to your cart.");
      return;
    }
    addToCart(Number(btn.dataset.add));
    // quick visual feedback
    const original = btn.textContent;
    btn.textContent = "Added ✔";
    setTimeout(() => (btn.textContent = original), 700);
  }
});

// Event delegation for +, -, Remove inside the cart
cartItemsEl.addEventListener("click", e => {
  const inc = e.target.closest("[data-inc]");
  const dec = e.target.closest("[data-dec]");
  const rem = e.target.closest("[data-remove]");

  if (e.target.closest("[data-login]")) { closeCart(); openAuth("login"); return; }
  if (inc) changeQuantity(Number(inc.dataset.inc), 1);
  else if (dec) changeQuantity(Number(dec.dataset.dec), -1);
  else if (rem) removeFromCart(Number(rem.dataset.remove));
});

document.getElementById("cart-toggle").addEventListener("click", openCart);
document.getElementById("hero-cart").addEventListener("click", openCart);

// Category filter (event delegation)
filtersEl.addEventListener("click", e => {
  const chip = e.target.closest("[data-cat]");
  if (!chip) return;
  activeCategory = chip.dataset.cat;
  renderFilters();
  renderProducts();
});
document.getElementById("cart-close").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
clearBtn.addEventListener("click", clearCart);
checkoutBtn.addEventListener("click", openCheckout);
document.getElementById("checkout-close").addEventListener("click", closeCheckout);
checkoutForm.addEventListener("submit", handleCheckoutSubmit);
document.getElementById("confirm-close").addEventListener("click", () => {
  confirmModal.classList.add("hidden");
});

document.getElementById("receipt-btn").addEventListener("click", openReceipt);
document.getElementById("receipt-close").addEventListener("click", closeReceipt);
document.getElementById("receipt-print").addEventListener("click", () => window.print());

// Close dialogs with the Escape key
document.addEventListener("keydown", e => {
  if (e.key === "Escape") {
    closeCheckout();
    closeCart();
    closeReceipt();
    closeAuth();
    closeOrders();
    closeAccountMenu();
    confirmModal.classList.add("hidden");
  }
});

/* ---------- THEME (light / dark mode) ---------- */
const THEME_KEY = "motohub_theme";
const themeBtn = document.getElementById("theme-toggle");

function getTheme() {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

// Update the button icon/label so it shows what clicking will do
function updateThemeButton() {
  const isDark = getTheme() === "dark";
  themeBtn.textContent = isDark ? "☀️" : "🌙";
  themeBtn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
}

function toggleTheme() {
  const next = getTheme() === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch (e) {
    console.warn("Could not save theme:", e);
  }
  saveUserData();                          // remember the theme in the account too
  updateThemeButton();
}

themeBtn.addEventListener("click", toggleTheme);

/* =========================================================
   ACCOUNTS: sign up, log in, log out, per-account data
   (Demo only: accounts live in this browser's localStorage.
    A real shop would use a server and a database.)
   ========================================================= */
const authModal   = document.getElementById("auth-modal");
const authForm    = document.getElementById("auth-form");
const authNotice  = document.getElementById("auth-notice");
const ordersModal = document.getElementById("orders-modal");
const accountBtn  = document.getElementById("account-btn");
const accountMenu = document.getElementById("account-menu");
const toastEl     = document.getElementById("toast");
let authMode = "login";
let toastTimer = null;

/* ----- storage of users ----- */
function getUsers() { return readJSON(USERS_KEY, {}); }
function saveUsers(users) { writeJSON(USERS_KEY, users); }

/* ----- password hashing (the plain password is never stored) ----- */
function makeSalt() {
  const bytes = new Uint8Array(16);
  if (window.crypto && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes).map(b => b.toString(16).padStart(2, "0")).join("");
}

async function hashPassword(password, salt) {
  const text = salt + ":" + password;
  if (window.crypto && crypto.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
  }
  // Fallback for browsers without Web Crypto (cyrb53 hash)
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
}

/* ----- register / log in ----- */
async function registerUser(name, email, password) {
  const users = getUsers();
  const key = email.toLowerCase();
  if (users[key]) return { error: "An account with this email already exists. Try logging in." };

  const salt = makeSalt();
  users[key] = {
    name: name,
    email: key,
    salt: salt,
    hash: await hashPassword(password, salt),
    createdAt: Date.now(),
    profile: { address: "", payment: "" }
  };
  saveUsers(users);
  return { user: users[key] };
}

async function loginUser(email, password) {
  const user = getUsers()[email.toLowerCase()];
  if (!user) return { error: "No account found with that email. Please sign up first.", field: "auth-email" };
  const hash = await hashPassword(password, user.salt);
  if (hash !== user.hash) return { error: "Incorrect password. Please try again.", field: "auth-password" };
  return { user: user };
}

/* ----- session ----- */
function startSession(user, remember) {
  currentUser = { name: user.name, email: user.email, profile: user.profile || { address: "", payment: "" } };
  lsRemove(SESSION_KEY);
  ssRemove(SESSION_KEY);
  if (remember) lsSet(SESSION_KEY, user.email);   // stays logged in after closing the browser
  else ssSet(SESSION_KEY, user.email);            // logged out when the tab closes
  loadUserData();       // this account's cart, orders and theme
  updateAccountUI();
  renderCart();
}

function restoreSession() {
  const email = ssGet(SESSION_KEY) || lsGet(SESSION_KEY);
  const user = email ? getUsers()[email] : null;
  if (user) startSession(user, !!lsGet(SESSION_KEY));
}

function logout() {
  saveUserData();       // make sure everything is stored before leaving
  currentUser = null;
  cart = [];
  orders = [];
  lsRemove(SESSION_KEY);
  ssRemove(SESSION_KEY);
  updateAccountUI();
  renderCart();
  closeCart();
  showToast("You have been logged out.");
}

// Remember the shipping address and payment method for next time
function saveProfile(address, payment) {
  const users = getUsers();
  const u = users[currentUser.email];
  if (u) {
    u.profile = { address: address, payment: payment };
    saveUsers(users);
  }
  currentUser.profile = { address: address, payment: payment };
}

/* ----- header account button + menu ----- */
function updateAccountUI() {
  const icon  = document.getElementById("account-icon");
  const label = document.getElementById("account-label");
  if (currentUser) {
    icon.textContent = currentUser.name.trim().charAt(0).toUpperCase() || "U";
    icon.classList.add("avatar");
    label.textContent = currentUser.name.trim().split(" ")[0];
    document.getElementById("menu-name").textContent = currentUser.name;
    document.getElementById("menu-email").textContent = currentUser.email;
  } else {
    icon.textContent = "👤";
    icon.classList.remove("avatar");
    label.textContent = "Log in";
  }
  closeAccountMenu();
}

function toggleAccountMenu() {
  const open = accountMenu.classList.toggle("hidden") === false;
  accountBtn.setAttribute("aria-expanded", String(open));
}

function closeAccountMenu() {
  accountMenu.classList.add("hidden");
  accountBtn.setAttribute("aria-expanded", "false");
}

/* ----- login / sign up modal ----- */
function clearAuthErrors() {
  authForm.querySelectorAll(".form-group").forEach(g => g.classList.remove("invalid"));
  authForm.querySelectorAll(".error").forEach(e => (e.textContent = ""));
}

function setAuthMode(mode) {
  authMode = mode;
  const signup = mode === "signup";
  clearAuthErrors();
  authForm.querySelectorAll(".signup-only").forEach(el => el.classList.toggle("hidden", !signup));
  authForm.querySelectorAll(".login-only").forEach(el => el.classList.toggle("hidden", signup));
  document.getElementById("auth-title").textContent = signup ? "Create your account" : "Welcome back";
  document.getElementById("auth-sub").textContent = signup
    ? "Sign up to save your cart, orders and details."
    : "Log in to access your saved cart and orders.";
  document.getElementById("auth-submit").textContent = signup ? "Create Account" : "Log in";
  document.getElementById("auth-password").setAttribute("autocomplete", signup ? "new-password" : "current-password");
  document.getElementById("auth-password").placeholder = signup ? "At least 6 characters" : "Your password";
  document.getElementById("tab-login").classList.toggle("active", !signup);
  document.getElementById("tab-signup").classList.toggle("active", signup);
  document.getElementById("auth-switch").innerHTML = signup
    ? 'Already have an account? <button type="button" class="link-btn" data-mode="login">Log in</button>'
    : 'New here? <button type="button" class="link-btn" data-mode="signup">Create an account</button>';
}

function openAuth(mode, notice) {
  setAuthMode(mode || "login");
  if (notice) {
    authNotice.textContent = notice;
    authNotice.classList.remove("hidden");
  } else {
    authNotice.classList.add("hidden");
  }
  closeAccountMenu();
  authModal.classList.remove("hidden");
  setTimeout(() => document.getElementById(authMode === "signup" ? "auth-name" : "auth-email").focus(), 60);
}

function closeAuth() {
  authModal.classList.add("hidden");
}

async function handleAuthSubmit(event) {
  event.preventDefault();
  clearAuthErrors();

  const name     = document.getElementById("auth-name").value.trim();
  const email    = document.getElementById("auth-email").value.trim();
  const password = document.getElementById("auth-password").value;
  const confirm  = document.getElementById("auth-confirm").value;
  const signup   = authMode === "signup";
  let valid = true;

  if (signup && name === "") {
    setError("auth-name", "Full name is required.");
    valid = false;
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (email === "") {
    setError("auth-email", "Email is required.");
    valid = false;
  } else if (!emailPattern.test(email)) {
    setError("auth-email", "Please enter a valid email address.");
    valid = false;
  }

  if (password === "") {
    setError("auth-password", "Password is required.");
    valid = false;
  } else if (signup && password.length < 6) {
    setError("auth-password", "Password must be at least 6 characters.");
    valid = false;
  }

  if (signup && password !== "" && confirm !== password) {
    setError("auth-confirm", "Passwords do not match.");
    valid = false;
  }

  if (!valid) return;

  const submitBtn = document.getElementById("auth-submit");
  submitBtn.disabled = true;
  let result;
  try {
    result = signup
      ? await registerUser(name, email, password)
      : await loginUser(email, password);
  } catch (err) {
    console.error(err);
    result = { error: "Something went wrong. Please try again." };
  }
  submitBtn.disabled = false;

  if (result.error) {
    if (result.field) setError(result.field, result.error);
    else document.getElementById("err-auth-form").textContent = result.error;
    return;
  }

  const remember = signup ? true : document.getElementById("auth-remember").checked;
  startSession(result.user, remember);
  authForm.reset();
  closeAuth();
  showToast(signup
    ? `Welcome, ${result.user.name.split(" ")[0]}! Your account is ready.`
    : `Welcome back, ${result.user.name.split(" ")[0]}!`);
}

/* ----- Order History ----- */
function renderOrders() {
  const list = document.getElementById("orders-list");
  if (orders.length === 0) {
    list.innerHTML = `<p class="orders-empty">You have no orders yet.<br>Your orders and receipts will appear here after checkout.</p>`;
    return;
  }

  const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);
  const summary = `
    <div class="orders-summary">
      <div><strong>${orders.length}</strong><span>Order${orders.length === 1 ? "" : "s"}</span></div>
      <div><strong>${formatPrice(totalSpent)}</strong><span>Total spent</span></div>
    </div>`;

  // newest first; keep the original index so buttons know which order to use
  const cards = orders
    .map((o, index) => ({ o, index }))
    .reverse()
    .map(({ o, index }) => {
      const qty = o.items.reduce((sum, i) => sum + i.quantity, 0);
      const itemRows = o.items.map(i => `
        <div class="oi-row">
          <span>${escapeHTML(i.name)} × ${i.quantity}</span>
          <span>${formatPrice(i.subtotal)}</span>
        </div>`).join("");
      return `
        <details class="order-card">
          <summary>
            <div class="meta">
              <strong>${escapeHTML(o.number)} <span class="status">Confirmed</span></strong>
              <small>${escapeHTML(o.date)} · ${qty} item${qty === 1 ? "" : "s"}</small>
            </div>
            <span class="order-total">${formatPrice(o.total)}</span>
          </summary>
          <div class="order-body">
            ${itemRows}
            <div class="oi-info">
              <div><span>Ship to</span><span>${escapeHTML(o.customer.address)}</span></div>
              <div><span>Payment</span><span>${escapeHTML(o.customer.payment)}</span></div>
            </div>
            <div class="order-actions">
              <button class="btn btn-outline" data-receipt="${index}" type="button">🧾 Receipt</button>
              <button class="btn btn-primary" data-reorder="${index}" type="button">↻ Buy again</button>
            </div>
          </div>
        </details>`;
    }).join("");

  list.innerHTML = summary + cards + `<button class="btn btn-link" id="clear-history" type="button">Clear order history</button>`;
}

function openOrders() {
  if (!currentUser) return;
  closeAccountMenu();
  renderOrders();
  ordersModal.classList.remove("hidden");
}

function closeOrders() {
  ordersModal.classList.add("hidden");
}

// Add every item of a past order back into the cart
function reorder(index) {
  const order = orders[index];
  if (!order) return;
  let added = 0;
  order.items.forEach(i => {
    const product = (i.id && getProduct(i.id)) || products.find(p => p.name === i.name);
    if (!product) return;
    const existing = cart.find(c => c.id === product.id);
    if (existing) existing.quantity += i.quantity;
    else cart.push({ id: product.id, quantity: i.quantity });
    added += i.quantity;
  });
  updateCart();
  closeOrders();
  openCart();
  showToast(added ? `Added ${added} item${added === 1 ? "" : "s"} from ${order.number} to your cart.` : "Those items are no longer available.");
}

/* ----- small toast message ----- */
function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3200);
}

/* ----- account event listeners ----- */
accountBtn.addEventListener("click", () => {
  if (currentUser) toggleAccountMenu();
  else openAuth("login");
});
document.getElementById("menu-orders").addEventListener("click", openOrders);
document.getElementById("menu-logout").addEventListener("click", logout);
document.getElementById("orders-close").addEventListener("click", closeOrders);
document.getElementById("auth-close").addEventListener("click", closeAuth);
authForm.addEventListener("submit", handleAuthSubmit);

// Show / hide password
authModal.addEventListener("click", e => {
  const t = e.target.closest("[data-toggle-pw]");
  if (!t) return;
  const input = document.getElementById(t.dataset.togglePw);
  const show = input.type === "password";
  input.type = show ? "text" : "password";
  t.textContent = show ? "Hide" : "Show";
  t.setAttribute("aria-label", show ? "Hide password" : "Show password");
});

// Tabs and the "switch" link at the bottom (event delegation)
authModal.addEventListener("click", e => {
  const modeBtn = e.target.closest("[data-mode]");
  if (modeBtn) setAuthMode(modeBtn.dataset.mode);
});

// Receipt / Buy again / Clear history buttons inside the order list
document.getElementById("orders-list").addEventListener("click", e => {
  const receiptBtn = e.target.closest("[data-receipt]");
  const reorderBtn = e.target.closest("[data-reorder]");

  if (receiptBtn) {
    lastOrder = orders[Number(receiptBtn.dataset.receipt)];
    if (!lastOrder) return;
    closeOrders();
    renderReceipt(lastOrder);
    receiptModal.classList.remove("hidden");
  } else if (reorderBtn) {
    reorder(Number(reorderBtn.dataset.reorder));
  } else if (e.target.closest("#clear-history")) {
    if (confirm("Delete all of your saved orders? This cannot be undone.")) {
      orders = [];
      saveUserData();
      renderOrders();
      showToast("Order history cleared.");
    }
  }
});

// "Order History" button on the order-confirmed window
document.getElementById("history-btn").addEventListener("click", () => {
  confirmModal.classList.add("hidden");
  openOrders();
});

// Click outside the account menu closes it
document.addEventListener("click", e => {
  if (!e.target.closest(".account-wrap")) closeAccountMenu();
});

/* ---------- 8) INIT ---------- */
renderFilters();
renderProducts();
renderHeroBike();
renderHeroStats();
renderCart();
updateThemeButton();
restoreSession();                 // log the user back in if they chose "Keep me logged in"
if (!currentUser) openAuth("login");   // otherwise ask them to log in first
