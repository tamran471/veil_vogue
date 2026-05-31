// admin-enhanced.js — replacement that talks to PHP backend
document.addEventListener('DOMContentLoaded', function() {
  // UI elements
  const productsTableBody = document.getElementById('productsTableBody');
  const customersTableBody = document.getElementById('customersTableBody');
  const inventoryTableBody = document.getElementById('inventoryTableBody');
  const recentOrdersList = document.getElementById('recentOrdersList');
  const totalRevenueEl = document.getElementById('totalRevenue');
  const totalCustomersEl = document.getElementById('totalCustomers');
  const totalOrdersEl = document.getElementById('totalOrders');
  const lowStockItemsEl = document.getElementById('lowStockItems');

  const addProductForm = document.getElementById('addProductForm');

  // Load initial data
  loadProducts();
  loadUsers();
  // loadOrders() // implement later if orders api added

  // Add product
  window.addNewProduct = function() {
    if (!addProductForm) return alert('Form not found');
    const fd = new FormData(addProductForm);

    fetch('../backend/admin/add_product.php', {
      method: 'POST',
      body: fd
    })
    .then(r => r.json())
    .then(res => {
      if (res.status === 'success') {
        alert('Product added');
        addProductForm.reset();
        // close modal
        const modalEl = document.getElementById('addProductModal');
        const modal = bootstrap.Modal.getInstance(modalEl);
        if (modal) modal.hide();
        loadProducts();
      } else {
        alert('Error: ' + (res.message || 'Server error'));
      }
    })
    .catch(err => {
      console.error(err);
      alert('Server error');
    });
  };

  // Load products and render table
  function loadProducts() {
    fetch('../backend/admin/get_products.php')
      .then(r => r.json())
      .then(res => {
        if (res.status !== 'success') return console.error(res);
        renderProducts(res.data || []);
        updateDashboardStats(res.data || []);
      }).catch(err => console.error(err));
  }

  function renderProducts(products) {
    if (!productsTableBody) return;
    productsTableBody.innerHTML = '';
    products.forEach(p => {
      const tr = document.createElement('tr');

      const imgTd = document.createElement('td');
      const img = document.createElement('img');
      img.src = p.image || 'images/placeholder.png';
      img.className = 'product-image-admin';
      imgTd.appendChild(img);

      const nameTd = document.createElement('td'); nameTd.textContent = p.name;
      const catTd = document.createElement('td'); catTd.textContent = (p.main_category || '') + (p.sub_category ? ' / ' + p.sub_category : '');
      const priceTd = document.createElement('td'); priceTd.textContent = 'PKR ' + parseFloat(p.price).toFixed(2);
      const stockTd = document.createElement('td'); stockTd.textContent = p.stock;
      const statusTd = document.createElement('td'); statusTd.textContent = (p.stock > 0 ? 'Available' : 'Out of stock');
      const actionsTd = document.createElement('td');

      // Edit button
      const editBtn = document.createElement('button');
      editBtn.className = 'btn btn-sm btn-outline-primary me-2';
      editBtn.textContent = 'Edit';
      editBtn.onclick = () => editProductPrompt(p);

      // Delete button
      const delBtn = document.createElement('button');
      delBtn.className = 'btn btn-sm btn-outline-danger';
      delBtn.textContent = 'Delete';
      delBtn.onclick = () => {
        if (!confirm('Delete this product?')) return;
        fetch('/veil_vogue/backend/admin/delete_product.php', {
          method: 'POST',
          headers: {'Content-Type':'application/x-www-form-urlencoded'},
          body: new URLSearchParams({id: p.id})
        })
        .then(r => r.json())
        .then(res => {
          if (res.status === 'success') {
            alert('Deleted');
            loadProducts();
          } else alert('Error: '+(res.message||'delete failed'));
        }).catch(e => { console.error(e); alert('Server error'); });
      };

      actionsTd.appendChild(editBtn);
      actionsTd.appendChild(delBtn);

      tr.appendChild(imgTd);
      tr.appendChild(nameTd);
      tr.appendChild(catTd);
      tr.appendChild(priceTd);
      tr.appendChild(stockTd);
      tr.appendChild(statusTd);
      tr.appendChild(actionsTd);

      productsTableBody.appendChild(tr);
    });
  }

  // Inline edit prompt (simple)
  function editProductPrompt(product) {
    const newName = prompt('Product name', product.name);
    if (newName === null) return;
    const newPrice = prompt('Price', product.price);
    if (newPrice === null) return;
    const newStock = prompt('Stock quantity', product.stock);
    if (newStock === null) return;

    const payload = new URLSearchParams({
      id: product.id,
      name: newName,
      price: newPrice,
      stock: newStock,
      mainCategory: product.main_category || '',
      subCategory: product.sub_category || '',
      description: product.description || '',
      material: product.material || '',
      image: product.image || ''
    });

    fetch('../backend/admin/update_product.php', {
      method: 'POST',
      headers: {'Content-Type':'application/x-www-form-urlencoded'},
      body: payload
    })
    .then(r => r.json())
    .then(res => {
      if (res.status === 'success') {
        alert('Updated');
        loadProducts();
      } else alert('Error: '+(res.message || 'update failed'));
    }).catch(e => { console.error(e); alert('Server error'); });
  }

  // Load users (customers)
  function loadUsers() {
    fetch('../backend/admin/get_users.php')
      .then(r => r.json())
      .then(res => {
        if (res.status !== 'success') return console.error(res);
        renderUsers(res.data || []);
        totalCustomersEl && (totalCustomersEl.textContent = (res.data || []).length);
      }).catch(err => console.error(err));
  }

  function renderUsers(users) {
    if (!customersTableBody) return;
    customersTableBody.innerHTML = '';
    users.forEach(u => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${u.full_name}</td>
        <td>${u.email}</td>
        <td>${u.phone || ''}</td>
        <td>—</td>
        <td>${new Date(u.created_at).toLocaleDateString()}</td>
        <td>${u.is_admin==1? 'Admin' : 'Active'}</td>
      `;
      customersTableBody.appendChild(tr);
    });
  }

  // Update simple dashboard counts based on products
  function updateDashboardStats(products) {
    let low = 0;
    let totalStockValue = 0;
    products.forEach(p => {
      if (p.stock <= 5) low++;
      totalStockValue += (parseFloat(p.price)||0) * (parseInt(p.stock)||0);
    });
    lowStockItemsEl && (lowStockItemsEl.textContent = low);
    totalRevenueEl && (totalRevenueEl.textContent = 'PKR ' + totalStockValue.toFixed(2));
    // orders count not implemented -> keep 0
    totalOrdersEl && (totalOrdersEl.textContent = '0');
  }

  // Expose loadProducts globally in case you want to call
  window.loadProducts = loadProducts;
});
