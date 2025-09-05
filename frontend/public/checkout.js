// Razorpay & COD Styling Logic
const razorpay = document.getElementById("razorpay");
const razorpayCont = document.querySelector(".razorpay-method");

const cashOnDelivery = document.getElementById("cash-on-delivery");
const cashOnDeliveryCont = document.querySelector(".cash-on-delivery");
const allowedPincodes = ["560077", "560043", "560045", "560064", "560036"];


function resetPaymentUI() {
  razorpay.checked = false;
  cashOnDelivery.checked = false;
  razorpayCont.style.backgroundColor = "white";
  cashOnDeliveryCont.style.backgroundColor = "white";
}

razorpay.addEventListener("change", () => {
  if (razorpay.checked) {
    razorpayCont.style.backgroundColor = "#ccc";
    razorpayCont.style.borderRadius = "10px 10px 0 0";

    cashOnDelivery.checked = false;
    cashOnDeliveryCont.style.backgroundColor = "white";
  } else {
    razorpayCont.style.backgroundColor = "white";
  }
});

cashOnDelivery.addEventListener("change", () => {
  if (cashOnDelivery.checked) {
    cashOnDeliveryCont.style.backgroundColor = "#ccc";
    cashOnDeliveryCont.style.borderRadius = "0 0 10px 10px";

    razorpay.checked = false;
    razorpayCont.style.backgroundColor = "white";
  } else {
    cashOnDeliveryCont.style.backgroundColor = "white";
  }
});

// Back Button
document.querySelector(".back").addEventListener("click", () => {
  window.location.href = "/";
});

// Form Reset Helper
function resetCheckoutForm() {
  const form = document.querySelector("form");
  form.reset();
  resetPaymentUI();
}

// Cart Render
let totalPrice = 0;

function renderCartToCheckout() {
  let cartItems = JSON.parse(localStorage.getItem("cart")) || [];
  const container = document.querySelector(".checkout-item-container");
  const totalPriceEl = document.getElementById("totalPrice"); // Optional: if you want to show total price
  if (!container) return;

  container.innerHTML = "";
  let totalPrice = 0;

  if (cartItems.length === 0) {
    container.innerHTML = "<p>Your cart is empty.</p>";
    if (totalPriceEl) totalPriceEl.textContent = "₹0";

    cartTotalRender(0)
    return;
  }

  cartItems.forEach((item, index) => {
    totalPrice += item.price * item.quantity;

    const itemEl = document.createElement("div");
    itemEl.className = "checkout-items";
    itemEl.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px;">
        <img src="${item.image}" alt="${item.name}" width="60" style="margin-right: 10px; border-radius: 8px;" />
        <div style="flex: 1; display:inline-block; gap: 20px">
          <div style="display:flex; gap: 30px">
           <p class="name">${item.name}</p>
           <p class="price" style="color: #393838; font-size: 16px">₹${item.price}</p>
          </div>
          <div style="display: flex; align-items: center; gap: 10px; margin-top: 10px">
            <button class="decrease">−</button>
            <span class="quantity">${item.quantity}</span>
            <button class="increase">+</button>
          </div>
        </div>
      </div>
    `;

    // Handle increase
    itemEl.querySelector(".increase").addEventListener("click", () => {
      cartItems[index].quantity += 1;
      localStorage.setItem("cart", JSON.stringify(cartItems));
      renderCartToCheckout();
    });

    // Handle decrease
    itemEl.querySelector(".decrease").addEventListener("click", () => {
      if (cartItems[index].quantity > 1) {
        cartItems[index].quantity -= 1;
      } else {
        cartItems.splice(index, 1); // Remove item if quantity reaches 0
      }
      localStorage.setItem("cart", JSON.stringify(cartItems));
      renderCartToCheckout();
    });

    // Handle remove
    // itemEl.querySelector(".remove").addEventListener("click", () => {
    //   cartItems.splice(index, 1);
    //   localStorage.setItem("cart", JSON.stringify(cartItems));
    //   renderCartToCheckout();
    // });

    container.appendChild(itemEl);
  });

  // Optional: update total price display
  if (totalPriceEl) {
    totalPriceEl.textContent = `₹${totalPrice.toFixed(2)}`;
  }

  cartTotalRender(totalPrice);
  formSubmit(totalPrice);
}

// Cart Total Render
function cartTotalRender(totalPrice) {
  const container = document.querySelector(".total-container");
  if (!container) return;

  // ✅ Clear previous total info
  container.innerHTML = "";

  const contEl = document.createElement("div");
  contEl.innerHTML = `
    <div class='outer-container'>
      <div style="display:flex; align-items:center; justify-content:space-between; margin-top: 30px">
        <p>Subtotal</p>
        <p>₹${totalPrice}.00</p>
      </div>

      <div class='shipping-details'>
        <p>Shipping</p>
        <p>₹Later</p>
      </div>

      <div class='total-holder'>
        <h3>Total</h3>
        <h3>₹${totalPrice}.00</h3>
      </div>
    </div>
  `;

  container.appendChild(contEl);
}


// Pay Button Text Update
const payBtn = document.getElementById("pay-btn");
function updatePayment() {
  payBtn.textContent = razorpay.checked ? "Pay Now" : "Complete Order";
}
razorpay.addEventListener("change", updatePayment);
cashOnDelivery.addEventListener("change", updatePayment);
updatePayment();

// Main Form Handler
function handleFormSubmission(e, totalPrice) {
  e.preventDefault();

  const firstname = document.getElementById("first-name").value.trim();
  const lastname = document.getElementById("last-name").value.trim();
  const company = document.getElementById("company").value.trim();
  const address = document.getElementById("address").value.trim();
  const apartment = document.getElementById("apartment").value.trim();
  const city = document.getElementById("city").value.trim();
  const state = document.getElementById("state").value;
  const pincode = document.getElementById("pincode").value.trim();
  const phoneNumber = document.getElementById("phone").value.trim();
  const email = document.getElementById("email-id").value.trim();
  const country = document.getElementById("country")?.value || ""; // Optional if field exists
  const cartItems = JSON.parse(localStorage.getItem("cart")) || [];

  if (
    !firstname ||
    !lastname ||
    !address ||
    !city ||
    !state ||
    !pincode ||
    !phoneNumber ||
    !email
  ) {
    alert("Please fill in all required fields.");
    return;
  }
  if (!allowedPincodes.includes(pincode)) {
    alert("Sorry, we don't deliver to this location yet. Please enter a different address.");
    return;
  }

  const formData = {
    firstname,
    lastname,
    company,
    address,
    apartment,
    city,
    state,
    pincode,
    phoneNumber,
    email,
    country,
    orderItems: cartItems,
    totalAmount: totalPrice,
  };

  const form = document.querySelector("form");

  // COD Flow
  if (!razorpay.checked) {
    fetch("/save-address", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...formData, paymentMethod: "COD" }),
    })
      .then((res) => res.json())
      .then((data) => {
        alert("Order placed successfully with Cash on Delivery!");
        localStorage.removeItem("cart");
        resetCheckoutForm();
        window.location.href = `/completed?orderId=${data.orderId}`;
      })
      .catch((err) => {
        console.error("COD Error:", err);
        alert("Failed to place order (COD).");
      });

    return;
  }

  // Razorpay Flow
  fetch("https://aathmakart.onrender.com/create-order", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount: totalPrice }),
  })
    .then((res) => res.json())
    .then((order) => {
      if (!order) {
        alert("Failed to create Razorpay order");
        return;
      }

      const options = {
        key: "rzp_live_iWPwtWEHMFO7BI",
        amount: order.amount,
        currency: order.currency,
        name: "AathmaKart",
        description: "Test Transaction",
        order_id: order.id,
        handler: function (response) {
          fetch("https://aathmakart.onrender.com/save-address", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...formData,
              paymentMethod: "Razorpay",
              paymentId: response.razorpay_payment_id,
            }),
          })
            .then((res) => res.json())
            .then((data) => {
              alert("Payment Successful! Order ID: " + data.orderId);
              localStorage.removeItem("cart");
              resetCheckoutForm();
              window.location.href = `/completed?orderId=${data.orderId}`;
            })
            .catch((err) => {
              console.error("Post-payment error:", err);
              alert("Payment succeeded, but order saving failed.");
            });
        },
        modal: {
          ondismiss: function () {
            alert("Payment was cancelled.");
            resetCheckoutForm();
          },
        },
        theme: { color: "#3399cc" },
      };

      const rzp = new Razorpay(options);
      rzp.open();
    })
    .catch((err) => {
      console.error("Razorpay Error:", err);
      alert("Failed to initiate Razorpay payment.");
    });
}

// Attach form submission
function formSubmit(totalPrice) {
  const form = document.querySelector("form");
  if (!form) return;

  form.addEventListener("submit", (e) => handleFormSubmission(e, totalPrice));
}

function resetCheckoutForm() {
  const form = document.querySelector("form");
  form.reset();

  // Manually reset email and country
  document.getElementById("email-id").value = "";
  document.getElementById("country").selectedIndex = 0;

  // Also reset payment method UI
  resetPaymentUI();
}

// 🔁 Init
renderCartToCheckout();

document.addEventListener('DOMContentLoaded', async () => {
  try {
    const res = await fetch('https://aathmakart.onrender.com/auth/user-info', { credentials: 'include' });
    if (!res.ok) return;

    const user = await res.json();

    document.getElementById('first-name').value = user.firstname || '';
    document.getElementById('last-name').value = user.lastname || '';
    document.getElementById('email-id').value = user.email || '';
    document.getElementById('phone').value = user.phoneNumber || '';
    document.getElementById('address').value = user.address || '';
    document.getElementById('city').value = user.city || '';
    document.getElementById('state').value = user.state || '';
    document.getElementById('pincode').value = user.pincode || '';
  } catch (err) {
    console.error('Autofill error:', err);
  }
});

