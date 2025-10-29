/* ===================================
   ENHANCED PRODUCT MANAGEMENT
   Admin Dashboard with Image Upload
   ================================== */

let currentUser = null;

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', function() {
    checkAuthentication();
    initializeDashboard();
});

// Check Authentication
function checkAuthentication() {
    const session = localStorage.getItem('adminSession') || sessionStorage.getItem('adminSession');
    
    if (!session) {
        window.location.href = 'admin-login.html';
        return;
    }

    currentUser = JSON.parse(session);
    
    // Check if user has product management permission
    if (!currentUser.permissions.includes('products')) {
        window.location.href = 'admin-dashboard.html';
        return;
    }

    setupUserInterface();
}

// Setup User Interface
function setupUserInterface() {
    document.getElementById('userName').textContent = currentUser.fullName || currentUser.username;
    document.getElementById('userRole').textContent = currentUser.role;
    document.getElementById('userAvatar').textContent = (currentUser.fullName || currentUser.username).charAt(0).toUpperCase();
}

// Initialize Dashboard
function initializeDashboard() {
    loadProducts();
    setupEventListeners();
    setupImageUploadHandlers();
}

// Setup Event Listeners
function setupEventListeners() {
    document.getElementById('productForm').addEventListener('submit', saveProduct);
    document.getElementById('productImageFile').addEventListener('change', handleImageUpload);
}

// Handle Image Upload
function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    // Check file type
    if (!file.type.startsWith('image/')) {
        showNotification('Please select an image file', 'error');
        return;
    }

    // Check file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
        showNotification('Image size must be less than 2MB', 'error');
        return;
    }

    // Convert to Base64
    const reader = new FileReader();
    reader.onload = function(event) {
        const imageData = event.target.result;
        
        // Display preview
        const preview = document.getElementById('imagePreview');
        preview.src = imageData;
        preview.style.display = 'block';
        
        // Show remove button
        document.getElementById('btnRemoveImage').style.display = 'block';
        
        // Store image data in hidden input
        document.getElementById('productImage').value = imageData;
    };
    reader.readAsDataURL(file);
}

// Setup Image Upload Area
function setupImageUploadHandlers() {
    const fileUploadArea = document.getElementById('fileUploadArea');
    const fileInput = document.getElementById('productImageFile');

    if (!fileUploadArea || !fileInput) return;

    // Click to upload
    fileUploadArea.addEventListener('click', () => fileInput.click());

    // Drag and drop
    fileUploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        fileUploadArea.style.background = '#667eea20';
    });

    fileUploadArea.addEventListener('dragleave', () => {
        fileUploadArea.style.background = '';
    });

    fileUploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        const files = e.dataTransfer.files;
        if (files.length) {
            fileInput.files = files;
            handleImageUpload({ target: { files: files } });
        }
    });
}

// Remove Image
function removeImage() {
    document.getElementById('productImageFile').value = '';
    document.getElementById('productImage').value = '';
    document.getElementById('imagePreview').style.display = 'none';
    document.getElementById('btnRemoveImage').style.display = 'none';
}

// Load Products
function loadProducts() {
    const products = JSON.parse(localStorage.getItem('products')) || [];
    const tbody = document.getElementById('productsTableBody');

    if (products.length === 0) {
        document.getElementById('productsTableContainer').style.display = 'none';
        document.getElementById('productsEmpty').classList.remove('hidden');
        return;
    }

    document.getElementById('productsTableContainer').style.display = 'block';
    document.getElementById('productsEmpty').classList.add('hidden');

    tbody.innerHTML = products.map(product => `
        <tr>
            <td>
                <img src="${product.image}" alt="${product.name}" class="product-image-cell" 
                     onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2260%22 height=%2260%22%3E%3Crect fill=%22%23e2e8f0%22 width=%2260%22 height=%2260%22/%3E%3Ctext x=%2230%22 y=%2235%22 text-anchor=%22middle%22 font-size=%2210%22 fill=%22%23718096%22%3ENo Image%3C/text%3E%3C/svg%3E'">
            </td>
            <td><strong>${product.name}</strong><br><small style="color: #718096;">${product.volume || ''}</small></td>
            <td><span style="text-transform: capitalize;">${product.category.replace('-', ' ')}</span></td>
            <td><strong>${product.price}</strong></td>
            <td><span class="status-badge ${product.status}">${product.status.toUpperCase()}</span></td>
            <td>
                <div class="action-buttons">
                    <button class="btn-icon btn-edit" onclick="editProduct(${product.id})" title="Edit">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn-icon btn-delete" onclick="deleteProduct(${product.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');

    updateStatistics();
}

// Show Product Modal
function showProductModal(productId = null) {
    const modal = document.getElementById('productModal');
    const form = document.getElementById('productForm');
    const title = document.getElementById('productModalTitle');

    form.reset();
    removeImage();

    if (productId) {
        const products = JSON.parse(localStorage.getItem('products')) || [];
        const product = products.find(p => p.id === productId);

        if (product) {
            title.textContent = 'Edit Product';
            document.getElementById('productId').value = product.id;
            document.getElementById('productName').value = product.name;
            document.getElementById('productCategory').value = product.category;
            document.getElementById('productPrice').value = product.price;
            document.getElementById('productVolume').value = product.volume || '';
            document.getElementById('productDescription').value = product.description;
            document.getElementById('productStatus').value = product.status;
            
            // Display existing image
            if (product.image) {
                document.getElementById('productImage').value = product.image;
                document.getElementById('imagePreview').src = product.image;
                document.getElementById('imagePreview').style.display = 'block';
                document.getElementById('btnRemoveImage').style.display = 'block';
            }
        }
    } else {
        title.textContent = 'Add New Product';
        document.getElementById('productId').value = '';
    }

    modal.classList.add('active');
}

// Save Product
function saveProduct(e) {
    e.preventDefault();

    const products = JSON.parse(localStorage.getItem('products')) || [];
    const productId = document.getElementById('productId').value;
    const productImage = document.getElementById('productImage').value;

    if (!productImage) {
        showNotification('Please select a product image', 'error');
        return;
    }

    const productData = {
        id: productId ? parseInt(productId) : Date.now(),
        name: document.getElementById('productName').value,
        category: document.getElementById('productCategory').value,
        price: document.getElementById('productPrice').value,
        volume: document.getElementById('productVolume').value,
        description: document.getElementById('productDescription').value,
        image: productImage,
        status: document.getElementById('productStatus').value,
        updatedBy: currentUser.username,
        updatedAt: new Date().toISOString()
    };

    if (productId) {
        const index = products.findIndex(p => p.id === parseInt(productId));
        products[index] = productData;
        showNotification('Product updated successfully!', 'success');
    } else {
        products.push(productData);
        showNotification('Product added successfully!', 'success');
    }

    localStorage.setItem('products', JSON.stringify(products));
    closeModal('productModal');
    loadProducts();
    updateProductsOnMainSite();
}

// Edit Product
function editProduct(id) {
    showProductModal(id);
}

// Delete Product
function deleteProduct(id) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    let products = JSON.parse(localStorage.getItem('products')) || [];
    products = products.filter(p => p.id !== id);
    localStorage.setItem('products', JSON.stringify(products));

    showNotification('Product deleted successfully!', 'success');
    loadProducts();
    updateProductsOnMainSite();
}

// Update Statistics
function updateStatistics() {
    const products = JSON.parse(localStorage.getItem('products')) || [];
    const activeProducts = products.filter(p => p.status === 'active');
    
    document.getElementById('totalProducts').textContent = products.length;
    document.getElementById('activeProducts').textContent = activeProducts.length;
}

// Update Products on Main Site
function updateProductsOnMainSite() {
    const products = JSON.parse(localStorage.getItem('products')) || [];
    // This triggers reload of products on main site
    localStorage.setItem('productsUpdated', new Date().getTime());
}

// Close Modal
function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

// Show Notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `notification-toast ${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        <span>${message}</span>
    `;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideInRight 0.3s ease reverse';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Logout
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('adminSession');
        sessionStorage.removeItem('adminSession');
        window.location.href = 'admin-login.html';
    }
}

// Close modals on outside click
window.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('active');
    }
});

console.log('Product Management System Initialized');