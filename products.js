const storageKey = "product-calculator-items";

const tableBody = document.getElementById("productTable");
const emptyState = document.getElementById("emptyState");
const grandTotal = document.getElementById("grandTotal");
const productCount = document.getElementById("productCount");
const pageSizeSelect = document.getElementById("pageSize");
const paginationBar = document.getElementById("paginationBar");
const pageInfo = document.getElementById("pageInfo");
const prevPageBtn = document.getElementById("prevPage");
const nextPageBtn = document.getElementById("nextPage");
const pageButtons = document.getElementById("pageButtons");
const searchInput = document.getElementById("productSearch");
const exportPdfBtn = document.getElementById("exportPdfBtn");

let products = getStoredProducts();
let currentPage = 1;
let pageSize = Number(pageSizeSelect.value);

function getStoredProducts() {
  const savedProducts = localStorage.getItem(storageKey);
  return savedProducts ? JSON.parse(savedProducts) : [];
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

function getVisibleProducts() {
  const startIndex = (currentPage - 1) * pageSize;
  return getFilteredProducts().slice(startIndex, startIndex + pageSize);
}

function getTotalPages() {
  return Math.max(Math.ceil(getFilteredProducts().length / pageSize), 1);
}

function renderRows() {
  tableBody.innerHTML = "";

  const startIndex = (currentPage - 1) * pageSize;
  const visibleProducts = getVisibleProducts();

  visibleProducts.forEach((product, index) => {
    const row = document.createElement("tr");
    const total = getProductTotal(product);
    const serialCell = document.createElement("td");
    const nameCell = document.createElement("td");
    const quantityCell = document.createElement("td");
    const priceCell = document.createElement("td");
    const totalCell = document.createElement("td");

    serialCell.textContent = startIndex + index + 1;
    nameCell.textContent = product.name;
    quantityCell.textContent = product.quantity ? product.quantity : "-";
    priceCell.textContent = formatMoney(product.price);
    totalCell.textContent = formatMoney(total);

    serialCell.className = "serial-cell";
    priceCell.className = "number-cell";
    totalCell.className = "number-cell";

    row.append(serialCell, nameCell, quantityCell, priceCell, totalCell);
    tableBody.appendChild(row);
  });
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
  const exportProducts = getFilteredProducts();
  const rows = exportProducts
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
  const sum = exportProducts.reduce((total, product) => total + getProductTotal(product), 0);
  const printWindow = window.open("", "_blank");

  if (!printWindow) {
    return;
  }

  printWindow.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>All Products PDF</title>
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
            font-size: 20px;
          }

          h2 {
            margin: 0 0 8px;
            font-size: 17px;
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
            <h1>Bismillah Enterprises Ltd.</h1>
            <h2>Product List</h2>
            <p>Total products: ${exportProducts.length}</p>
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

function renderPagination() {
  const totalPages = getTotalPages();
  const filteredProducts = getFilteredProducts();
  pageButtons.innerHTML = "";

  paginationBar.hidden = filteredProducts.length === 0;
  prevPageBtn.disabled = currentPage === 1;
  nextPageBtn.disabled = currentPage === totalPages;

  const startItem = filteredProducts.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, filteredProducts.length);
  pageInfo.textContent = `Showing ${startItem}-${endItem} of ${filteredProducts.length}`;

  for (let page = 1; page <= totalPages; page += 1) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = page === currentPage ? "page-number active" : "page-number";
    button.textContent = page;
    button.dataset.page = page;
    pageButtons.appendChild(button);
  }
}

function renderProducts() {
  const totalPages = getTotalPages();
  const filteredProducts = getFilteredProducts();

  if (currentPage > totalPages) {
    currentPage = totalPages;
  }

  renderRows();

  const sum = filteredProducts.reduce((total, product) => total + getProductTotal(product), 0);
  grandTotal.textContent = formatMoney(sum);
  productCount.textContent = filteredProducts.length;
  emptyState.hidden = filteredProducts.length > 0;

  renderPagination();
}

pageSizeSelect.addEventListener("change", () => {
  pageSize = Number(pageSizeSelect.value);
  currentPage = 1;
  renderProducts();
});

searchInput.addEventListener("input", () => {
  currentPage = 1;
  renderProducts();
});

prevPageBtn.addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage -= 1;
    renderProducts();
  }
});

nextPageBtn.addEventListener("click", () => {
  if (currentPage < getTotalPages()) {
    currentPage += 1;
    renderProducts();
  }
});

pageButtons.addEventListener("click", (event) => {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  currentPage = Number(button.dataset.page);
  renderProducts();
});

exportPdfBtn.addEventListener("click", exportProductsPdf);

renderProducts();
