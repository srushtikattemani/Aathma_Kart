let productData = null;
let quantity = 1;

document.addEventListener("DOMContentLoaded", async () => {
  const slug = window.location.pathname.split("/").pop();

  try {
    const res = await fetch(`https://aathmakart.onrender.com/api/products`);
    const allProducts = await res.json();
    productData = allProducts.find(p => p.slug === slug);

    if (!productData) {
      document.body.innerHTML = "<h2>Product not found</h2>";
      return;
    }

    document.title = productData.name;
    document.getElementById("product-image").src = productData.images[0];
    document.getElementById("product-name").textContent = productData.name;
    document.getElementById("product-price").textContent = `₹${productData.price}`;
    document.getElementById("product-description").textContent = productData.description;
    document.getElementById("product-information").textContent = productData.information || "";

    // Thumbnails
    const thumbnails = document.getElementById("thumbnails");
    productData.images.forEach(img => {
      const thumb = document.createElement("img");
      thumb.src = img;
      thumb.onclick = () => {
        document.getElementById("product-image").src = img;
      };
      thumbnails.appendChild(thumb);
    });

    // Add to Cart
    document.getElementById("add-to-cart").addEventListener("click", () => {
      const item = {
        name: productData.name,
        price: productData.price,
        image: productData.images[0],
        quantity
      };
      addToCart(item);
    });    

    // Buy Now
    document.getElementById("buy-now").addEventListener("click", () => {
      const cart = [{
        name: productData.name,
        price: productData.price,
        image: productData.images[0],
        quantity
      }];
      localStorage.setItem("cart", JSON.stringify(cart));
      window.location.href = "/checkout";
    });

  } catch (err) {
    console.error("Failed to load product:", err);
    document.body.innerHTML = "<h2>Something went wrong</h2>";
  }
});

function updateQuantity(change) {
  quantity += change;
  if (quantity < 1) quantity = 1;
  document.getElementById("quantity").textContent = quantity;
}

function displayProducts(products) {
  const grid = document.getElementById("productGrid");
  grid.innerHTML = ""; // Clear existing
  grid.classList.add('active')

  if (!products.length) {
    grid.innerHTML = "<p>No products found.</p>";
    return;
  }

  products.forEach(product => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <img src="${product.images[0]}" alt="${product.name}">
      <h3>${product.name}</h3>
      <p>₹${product.price}</p>
      <button class="add-to-cart">Add to Cart</button>
    `;
    const button = card.querySelector("button");
    button.addEventListener("click", () => {
      addToCart(product); // Define this function in your code
    });

    grid.appendChild(card);
  });
}

const cart = document.querySelector("#cart");
const cartOverlay = document.getElementById("cartOverlay");
const closeCart = document.getElementById("closeCart");
const cartItemsContainer = document.getElementById("cartItems");
const checkoutBtn = document.getElementById("checkout");
let cartItems = JSON.parse(localStorage.getItem("cart")) || [];

// Update cart icon count
function updateCartIcon() {
  const total = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  document.querySelector(".cart-count").textContent = total || "0";
}

// Show animated notification
function showNotification(message) {
  const banner = document.createElement("div");
  banner.id = "cartNotification";
  banner.innerHTML = `
    ${message}
    <div style="background: white; margin-top: 4px; animation: progress 3s linear;"></div>
  `;
  banner.style.position = "fixed";
  banner.style.top = "10px";
  banner.style.right = "0";
  banner.style.transform = "translateX(-50%)";
  banner.style.background = "#28a745";
  banner.style.color = "white";
  banner.style.padding = "12px 24px";
  banner.style.zIndex = "1001";
  banner.style.fontWeight = "bold";
  banner.style.borderRadius = "10px";
  banner.style.animation = "slideOut 3s forwards";

  document.body.appendChild(banner);
  setTimeout(() => banner.remove(), 3000);
}

// Show cart overlay
cart.addEventListener("click", () => {
  renderCart();
  cartOverlay.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  history.pushState(null, "", window.location.href);
});

// Close cart overlay
closeCart.addEventListener("click", () => {
  cartOverlay.classList.add("hidden");
  document.body.style.overflow = "";
});

// Back button closes cart
window.addEventListener("popstate", () => {
  if (!cartOverlay.classList.contains("hidden")) {
    cartOverlay.classList.add("hidden");
    document.body.style.overflow = "";
    history.pushState(null, "", window.location.href);
  }
});

let total = 0;
// Render cart contents
function renderCart() {
  cartItemsContainer.innerHTML = "";
  if (cartItems.length === 0) {
    cartItemsContainer.innerHTML = "<p>Your cart is empty.</p>";
    document.querySelector(".cart-footer").innerHTML = ""; // clear footer if cart is empty
    updateCartIcon();
    return;
  }

  total = 0;

  cartItems.forEach((item) => {
    const el = document.createElement("div");
    el.className = "cart-item";
    el.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px;">
        <img src="${item.image}" alt="${item.name}" width="50" />
        <div style="flex: 1; margin-left: 10px;">
          <strong>${item.name}</strong><br>
          <span>₹${item.price}</span><br>
          <span>Qty: ${item.quantity}</span>
        </div>
        <div>
          <button class='qty-btn' onclick="increaseQty('${item.name}')">+</button>
          <button class='qty-btn' onclick="decreaseQty('${item.name}')">-</button>
        </div>
      </div>
    `;
    cartItemsContainer.appendChild(el);
    total += item.price * item.quantity;
  });

  // 🆕 Update cart-footer with total and checkout button
  document.querySelector(".cart-footer").innerHTML = `
    <div style="text-align: right; font-weight: bold; margin-bottom: 10px;">
      Total: ₹${total}
    </div>
    <button id="checkout">Checkout</button>
  `;

  document.getElementById("checkout").addEventListener("click", () => {
    window.location.href = "/checkout";
  });

  localStorage.setItem("cart", JSON.stringify(cartItems));
  updateCartIcon();
}

// Add or update item in cart
function addToCart(product) {
  const exists = cartItems.find((item) => item.name === product.name);
  if (exists) {
    exists.quantity++;
    showNotification("Quantity updated in cart!");
  } else {
    cartItems.push({ ...product, quantity: 1 });
    showNotification("Product added to cart!");
  }

  localStorage.setItem("cart", JSON.stringify(cartItems));
  updateCartIcon();
}

// Quantity controls
function increaseQty(name) {
  const item = cartItems.find((p) => p.name === name);
  if (item) item.quantity++;
  renderCart();
}

function decreaseQty(name) {
  const item = cartItems.find((p) => p.name === name);
  if (item && item.quantity > 1) {
    item.quantity--;
  } else {
    cartItems = cartItems.filter((p) => p.name !== name);
  }
  renderCart();
}
