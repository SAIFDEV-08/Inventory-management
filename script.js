    let products = JSON.parse(localStorage.getItem("products")) || [];

    const sidebar = document.getElementById("sidebar");
    const overlay = document.getElementById("mobileOverlay");
    const mobileBtn = document.getElementById("mobileMenuBtn");
    const navItems = document.querySelectorAll(".nav-item");
    const pages = document.querySelectorAll(".page-content");

    mobileBtn.addEventListener("click", () => {
      sidebar.classList.toggle("-translate-x-full");
      overlay.classList.toggle("hidden");
    });

    overlay.addEventListener("click", () => {
      sidebar.classList.add("-translate-x-full");
      overlay.classList.add("hidden");
    });

    navItems.forEach(btn => {

      btn.addEventListener("click", function () {

        navItems.forEach(b => {
          b.classList.remove("bg-primary", "text-white");
        });

        this.classList.add("bg-primary", "text-white");

        pages.forEach(p => p.classList.add("hidden"));

        document
          .getElementById(this.dataset.page + "-page")
          .classList.remove("hidden");

        if (window.innerWidth < 1024) {
          sidebar.classList.add("-translate-x-full");
          overlay.classList.add("hidden");
        }
      });
    });

    function saveProducts() {
      localStorage.setItem("products", JSON.stringify(products));

      renderDashboard();
      renderInventory();
      renderReports();
      updateNotifications();
    }

    function showToast(message) {

      const toast = document.getElementById("toast");
      const icon = document.getElementById("toastIcon");
      const text = document.getElementById("toastMessage");

      icon.innerHTML = `<i class="ri-check-line text-green-600 text-xl"></i>`;
      text.textContent = message;

      toast.classList.remove("hidden");

      setTimeout(() => {
        toast.classList.add("hidden");
      }, 3000);
    }

    function renderDashboard() {

      document.getElementById("totalProducts").textContent = products.length;

      const lowStock = products.filter(p => p.stock < 5);
      document.getElementById("lowStockCount").textContent = lowStock.length;

      const categories = [...new Set(products.map(p => p.category))];
      document.getElementById("totalCategories").textContent = categories.length;

      const total = products.reduce((sum, p) => {
        return sum + (p.price * p.stock);
      }, 0);

      document.getElementById("inventoryValue").textContent = `₹${total}`;

      renderTable();
      updateCategoryFilter();
    }

    function renderTable() {

      const tbody = document.getElementById("productsTable");

      const category = document.getElementById("categoryFilter").value;
      const stock = document.getElementById("stockFilter").value;
      const search = document.getElementById("globalSearch").value.toLowerCase();

      let filtered = products.filter(product => {

        const categoryMatch = category === "all" || product.category === category;

        const stockMatch =
          stock === "all" ||
          (stock === "low" && product.stock < 5) ||
          (stock === "normal" && product.stock >= 5);

        const searchMatch =
          product.name.toLowerCase().includes(search) ||
          product.brand.toLowerCase().includes(search);

        return categoryMatch && stockMatch && searchMatch;
      });

      if (filtered.length === 0) {
        tbody.innerHTML = `
          <tr>
            <td colspan="5" class="text-center py-10 text-gray-500">
              No products found
            </td>
          </tr>
        `;

        return;
      }

      tbody.innerHTML = filtered.map(product => `

        <tr class="border-b hover:bg-gray-50">

          <td class="p-4">
            <div>
              <p class="font-semibold">${product.name}</p>
              <p class="text-sm text-gray-500">${product.brand}</p>
            </div>
          </td>

          <td class="p-4">
            ${product.category}
          </td>

          <td class="p-4">
            <span class="px-3 py-1 rounded-full text-sm ${product.stock < 5 ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600"}">
              ${product.stock} Units
            </span>
          </td>

          <td class="p-4 font-semibold">
            ₹${product.price}
          </td>

          <td class="p-4">

            <button onclick="deleteProduct('${product.id}')"
              class="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-xl">
              Delete
            </button>
          </td>
        </tr>
      `).join("");
    }

    function renderInventory() {

      const grid = document.getElementById("inventoryGrid");

      grid.innerHTML = products.map(product => `

        <div class="bg-white border border-gray-200 rounded-3xl p-6 card-hover">

          <div class="flex items-center justify-between mb-6">

            <div class="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center">
              <i class="ri-shopping-bag-line text-2xl text-primary"></i>
            </div>

            <span class="text-sm px-3 py-1 rounded-full ${product.stock < 5 ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600"}">
              ${product.stock < 5 ? "Low Stock" : "In Stock"}
            </span>
          </div>

          <h2 class="text-xl font-bold mb-2">
            ${product.name}
          </h2>

          <p class="text-gray-500 mb-2">
            ${product.brand}
          </p>

          <p class="mb-2">
            Category: ${product.category}
          </p>

          <p class="font-bold text-primary text-xl mb-4">
            ₹${product.price}
          </p>

          <button onclick="deleteProduct('${product.id}')"
            class="w-full bg-red-500 hover:bg-red-600 text-white py-3 rounded-2xl font-semibold">
            Delete Product
          </button>
        </div>
      `).join("");
    }

    function updateCategoryFilter() {

      const filter = document.getElementById("categoryFilter");

      const categories = [...new Set(products.map(p => p.category))];

      filter.innerHTML = `
        <option value="all">All Categories</option>
      `;

      categories.forEach(cat => {

        filter.innerHTML += `
          <option value="${cat}">${cat}</option>
        `;
      });
    }

    function updateNotifications() {

      const badge = document.getElementById("notificationBadge");

      const lowStock = products.filter(p => p.stock < 5).length;

      if (lowStock > 0) {
        badge.textContent = lowStock;
        badge.classList.remove("hidden");
      } else {
        badge.classList.add("hidden");
      }
    }

    function deleteProduct(id) {

      products = products.filter(p => p.id !== id);

      saveProducts();

      showToast("Product deleted successfully");
    }

    document.getElementById("productForm")
      .addEventListener("submit", function (e) {

        e.preventDefault();

        const product = {
          id: Date.now().toString(),
          name: document.getElementById("productName").value,
          category: document.getElementById("productCategory").value,
          stock: Number(document.getElementById("productStock").value),
          price: Number(document.getElementById("productPrice").value),
          brand: document.getElementById("productBrand").value,
          purchaseDate: document.getElementById("purchaseDate").value,
        };

        products.push(product);

        saveProducts();

        this.reset();

        showToast("Product added successfully");

        document.querySelector('[data-page="dashboard"]').click();
      });

    document.getElementById("globalSearch")
      .addEventListener("input", renderTable);

    document.getElementById("categoryFilter")
      .addEventListener("change", renderTable);

    document.getElementById("stockFilter")
      .addEventListener("change", renderTable);

    document.getElementById("clearData")
      .addEventListener("click", () => {

        if (confirm("Delete all products?")) {

          localStorage.removeItem("products");
          products = [];

          saveProducts();

          showToast("All data cleared");
        }
      });

    function renderReports() {

      const categoryChart = echarts.init(document.getElementById("categoryChart"));
      const valueChart = echarts.init(document.getElementById("valueChart"));

      const categoryData = {};

      products.forEach(product => {

        categoryData[product.category] =
          (categoryData[product.category] || 0) + product.stock;
      });

      categoryChart.setOption({
        tooltip: { trigger: 'item' },

        series: [{
          type: 'pie',
          radius: ['40%', '70%'],
          data: Object.entries(categoryData).map(([name, value]) => ({
            name,
            value
          }))
        }]
      });

      const values = products.map((p, i) => [i + 1, p.price * p.stock]);

      valueChart.setOption({

        xAxis: {
          type: 'category',
          data: products.map(p => p.name)
        },

        yAxis: {
          type: 'value'
        },

        series: [{
          data: values.map(v => v[1]),
          type: 'line',
          smooth: true
        }]
      });

      window.addEventListener("resize", () => {
        categoryChart.resize();
        valueChart.resize();
      });
    }

    renderDashboard();
    renderInventory();
    renderReports();
    updateNotifications();