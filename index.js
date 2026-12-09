
function makePhoto(colorTop, colorBottom) {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">' +
    '<stop offset="0" stop-color="' + colorTop + '"/>' +
    '<stop offset="1" stop-color="' + colorBottom + '"/></linearGradient></defs>' +
    '<rect width="400" height="500" fill="url(#g)"/></svg>';
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}


const products = [
  { id: 1, name: "უსადენო ყურსასმენი", price: 129, image: makePhoto("#f7e3e8", "#e9a9be"), description: "ხმაურის შემცირებით და 24-საათიანი ბატარეით.", category: "Electronics" },
  { id: 2, name: "სმარტ საათი", price: 249, image: makePhoto("#f3dcef", "#d99ac3"), description: "აკონტროლებს აქტივობას, ძილს და შეტყობინებებს.", category: "Electronics" },
  { id: 3, name: "პორტატული დინამიკი", price: 89, image: makePhoto("#fbe9e3", "#eeb3a6"), description: "კომპაქტური, წყალგაუმტარი, მდიდარი ბასით.", category: "Electronics" },
  { id: 4, name: "აბრეშუმის კაბა", price: 179, image: makePhoto("#fde8ee", "#e48aa8"), description: "მსუბუქი, თავისუფალი ფორმის საზაფხულო კაბა.", category: "Clothes" },
  { id: 5, name: "ბამბის სვიტერი", price: 95, image: makePhoto("#efe0f6", "#c9a3dc"), description: "რბილი ქსოვილი ყოველდღიური ტარებისთვის.", category: "Clothes" },
  { id: 6, name: "ტრენჩი", price: 220, image: makePhoto("#f6e6e0", "#d9a99a"), description: "კლასიკური ჭრილი, წყალმომგერი ქსოვილი.", category: "Clothes" },
  { id: 7, name: "ბალეტკები", price: 110, image: makePhoto("#fde1ea", "#f19bb7"), description: "კომფორტული ბალეტკები რბილი ძირით.", category: "Shoes" },
  { id: 8, name: "თეთრი სნიკერსი", price: 140, image: makePhoto("#f5eef0", "#d8bcc6"), description: "მსუბუქი სპორტული ფეხსაცმელი ყოველდღიურად.", category: "Shoes" }
];

let cart = [];          
let wishlist = [];      
let currentCategory = "All";
let searchTerm = "";
let sortOrder = "none";  

const productsGrid = document.querySelector("#products-grid");
const searchInput = document.querySelector("#search-input");
const filterButtons = document.querySelectorAll(".filter-btn");
const sortAscBtn = document.querySelector("#sort-asc");
const sortDescBtn = document.querySelector("#sort-desc");
const darkModeBtn = document.querySelector("#dark-mode-btn");
const cartCount = document.querySelector("#cart-count");
const fixedCartBtn = document.querySelector("#fixed-cart-btn");
const cartItemsBox = document.querySelector("#cart-items");
const totalPriceEl = document.querySelector("#total-price");
const discountCheckbox = document.querySelector("#discount-checkbox");
const clearCartBtn = document.querySelector("#clear-cart-btn");
const checkoutBtn = document.querySelector("#checkout-btn");
const checkoutMessage = document.querySelector("#checkout-message");
const wishlistContainer = document.querySelector("#wishlist-container");

// ---------- Products ----------
function getVisibleProducts() {
  let list = products.filter(function (product) {
    const matchesCategory = currentCategory === "All" || product.category === currentCategory;
    const text = (product.name + " " + product.description).toLowerCase();
    const matchesSearch = text.includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  list = list.slice();
  if (sortOrder === "asc") {
    list.sort(function (a, b) { return a.price - b.price; });
  } else if (sortOrder === "desc") {
    list.sort(function (a, b) { return b.price - a.price; });
  }
  return list;
}

function renderProducts() {
  const list = getVisibleProducts();

  if (list.length === 0) {
    productsGrid.innerHTML = '<p class="empty-msg">პროდუქტი ვერ მოიძებნა.</p>';
    return;
  }

  productsGrid.innerHTML = list.map(function (product) {
    const isLiked = wishlist.includes(product.id);
    return (
      '<article class="product-card">' +
        '<span class="category-badge">' + product.category + '</span>' +
        '<button class="wishlist-toggle' + (isLiked ? ' active' : '') + '" data-wish="' + product.id + '" aria-label="Wishlist">' +
          (isLiked ? '♥' : '♡') +
        '</button>' +
        '<img class="product-image" src="' + product.image + '" alt="' + product.name + '">' +
        '<div class="product-info">' +
          '<h3 class="product-title">' + product.name + '</h3>' +
          '<p class="product-desc">' + product.description + '</p>' +
          '<div class="product-bottom">' +
            '<span class="product-price">' + product.price + ' ₾</span>' +
            '<button data-add="' + product.id + '">კალათაში დამატება</button>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }).join("");
}

// ---------- Cart ----------
function addToCart(id) {
  const existing = cart.find(function (item) { return item.id === id; });

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({ id: id, quantity: 1 });
  }
  checkoutMessage.textContent = "";
  renderCart();
}

function removeFromCart(id) {
  const index = cart.findIndex(function (item) { return item.id === id; });
  if (index !== -1) {
    cart.splice(index, 1);
  }
  renderCart();
}

function changeQuantity(id, change) {
  const item = cart.find(function (cartItem) { return cartItem.id === id; });
  if (!item) return;

  item.quantity += change;
  if (item.quantity <= 0) {
    removeFromCart(id);
  } else {
    renderCart();
  }
}

function getCartCount() {
  let count = 0;
  for (let i = 0; i < cart.length; i++) {
    count += cart[i].quantity;
  }
  return count;
}

function calculateTotal() {
  const subtotal = cart.reduce(function (sum, item) {
    const product = products.find(function (p) { return p.id === item.id; });
    return sum + product.price * item.quantity;
  }, 0);

  if (discountCheckbox.checked) {
    return subtotal * 0.9;
  }
  return subtotal;
}

function renderCart() {
  if (cart.length === 0) {
    cartItemsBox.innerHTML = '<p class="empty-msg">კალათა ცარიელია.</p>';
  } else {
    cartItemsBox.innerHTML = cart.map(function (item) {
      const product = products.find(function (p) { return p.id === item.id; });
      return (
        '<div class="cart-item">' +
          '<div class="cart-item-info">' +
            '<strong>' + product.name + '</strong>' +
            '<small>' + product.price + ' ₾</small>' +
          '</div>' +
          '<div class="cart-item-controls">' +
            '<button class="qty-btn" data-minus="' + product.id + '" aria-label="Decrease">−</button>' +
            '<span>' + item.quantity + '</span>' +
            '<button class="qty-btn" data-plus="' + product.id + '" aria-label="Increase">+</button>' +
          '</div>' +
          '<span class="cart-item-total">' + product.price * item.quantity + ' ₾</span>' +
          '<button data-remove="' + product.id + '">წაშლა</button>' +
        '</div>'
      );
    }).join("");
  }

  cartCount.textContent = getCartCount();
  totalPriceEl.textContent = calculateTotal().toFixed(2);
}

// ---------- Wishlist ----------
function toggleWishlist(id) {
  const index = wishlist.indexOf(id);
  if (index === -1) {
    wishlist.push(id);
  } else {
    wishlist.splice(index, 1);
  }
  renderWishlist();
  renderProducts();
}

function renderWishlist() {
  if (wishlist.length === 0) {
    wishlistContainer.innerHTML = '<p class="empty-msg">სურვილების სია ცარიელია.</p>';
    return;
  }

  wishlistContainer.innerHTML = wishlist.map(function (id) {
    const product = products.find(function (p) { return p.id === id; });
    return (
      '<div class="wishlist-item">' +
        '<span>' + product.name + '</span>' +
        '<button data-wish-remove="' + product.id + '">წაშლა</button>' +
      '</div>'
    );
  }).join("");
}

// ---------- Events ----------
productsGrid.addEventListener("click", function (event) {
  const addBtn = event.target.closest("[data-add]");
  const wishBtn = event.target.closest("[data-wish]");

  if (addBtn) {
    addToCart(Number(addBtn.dataset.add));
  } else if (wishBtn) {
    toggleWishlist(Number(wishBtn.dataset.wish));
  }
});

cartItemsBox.addEventListener("click", function (event) {
  const plus = event.target.closest("[data-plus]");
  const minus = event.target.closest("[data-minus]");
  const remove = event.target.closest("[data-remove]");

  if (plus) {
    changeQuantity(Number(plus.dataset.plus), 1);
  } else if (minus) {
    changeQuantity(Number(minus.dataset.minus), -1);
  } else if (remove) {
    removeFromCart(Number(remove.dataset.remove));
  }
});

wishlistContainer.addEventListener("click", function (event) {
  const btn = event.target.closest("[data-wish-remove]");
  if (btn) {
    toggleWishlist(Number(btn.dataset.wishRemove));
  }
});

searchInput.addEventListener("input", function () {
  searchTerm = searchInput.value;
  renderProducts();
});

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    filterButtons.forEach(function (btn) { btn.classList.remove("active"); });
    button.classList.add("active");
    currentCategory = button.dataset.category;
    renderProducts();
  });
});

sortAscBtn.addEventListener("click", function () {
  sortOrder = "asc";
  renderProducts();
});

sortDescBtn.addEventListener("click", function () {
  sortOrder = "desc";
  renderProducts();
});

discountCheckbox.addEventListener("change", renderCart);

clearCartBtn.addEventListener("click", function () {
  cart = [];
  checkoutMessage.textContent = "";
  renderCart();
});

checkoutBtn.addEventListener("click", function () {
  if (cart.length === 0) {
    checkoutMessage.textContent = "კალათა ცარიელია.";
  } else {
    cart = [];
    renderCart();
    checkoutMessage.textContent = "Order successfully placed!";
  }
});

fixedCartBtn.addEventListener("click", function () {
  document.querySelector("#cart-section").scrollIntoView({ behavior: "smooth" });
});

darkModeBtn.addEventListener("click", function () {
  document.body.classList.toggle("dark-mode");
  if (document.body.classList.contains("dark-mode")) {
    darkModeBtn.textContent = "Light Mode";
  } else {
    darkModeBtn.textContent = "Dark Mode";
  }
});

// ---------- Start ----------
renderProducts();
renderWishlist();
renderCart();