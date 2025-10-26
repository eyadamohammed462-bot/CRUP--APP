document.addEventListener('DOMContentLoaded', function () {
  const nameInput = document.getElementById('prodName');
  const priceInput = document.getElementById('prodPrice');
  const categoryInput = document.getElementById('prodCategory');
  const imgInput = document.getElementById('prodImage');
  const descInput = document.getElementById('prodDesc');
  const searchInput = document.getElementById('searchInput');
  const addBtn = document.getElementById('addBtn');
  const updateBtn = document.getElementById('updateBtn');
  const productDataDiv = document.getElementById('productData');

  let allProducts = JSON.parse(localStorage.getItem('productContainer')) || [];
  let currentIndex = null;

  addBtn.addEventListener('click', addProduct);
  updateBtn.addEventListener('click', updateProduct);
  displayProducts();

  function addProduct() {
    const name = nameInput.value.trim();
    if (!name) return alert('Please enter a product name.');

    const product = {
      name,
      price: priceInput.value.trim() || '0',
      category: categoryInput.value.trim(),
      desc: descInput.value.trim(),
      imgSrc: getImageSrc(imgInput)
    };

    allProducts.push(product);
    saveAndDisplay();
    clearForm();
  }

  function updateProduct() {
    if (currentIndex === null) return alert('No product selected.');
    const name = nameInput.value.trim();
    if (!name) return alert('Please enter a product name.');

    allProducts[currentIndex] = {
      name,
      price: priceInput.value.trim() || '0',
      category: categoryInput.value.trim(),
      desc: descInput.value.trim(),
      imgSrc: getImageSrc(imgInput, allProducts[currentIndex].imgSrc)
    };

    saveAndDisplay();
    clearForm();
  }

  // حذف منتج
  function deleteProduct(index) {
    allProducts.splice(index, 1);
    saveAndDisplay();
  }

  // تجهيز المنتج للتعديل
  function getDataForUpdate(index) {
    const p = allProducts[index];
    if (!p) return;
    nameInput.value = p.name;
    priceInput.value = p.price;
    categoryInput.value = p.category;
    descInput.value = p.desc;
    currentIndex = index;
    toggleButtons(true);
  }

  // البحث
  window.searchProduct = function () {
    const term = searchInput.value.trim().toLowerCase();
    const filtered = term
      ? allProducts.filter(p =>
          p.name.toLowerCase().includes(term) ||
          p.category.toLowerCase().includes(term) ||
          p.desc.toLowerCase().includes(term)
        )
      : allProducts;

    displayProducts(filtered);
  };

  // عرض المنتجات
  function displayProducts(list = allProducts) {
    if (!list.length) {
      productDataDiv.innerHTML = `
        <div class="col-12 text-center text-muted py-4">
          No products available.
        </div>`;
      return;
    }

    productDataDiv.innerHTML = list.map((p, i) => `
      <div class="col-md-3 mb-3">
        <div class="card h-100 shadow-sm">
          <img src="${escapeHtml(p.imgSrc)}" class="card-img-top" style="height:180px; object-fit:cover" alt="product image">
          <div class="card-body d-flex flex-column">
            <h5 class="card-title mb-1">${escapeHtml(p.name)}</h5>
            <p class="mb-1 small text-muted">${escapeHtml(p.category)}</p>
            <p class="card-text flex-grow-1">${escapeHtml(p.desc)}</p>
            <div class="d-flex gap-2">
              <button onclick="getDataForUpdate(${i})" class="btn btn-sm btn-warning w-50">Edit</button>
              <button onclick="deleteProduct(${i})" class="btn btn-sm btn-danger w-50">Delete</button>
            </div>
            <div class="mt-2"><strong>${escapeHtml(p.price)} EGP</strong></div>
          </div>
        </div>
      </div>
    `).join('');
  }

  function getImageSrc(input, fallback = 'https://via.placeholder.com/400x300?text=No+Image') {
    return input.files?.[0] ? URL.createObjectURL(input.files[0]) : fallback;
  }

  function saveAndDisplay() {
    localStorage.setItem('productContainer', JSON.stringify(allProducts));
    displayProducts();
  }

  function clearForm() {
    [nameInput, priceInput, categoryInput, descInput, imgInput].forEach(input => input.value = '');
    toggleButtons(false);
    currentIndex = null;
  }

  function toggleButtons(isEditing) {
    addBtn.classList.toggle('d-none', isEditing);
    updateBtn.classList.toggle('d-none', !isEditing);
  }

  function escapeHtml(text) {
    return String(text || '')
      .replaceAll('&', '&amp;')
      .replaceAll('<', '&lt;')
      .replaceAll('>', '&gt;')
      .replaceAll('"', '&quot;')
      .replaceAll("'", '&#039;');
  }

  window.deleteProduct = deleteProduct;
  window.getDataForUpdate = getDataForUpdate;
});
