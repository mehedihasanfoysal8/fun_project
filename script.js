const storageKey = "product-calculator-items";

const form = document.getElementById("productForm");
const editIdInput = document.getElementById("editId");
const nameInput = document.getElementById("productName");
const quantityInput = document.getElementById("quantity");
const priceInput = document.getElementById("price");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const tableBody = document.getElementById("productTable");
const emptyState = document.getElementById("emptyState");
const grandTotal = document.getElementById("grandTotal");
const productCount = document.getElementById("productCount");
const searchInput = document.getElementById("productSearch");
const exportPdfBtn = document.getElementById("exportPdfBtn");

let products = getStoredProducts();

function getStoredProducts() {
  const savedProducts = localStorage.getItem(storageKey);
  return savedProducts ? JSON.parse(savedProducts) : [];
}

function saveProducts() {
  localStorage.setItem(storageKey, JSON.stringify(products));
}

function formatMoney(value) {
  return `৳ ${Number(value).toFixed(2)}`;
}

function getProductTotal(product) {
  const quantity = product.quantity || 0;
  return quantity > 0 ? quantity * product.price : product.price;
}

function getFilteredProducts() {
  const searchValue = searchInput.value.trim().toLowerCase();

  if (!searchValue) {
    return products;
  }

  return products.filter((product) =>
    product.name.toLowerCase().includes(searchValue)
  );
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function exportProductsPdf() {
  const visibleProducts = getFilteredProducts();
  const rows = visibleProducts
    .map((product, index) => {
      const total = getProductTotal(product);

      return `
        <tr>
          <td>${index + 1}</td>
          <td>${escapeHtml(product.name)}</td>
          <td>${product.quantity ? product.quantity : "-"}</td>
          <td>${formatMoney(product.price)}</td>
          <td>${formatMoney(total)}</td>
        </tr>
      `;
    })
    .join("");
  const sum = visibleProducts.reduce((total, product) => total + getProductTotal(product), 0);
  const printWindow = window.open("", "_blank");

  if (!printWindow) {
    return;
  }

  printWindow.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>Product List PDF</title>
        <style>
          body {
            font-family: Arial, Helvetica, sans-serif;
            color: #17202a;
            margin: 28px;
          }

          .pdf-header {
            display: flex;
            align-items: flex-start;
            justify-content: space-between;
            gap: 20px;
            margin-bottom: 18px;
          }

          h1 {
            margin: 0 0 8px;
            font-size: 24px;
          }

          p {
            margin: 0;
            color: #60738a;
            font-size: 14px;
          }

          .total-box {
            min-width: 150px;
            padding: 12px 14px;
            border-radius: 8px;
            color: #0f5132;
            background: #dcfce7;
            text-align: right;
          }

          .total-box span {
            display: block;
            margin-bottom: 3px;
            font-size: 12px;
            font-weight: 700;
            text-transform: uppercase;
          }

          .total-box strong {
            font-size: 22px;
          }

          table {
            width: 100%;
            border-collapse: collapse;
          }

          th,
          td {
            padding: 12px 14px;
            border-bottom: 1px solid #e2e8f0;
            text-align: left;
            vertical-align: middle;
          }

          th {
            color: #475569;
            background: #f8fafc;
            font-size: 13px;
            text-transform: uppercase;
          }

          td:first-child,
          th:first-child {
            text-align: center;
            width: 68px;
          }

          .empty {
            padding: 28px;
            color: #64748b;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <div class="pdf-header">
          <div>
            <h1>Product Table</h1>
            <p>Total products: ${visibleProducts.length}</p>
          </div>
          <div>
          <h1>Bismillah Enterprises Ltd.</h1>
          <h2>Product List</h2>
          <p>123, Business Street, City, Country</p>
          </div>
          <div class="total-box">
            <span>Grand Total</span>
            <strong>${formatMoney(sum)}</strong>
          </div>
        </div>
        <table>
          <thead>
            <tr>
              <th>No.</th>
              <th>Name</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${rows || '<tr><td class="empty" colspan="5">No product added yet.</td></tr>'}
          </tbody>
        </table>
        <script>
          window.addEventListener("load", () => {
            window.print();
          });
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}

function renderProducts() {
  tableBody.innerHTML = "";
  const visibleProducts = getFilteredProducts();

  visibleProducts.forEach((product, index) => {
    const row = document.createElement("tr");
    const total = getProductTotal(product);
    const serialCell = document.createElement("td");
    const nameCell = document.createElement("td");
    const quantityCell = document.createElement("td");
    const priceCell = document.createElement("td");
    const totalCell = document.createElement("td");
    const actionCell = document.createElement("td");
    const actionWrap = document.createElement("div");
    const editButton = document.createElement("button");
    const deleteButton = document.createElement("button");

    serialCell.textContent = index + 1;
    nameCell.textContent = product.name;
    quantityCell.textContent = product.quantity ? product.quantity : "-";
    priceCell.textContent = formatMoney(product.price);
    totalCell.textContent = formatMoney(total);

    serialCell.className = "serial-cell";
    priceCell.className = "number-cell";
    totalCell.className = "number-cell";
    actionWrap.className = "row-actions";

    editButton.className = "edit-btn";
    editButton.type = "button";
    editButton.dataset.action = "edit";
    editButton.dataset.id = product.id;
    editButton.textContent = "Edit";

    deleteButton.className = "delete-btn";
    deleteButton.type = "button";
    deleteButton.dataset.action = "delete";
    deleteButton.dataset.id = product.id;
    deleteButton.textContent = "Delete";

    actionWrap.append(editButton, deleteButton);
    actionCell.appendChild(actionWrap);
    row.append(serialCell, nameCell, quantityCell, priceCell, totalCell, actionCell);

    tableBody.appendChild(row);
  });

  const sum = visibleProducts.reduce((total, product) => total + getProductTotal(product), 0);
  grandTotal.textContent = formatMoney(sum);
  productCount.textContent = visibleProducts.length;
  emptyState.hidden = visibleProducts.length > 0;
}

function resetForm() {
  form.reset();
  editIdInput.value = "";
  submitBtn.textContent = "Add Product";
  cancelBtn.hidden = true;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = nameInput.value.trim();
  const quantity = quantityInput.value === "" ? 0 : Number(quantityInput.value);
  const price = Number(priceInput.value);
  const editId = editIdInput.value;

  if (!name || price < 0 || quantity < 0) {
    return;
  }

  if (editId) {
    products = products.map((product) =>
      product.id === editId ? { ...product, name, quantity, price } : product
    );
  } else {
    products.push({
      id: crypto.randomUUID(),
      name,
      quantity,
      price,
    });
  }

  saveProducts();
  renderProducts();
  resetForm();
});

tableBody.addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  const id = button.dataset.id;
  const action = button.dataset.action;

  if (action === "delete") {
    products = products.filter((product) => product.id !== id);
    saveProducts();
    renderProducts();
    resetForm();
    return;
  }

  if (action === "edit") {
    const product = products.find((item) => item.id === id);

    if (!product) {
      return;
    }

    editIdInput.value = product.id;
    nameInput.value = product.name;
    quantityInput.value = product.quantity || "";
    priceInput.value = product.price;
    submitBtn.textContent = "Update Product";
    cancelBtn.hidden = false;
    nameInput.focus();
  }
});

cancelBtn.addEventListener("click", resetForm);
searchInput.addEventListener("input", renderProducts);

if (exportPdfBtn) {
  exportPdfBtn.addEventListener("click", exportProductsPdf);
}

renderProducts();
