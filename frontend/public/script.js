const categories = ["Khadi", "Natural", "Vegan", "Organic"];

categories.forEach(category => {
  const element = document.getElementById(category);
  element.addEventListener("click", () => {
    fetchProductsByCategory(category);
  });
});

function fetchProductsByCategory(category) {
  fetch(`/api/products/category/${category}`) // Adjust this URL if needed
    .then(res => res.json())
    .then(products => {
      displayProducts(products);
    })
    .catch(err => {
      console.error("Error fetching products:", err);
    });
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
    card.style.cursor = 'pointer';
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

    card.addEventListener("click", ()=>{
      window.location.href = `/product/${product.slug}`;
    })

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

// Fetch and display products
function fetchProducts() {
  fetch("https://aathmakart.onrender.com/api/products")
    .then((res) => res.json())
    .then((products) => {
      const container = document.querySelector(".productGrid");
      const parent = container.closest(".productContainer"); // ✅ .productContainer
      container.innerHTML = ""; // Clear old products

      // ✅ Filter only featured products
      const featuredProducts = products.filter((p) => p.featured);

      if (featuredProducts.length === 0) {
        container.innerHTML = "<p>No featured products available.</p>";
        return;
      }

      featuredProducts.forEach((product) => {
        const productEl = document.createElement("div");
        productEl.className = "productCard";

        const hasMultipleImages = product.images.length > 1;

        productEl.innerHTML = `
          <h4 style="color:hsl(30, 96.90%, 50.20%); text-align: left">Featured</h4>
          <div class="image-wrapper" style="position: relative;">
            <img 
              src="${product.images[0]}" 
              data-images='${JSON.stringify(product.images)}' 
              class="product-img" 
              alt="${product.name}" 
              style="width: 100%; height: 200px; object-fit: cover; border-radius: 10px;"
            />
          </div>
          <h3>${product.name}</h3>
          <p><strong>₹${product.price}</strong></p>
          <button class="add-to-cart">Add To Cart</button>
        `;

        const img = productEl.querySelector(".product-img");
        const imageWrapper = productEl.querySelector(".image-wrapper");
        let index = 0;
        let interval;

        // Hover carousel
        if (hasMultipleImages) {
          imageWrapper.addEventListener("mouseenter", () => {
            const images = JSON.parse(img.dataset.images);
            interval = setInterval(() => {
              index = (index + 1) % images.length;
              img.src = images[index];
            }, 1000);
          });

          imageWrapper.addEventListener("mouseleave", () => {
            clearInterval(interval);
            img.src = product.images[0];
            index = 0;
          });
        }

        // Navigate to product detail
        imageWrapper.addEventListener("click", () => {
          window.location.href = `/product/${product.slug}`;
        });

        // Add to cart
        productEl.querySelector(".add-to-cart").addEventListener("click", () => {
          addToCart({
            name: product.name,
            price: product.price,
            image: product.images[0],
          });
        });

        container.appendChild(productEl);
      });
    })
    .catch((error) => {
      console.error("Error fetching products:", error);
    });
}


// Scroll to product section on 'Shop Now'
function shopNow() {
  const productSection = document.querySelector(".productContainer");
  productSection.scrollIntoView({ behavior: "smooth" });
}

// Run on page load
window.addEventListener("DOMContentLoaded", () => {
  updateCartIcon();
  fetchProducts();
});

const searchInput = document.getElementById("search-bar");
const resultsContainer = document.getElementById("search-results");

searchInput.addEventListener("input", async (e) => {
  const query = e.target.value.trim();

  if (query.length < 2) {
    resultsContainer.innerHTML = "";
    resultsContainer.style.display = "none";
    return;
  }

  try {
    const res = await fetch(`/search?q=${encodeURIComponent(query)}`);
    const data = await res.json();

    if (Array.isArray(data) && data.length > 0) {
      resultsContainer.innerHTML = data
        .map(
          (product) => `
        <li class="search-result">
          <a href="/product/${product.slug}">
            <img src="${product.images[0]}" style="width: 60px; vertical-align: middle; margin-right: 10px;">
            ${product.name}
          </a>
        </li>
      `
        )
        .join("");
      resultsContainer.style.display = "block";
    } else {
      resultsContainer.innerHTML =
        '<li class="search-result no-result">No results found</li>';
      resultsContainer.style.display = "block";
    }
  } catch (err) {
    console.error("Search error:", err);
    resultsContainer.innerHTML =
      '<li class="search-result no-result">Error loading results</li>';
    resultsContainer.style.display = "block";
  }
  // 👇 NEW CODE TO ADD
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault(); // prevent form submission if inside a form
      const query = searchInput.value.trim();
      if (query.length > 0) {
        window.location.href = `/search-results?query=${encodeURIComponent(query)}`;
      }
    }
  });
    
});

// Dismiss search results on outside click
document.addEventListener("click", (e) => {
  const searchContainer = document.querySelector(".search-container");
  const isClickInside = searchContainer.contains(e.target);

  if (!isClickInside) {
    // Clear the input
    searchInput.value = "";
    // Hide the results
    resultsContainer.innerHTML = "";
    resultsContainer.style.display = "none";
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    searchInput.value = "";
    resultsContainer.innerHTML = "";
    resultsContainer.style.display = "none";
  }
});

const slider = document.getElementById("slider");
const dots = document.querySelectorAll(".dot");
const totalSlides = 3;
let currentIndex = 0;
let interval;

function goToSlide(index) {
  currentIndex = index;
  slider.style.transform = `translateX(-${index * 100}%)`;
  updateDots();
}

function nextSlide() {
  currentIndex = (currentIndex + 1) % totalSlides;
  goToSlide(currentIndex);
}

function prevSlide() {
  currentIndex = (currentIndex - 1 + totalSlides) % totalSlides;
  goToSlide(currentIndex);
}

function updateDots() {
  dots.forEach((dot) => dot.classList.remove("active"));
  dots[currentIndex].classList.add("active");
}

function startAutoSlide() {
  interval = setInterval(nextSlide, 10000);
}

function resetAutoSlide() {
  clearInterval(interval);
  startAutoSlide();
}

// Dot click events
dots.forEach((dot) => {
  dot.addEventListener("click", () => {
    const index = parseInt(dot.getAttribute("data-index"));
    goToSlide(index);
    resetAutoSlide();
  });
});

// --- Drag and Touch Support ---
let startX = 0;
let isDragging = false;

slider.addEventListener("mousedown", (e) => {
  isDragging = true;
  startX = e.clientX;
});

window.addEventListener("mouseup", (e) => {
  if (!isDragging) return;
  const deltaX = e.clientX - startX;
  if (deltaX > 50) prevSlide();
  else if (deltaX < -50) nextSlide();
  resetAutoSlide();
  isDragging = false;
});

slider.addEventListener("touchstart", (e) => {
  startX = e.touches[0].clientX;
});

slider.addEventListener("touchend", (e) => {
  const deltaX = e.changedTouches[0].clientX - startX;
  if (deltaX > 50) prevSlide();
  else if (deltaX < -50) nextSlide();
  resetAutoSlide();
});

// Init
goToSlide(0);
startAutoSlide();

function showProductContainer() {
  document.querySelector(".productContainer").scrollIntoView({ behavior: "smooth" });
}
document.addEventListener("DOMContentLoaded", () => {
  updateCartIcon();
  fetchProducts();

  const loginIcon = document.getElementById('login');

  // Always try to fetch user info
  fetch('https://aathmakart.onrender.com/auth/me', {
    credentials: 'include'
  })
    .then(res => res.ok ? res.json() : null)
    .then(user => {
      if (user && user.name) {
        loginIcon.src = user.image;
        loginIcon.title = "Profile";

        const dropdown = document.createElement('div');
        dropdown.className = 'profile-dropdown';
        dropdown.innerHTML = `
          <p>${user.name}</p>
          <a href="/orders.html" class="links">My Orders</a>
          <a href="#" id="logoutBtn" class="links">Logout</a>
        `;
        loginIcon.parentElement.appendChild(dropdown);

        loginIcon.addEventListener('click', () => {
          dropdown.classList.toggle('show');
        });

        // 🔥 Fix: Logout via fetch (to send session cookie)
        document.getElementById('logoutBtn').addEventListener('click', (e) => {
          e.preventDefault();
          fetch('https://aathmakart.onrender.com/auth/logout', {
            method: 'GET',
            credentials: 'include'
          }).then(() => {
            localStorage.removeItem("cart"); // Optional: clear cart on logout
            window.location.href = '/'; // Redirect to home
          });
        });

      } else {
        loginIcon.addEventListener('click', () => {
          window.location.href = '/login.html';
        });
      }
    })
    .catch(err => {
      console.error('Failed to fetch user info:', err);
      loginIcon.addEventListener('click', () => {
        window.location.href = '/login.html';
      });
    });

  // Remove ?loggedIn=true from URL after processing
  if (window.location.search.includes('loggedIn=true')) {
    history.replaceState(null, '', window.location.pathname);
  }
});

document.addEventListener("DOMContentLoaded", () => {
  const popup = document.getElementById("pincode-popup");
  const checkBtn = document.getElementById("check-pincode");
  const closeBtn = document.getElementById("close-popup");
  const input = document.getElementById("pincode-input");
  const message = document.getElementById("pincode-message");

  const allowedPincodes = ["560077", "560043", "560045", "560064", "560036"];

  // ✅ Only show popup if not checked already
  const hasCheckedPincode = sessionStorage.getItem("pincodeChecked") === "true";
  if (!hasCheckedPincode) {
    popup.style.display = "flex";
  } else {
    popup.style.display = "none"; // hide just in case
  }

  // ✅ Check Button Handler
  checkBtn.addEventListener("click", () => {
    const entered = input.value.trim();

    if (allowedPincodes.includes(entered)) {
      message.textContent = "We deliver to your location";
      message.style.color = "green";
      checkBtn.textContent = "Loading...";
      checkBtn.disabled = true;

      // Save to sessionStorage so popup doesn't show again
      sessionStorage.setItem("pincodeChecked", "true");

      setTimeout(() => {
        popup.style.display = "none";
      }, 2000);
    } else {
      message.textContent = "Sorry, we cannot deliver to this location.";
      message.style.color = "red";
    }
  });

  // ✅ Close/Explore Products Button
  closeBtn.addEventListener("click", () => {
    // Still save flag to avoid popup showing again
    sessionStorage.setItem("pincodeChecked", "true");
    popup.style.display = "none";
  });
});


