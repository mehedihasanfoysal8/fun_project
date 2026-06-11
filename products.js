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

function getTotalPages() {
  return Math.max(Math.ceil(getFilteredProducts().length / pageSize), 1);
}

function renderRows() {
  tableBody.innerHTML = "";

  const filteredProducts = getFilteredProducts();
  const startIndex = (currentPage - 1) * pageSize;
  const visibleProducts = filteredProducts.slice(startIndex, startIndex + pageSize);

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

renderProducts();
