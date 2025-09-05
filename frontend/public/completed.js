const params = new URLSearchParams(window.location.search);
const orderId = params.get("orderId");

function orderIdFetch() {
  if (orderId) document.getElementById("order-id").textContent = `#${orderId}`;
  else document.getElementById("order-id").textContent = "Not Found";
}
orderIdFetch();

if (orderId) {
  console.log(orderId);
  fetch(`/order-details/${orderId}`)
    .then((res) => res.json())
    .then((data) => {
      if (data.message === "Order not found") {
        document.querySelector(".order-info").innerHTML =
          "<p>Order not found.</p>";
        return;
      }

      // Order Info Section
      const orderDate = new Date(data.createdAt).toLocaleString("en-IN", {
        dateStyle: "long",
        timeStyle: "short",
      });

      document.querySelector(".order-info").innerHTML = `
            <h4>Order Summary</h4>
            <p><strong>Order ID:</strong> #${data.orderId}</p>
            <p><strong>Placed on:</strong> ${orderDate}</p>
        `;

      // Shipping Address Section
      const fullName = `${data.user.firstname} ${data.user.lastname}`;
      const fullAddress = `${data.user.address}, ${data.user.city}, ${data.user.state} - ${data.user.pincode}`;

      document.querySelector(".shipping-address").innerHTML = `
            <h4>Shipping Address</h4>
            <h3>${fullName}</h3>
            <p>${fullAddress}</p>
            <p><strong>Phone:</strong> ${data.user.phoneNumber}</p>
            <p><strong>Email:</strong> ${data.user.email}</p>
        `;

      // Product Info Section
      const productList = data.orderItems
        .map(
          (item) => `
            <li>
              <div class="img-wrapper" data-quantity="${item.quantity}">
                <img src="${item.image}" alt="${item.name}">
              </div>
            </li>
          `
        )
        .join("");

      document.querySelector(".product-info").innerHTML = `
            <h4>Ordered Products</h4>
            <ul class="product-list">${productList}</ul>
          `;

      //Order Summary Section
      const orderTotal = data.orderItems
        .map(
          (item) => `
            <li>
                <p><strong>${item.name}</strong> : ₹${
            item.price * item.quantity
          }</p>
            </li>
        `
        )
        .join("");

      const orderSummary = document.querySelector(".order-summary");
      orderSummary.innerHTML = `
            <ul>
                ${orderTotal}
            </ul>
            <p class='subtotal'><strong>Subtotal:</strong> ₹${data.totalAmount}</p>
        `;
    })
    .catch((err) => {
      console.error("Fetch error:", err);
      document.querySelector(".order-info").innerHTML =
        "<p>Error loading order details.</p>";
    });
}

function updateTracker(status) {
  const steps = ["Placed", "Processing", "Shipped", "Delivered"];
  let reached = false;

  steps.forEach((step) => {
    const el = document.getElementById(`step-${step.toLowerCase()}`);
    if (el) {
      if (!reached) {
        el.classList.add("active");
        if (step === status) reached = true;
      } else {
        el.classList.remove("active");
      }
    }
  });
}

// Fetch order from backend using orderId
fetch(`/api/order-status/${orderId}`)
  .then((res) => res.json())
  .then((data) => {
    if (data && data.status) {
      updateTracker(data.status);
    }
  });

