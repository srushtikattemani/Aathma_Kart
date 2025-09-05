let existingImageUrls = [];
function showSection(section) {
  const container = document.querySelector(".main-container");

  // Hide all sections
  document.querySelectorAll(".section").forEach((sec) => {
    sec.classList.remove("active");
    sec.style.display = "none";
  });

  // Show the target section if it exists
  const targetSection = document.getElementById(section + "Section");
  if (!targetSection) return;

  targetSection.classList.add("active");
  targetSection.style.display = "block";

  switch (section) {
    case "manage":
      fetchProducts();
      break;
    case "add":
      addProducts();
      break;
    case "orders":
      orderFunction();
      break;
    case "edit":
      // Called directly from editProduct()
      break;
  }
}

// Add Product Form
function addProducts() {
  const container = document.getElementById("addSection");
  container.innerHTML = "";

  const form = document.createElement("form");
  form.id = "productForm";
  form.enctype = "multipart/form-data";

  form.innerHTML = `
    <h2>Add Product</h2>

    <div class="drop-zone" id="dropZone">
      <span>+</span>
      <p>Choose or drag files</p>
      <input type="file" name="images" id="fileInput" accept="image/*" multiple hidden required>
    </div>
    <div id="previewContainer"></div>

    <div class="form-field">
      <input type="text" name="name" placeholder=" " required>
      <label>Product Title</label>
    </div>
    <div class="form-field">
      <textarea name="description" placeholder=" " required></textarea>
      <label>Description</label>
    </div>
    <div class="form-field">
      <textarea name="information" placeholder=" " required></textarea>
      <label>Marketing/Shelf Life Info</label>
    </div>
    <div class="form-field">
      <input type="number" name="price" placeholder=" " required>
      <label>Price</label>
    </div>
    <div class="form-field">
      <input type="number" name="stock" placeholder=" ">
      <label>Stock Count</label>
    </div>
    <div class="form-field">
      <select name="category" required>
        <option value="" disabled selected hidden></option>
        <option value="Organic">Organic</option>
        <option value="Vegan">Vegan</option>
        <option value="Khadi">Khadi</option>
        <option value="Natural">Natural</option>
      </select>
      <label>Category</label>
    </div>

    <div class="form-field">
      <select name="featured" required>
        <option value="" disabled selected hidden></option>
        <option value="true">Yes</option>
        <option value="false">No</option>
      </select>
      <label>Featured</label>
    </div>

    <button type="submit" id="addProductBtn">Add Product</button>
  `;

  // File Upload + Preview logic
  const dropZone = form.querySelector("#dropZone");
  const fileInput = form.querySelector("#fileInput");
  const previewContainer = form.querySelector("#previewContainer");

  dropZone.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", () => {
    previewContainer.innerHTML = "";
    [...fileInput.files].forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = document.createElement("img");
        img.src = reader.result;
        previewContainer.appendChild(img);
      };
      reader.readAsDataURL(file);
    });
  });

  dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    dropZone.style.backgroundColor = "#e0e0e0";
  });

  dropZone.addEventListener("dragleave", () => {
    dropZone.style.backgroundColor = "transparent";
  });

  dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dropZone.style.backgroundColor = "transparent";
    const files = e.dataTransfer.files;
    fileInput.files = files;
    fileInput.dispatchEvent(new Event("change"));
  });

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    const formData = new FormData(form);

    const res = await fetch("https://aathmakart.onrender.com/api/admin/products", {
      method: "POST",
      body: formData,
    });

    const result = await res.json();
    alert(result.message || "Product uploaded");
    form.reset();
    previewContainer.innerHTML = "";
  });

  container.appendChild(form);
}


// Fetch Products
async function fetchProducts() {
  const res = await fetch(
    "https://aathmakart.onrender.com/api/products"
  );
  const products = await res.json();
  const container = document.getElementById("manageSection");
  container.innerHTML = `<h2>Manage Products</h2>`;

  products.forEach((product) => {
    const el = document.createElement("div");
    el.className = "product-card";
    el.innerHTML = `
      <img src="${product.images?.[0] || ""}" alt="${
      product.name
    }" style="width: 100px; height: 100px; object-fit: cover; border-radius: 6px; margin-bottom: 10px;"><br>
      <strong>${product.name}</strong><br>
      Price: ₹${product.price}<br>
      Stock: ${product.stock}<br><br>
      <button onclick="editProduct('${product._id}')">Edit</button>
      <button onclick="deleteProduct('${product._id}')">Delete</button>
    `;
    container.appendChild(el);
  });
}

// Delete Product
async function deleteProduct(id) {
  if (!confirm("Are you sure you want to delete this product?")) return;
  const res = await fetch(
    `https://aathmakart.onrender.com/api/admin/products/${id}`,
    {
      method: "DELETE",
    }
  );
  const result = await res.json();
  alert(result.message || "Product deleted");
  fetchProducts();
}

// Edit Product
async function editProduct(id) {
  const res = await fetch("https://aathmakart.onrender.com/api/products");
  const products = await res.json();
  const product = products.find((p) => p._id === id);
  if (!product) return alert("Product not found");

  const container = document.getElementById("editSection");
  container.innerHTML = `<h2>Edit Products</h2>`;
  existingImageUrls = product.images || [];

  const form = document.createElement("form");
  form.id = "editForm";
  form.enctype = "multipart/form-data";

  form.innerHTML = `
    <div style="margin: 10px 0; width: 100%" class="imageCont">
      <div id="imagePreview" style="margin-top: 10px; display: flex; gap: 10px; flex-wrap: wrap;"></div>
      <label for="newImages" class="image-class">Upload images</label>
      <input class="image-choose" type="file" id="newImages" name="newImages" accept="image/*" multiple><br>
    </div>
    <input type="hidden" name="id" value="${product._id}">

    <div class="form-field">
      <input type="text" name="name" value="${product.name}" placeholder=" " required>
      <label>Product Title</label>
    </div>

    <div class="form-field">
      <textarea name="description" placeholder=" " required>${product.description}</textarea>
      <label>Description</label>
    </div>

    <div class="form-field">
      <textarea name="information" placeholder=" " required>${product.information}</textarea>
      <label>Marketing/Shelf Life Info</label>
    </div>

    <div class="form-field">
      <input type="number" name="price" value="${product.price}" placeholder=" " required>
      <label>Price</label>
    </div>

    <div class="form-field">
      <input type="number" name="stock" value="${product.stock}" placeholder=" ">
      <label>Stock Count</label>
    </div>

    <div class="form-field">
      <select name="category" required>
        <option value="" disabled hidden></option>
        ${["Organic", "Vegan", "Khadi", "Natural"]
          .map(
            (cat) =>
              `<option value="${cat}" ${product.category === cat ? "selected" : ""}>${cat}</option>`
          )
          .join("")}
      </select>
      <label>Category</label>
    </div>

    <div class="form-field">
      <select name="featured" required>
        <option value="" disabled hidden></option>
        <option value="true" ${product.featured === true || product.featured === "true" ? "selected" : ""}>Yes</option>
        <option value="false" ${product.featured === false || product.featured === "false" ? "selected" : ""}>No</option>
      </select>
      <label>Featured</label>
    </div>
    <button type="submit" id="updateProductBtn">Update Product</button>
  `;

  const preview = form.querySelector("#imagePreview");

  // Show existing images
  existingImageUrls.forEach((url, index) => {
    const img = document.createElement("img");
    img.src = url;
    img.className = "image-thumb";
    img.title = "Click to remove";
    img.style.cssText =
      "width: 100px; height: 100px; object-fit: cover; border-radius: 4px; cursor: pointer;";
    img.addEventListener("click", () => {
      existingImageUrls.splice(index, 1);
      img.remove();
    });
    preview.appendChild(img);
  });

  // Show new images preview
  const newImagesInput = form.querySelector("#newImages");
  newImagesInput.addEventListener("change", () => {
    preview.querySelectorAll(".new-upload-preview").forEach((el) => el.remove());
    [...newImagesInput.files].forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = document.createElement("img");
        img.src = reader.result;
        img.className = "image-thumb new-upload-preview";
        img.style.cssText =
          "width: 100px; height: 100px; object-fit: cover; border: 2px dashed #4CAF50; border-radius: 4px;";
        img.addEventListener("click", () => img.remove());
        preview.appendChild(img);
      };
      reader.readAsDataURL(file);
    });
  });

  // Submit Edit Form
  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    const formData = new FormData(form);

    formData.append("existingImages", JSON.stringify(existingImageUrls));
    const files = form.elements["newImages"].files;
    for (let i = 0; i < files.length; i++) {
      formData.append("newImages", files[i]);
    }

    const updateRes = await fetch(`https://aathmakart.onrender.com/api/admin/products/${id}`, {
      method: "PUT",
      body: formData,
    });

    const result = await updateRes.json();
    alert(result.message || "Product updated");
    showSection("manage");
    fetchProducts();
  });

  container.appendChild(form);
  showSection("edit");
}

async function orderFunction() {
  const container = document.getElementById("ordersSection");
  container.innerHTML = `<h2>Orders</h2>`;

  // Create filter + sort controls
  const controlsDiv = document.createElement("div");
  controlsDiv.style.display = "flex";
  controlsDiv.style.gap = "20px";
  controlsDiv.style.marginBottom = "20px";
  controlsDiv.innerHTML = `
    <div>
      <label for="statusFilter"><strong>Filter by Status:</strong></label>
      <select id="statusFilter">
        <option value="All">All</option>
        <option value="Placed">Placed</option>
        <option value="Processing">Processing</option>
        <option value="Shipped">Shipped</option>
        <option value="Delivered">Delivered</option>
      </select>
    </div>

    <div>
      <label for="sortOrder"><strong>Sort by:</strong></label>
      <select id="sortOrder">
        <option value="Newest">Newest to Oldest</option>
        <option value="Oldest">Oldest to Newest</option>
      </select>
    </div>
  `;
  container.appendChild(controlsDiv);

  // Create order wrapper
  const ordersWrapper = document.createElement("div");
  ordersWrapper.id = "ordersWrapper";
  container.appendChild(ordersWrapper);

  // Fetch orders
  const res = await fetch("https://aathmakart.onrender.com/api/admin/orders");
  let orders = await res.json();

  // Display filtered and sorted orders
  const displayOrders = (ordersList) => {
    const statusFilter = document.getElementById("statusFilter").value;
    const sortOrder = document.getElementById("sortOrder").value;

    let filtered = statusFilter === "All"
      ? [...ordersList]
      : ordersList.filter((order) => order.status === statusFilter);

    // Sort orders by created date (assuming order.createdAt exists)
    filtered.sort((a, b) => {
      const dateA = new Date(a.createdAt);
      const dateB = new Date(b.createdAt);
      return sortOrder === "Oldest"
        ? dateA - dateB
        : dateB - dateA; // Newest first
    });

    ordersWrapper.innerHTML = "";

    if (!filtered.length) {
      ordersWrapper.innerHTML = `<p>No orders found.</p>`;
      return;
    }

    filtered.forEach((order) => {
      const card = document.createElement("div");
      card.className = "order-card";

      const productNames = order.orderItems.map((item) => item.name).join(", ");
      const itemsHtml = order.orderItems
        .map(
          (item) => `
          <div class="order-item">
            <img src="${item.image}" alt="${item.name}" width="50" height="50">
            <strong>${item.name}</strong> x ${item.quantity} - ₹${item.price}
          </div>
        `
        )
        .join("");

      const user = order.user || {};

      card.innerHTML = `
        <div class="order-summary" style="cursor: pointer;">
          <p><strong>Order ID:</strong> ${order.orderId}</p>
          <p><strong>Placed on:</strong> ${new Date(order.createdAt).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric"
          })}</p>
          <p><strong>Products:</strong> ${productNames}</p>
        </div>
        <div class="order-details hidden">
          <p><strong>Customer:</strong> ${user.firstname || ""} ${user.lastname || ""}</p>
          <p><strong>Email:</strong> ${user.email || "N/A"}</p>
          <p><strong>Phone:</strong> ${user.phoneNumber || "N/A"}</p>
          <p><strong>Shipping Address:</strong><br>
            ${user.address || ""}, ${user.apartment || ""},<br>
            ${user.city || ""}, ${user.state || ""} - ${user.pincode || ""}
          </p>
          <p><strong>Total:</strong> ₹${order.totalAmount}</p>
          <p><strong>Payment:</strong> ${order.paymentStatus} (${order.paymentMethod})</p>
          <p><strong>Status:</strong>
            <select class="status-dropdown" data-id="${order._id}">
              ${["Placed", "Processing", "Shipped", "Delivered"]
                .map(
                  (status) =>
                    `<option value="${status}" ${order.status === status ? "selected" : ""}>${status}</option>`
                )
                .join("")}
            </select>
          </p>
          <div class="items">${itemsHtml}</div>
          ${
            order.status === "Delivered"
              ? `<button class="delete-btn" data-id="${order._id}">Delete Order</button>`
              : ""
          }
        </div>
      `;

      card.querySelector(".order-summary").addEventListener("click", () => {
        card.querySelector(".order-details").classList.toggle("hidden");
      });

      card.querySelector(".status-dropdown").addEventListener("change", async function () {
        const newStatus = this.value;
        const orderId = this.getAttribute("data-id");

        const res = await fetch(`https://aathmakart.onrender.com/api/admin/orders/${orderId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        });

        const result = await res.json();
        alert(result.message || "Order status updated");
        orderFunction();
      });

      const deleteBtn = card.querySelector(".delete-btn");
      if (deleteBtn) {
        deleteBtn.addEventListener("click", async function () {
          const orderId = this.getAttribute("data-id");
          if (!confirm("Are you sure you want to delete this order?")) return;

          const res = await fetch(`https://aathmakart.onrender.com/api/admin/orders/${orderId}`, {
            method: "DELETE",
          });

          const result = await res.json();
          alert(result.message || "Order deleted");
          orderFunction();
        });
      }

      ordersWrapper.appendChild(card);
    });
  };

  // Initial render
  displayOrders(orders);

  // Attach listeners
  document.getElementById("statusFilter").addEventListener("change", () => displayOrders(orders));
  document.getElementById("sortOrder").addEventListener("change", () => displayOrders(orders));
}

