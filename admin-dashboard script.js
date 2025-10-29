/* ===================================
   TASHI BEVERAGES - ADMIN DASHBOARD
   Role-Based Access Control System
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
    setupUserInterface();
    setupPermissions();
}

// Setup User Interface
function setupUserInterface() {
    document.getElementById('userName').textContent = currentUser.fullName || currentUser.username;
    document.getElementById('userRole').textContent = currentUser.role;
    document.getElementById('userAvatar').textContent = (currentUser.fullName || currentUser.username).charAt(0).toUpperCase();
    
    // Settings
    document.getElementById('settingsName').value = currentUser.fullName || currentUser.username;
    document.getElementById('settingsRole').value = currentUser.role;
}

// Setup Permissions
function setupPermissions() {
    const permissions = currentUser.permissions;
    
    // Show/Hide Navigation Items
    if (permissions.includes('products')) {
        document.getElementById('productsNav').style.display = 'block';
        document.getElementById('quickAddProduct').style.display = 'flex';
    }
    
    if (permissions.includes('news')) {
        document.getElementById('newsNav').style.display = 'block';
        document.getElementById('quickAddNews').style.display = 'flex';
    }
    
    if (permissions.includes('announcements')) {
        document.getElementById('announcementsNav').style.display = 'block';
        document.getElementById('quickAddAnnouncement').style.display = 'flex';
    }
}

// Initialize Dashboard
function initializeDashboard() {
    loadStatistics();
    loadProducts();
    loadNews();
    loadAnnouncements();
    setupEventListeners();
}

// Setup Event Listeners
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const section = this.dataset.section;
            navigateTo(section);
        });
    });

    // Forms
    document.getElementById('productForm').addEventListener('submit', saveProduct);
    document.getElementById('newsForm').addEventListener('submit', saveNews);
    document.getElementById('announcementForm').addEventListener('submit', saveAnnouncement);
    document.getElementById('settingsForm').addEventListener('submit', saveSettings);
}

// Navigation
function navigateTo(section) {
    // Check permissions
    if (section === 'products' && !currentUser.permissions.includes('products')) {
        showNotification('You do not have permission to access products', 'error');
        return;
    }
    
    if (section === 'news' && !currentUser.permissions.includes('news')) {
        showNotification('You do not have permission to access news', 'error');
        return;
    }
    
    if (section === 'announcements' && !currentUser.permissions.includes('announcements')) {
        showNotification('You do not have permission to access announcements', 'error');
        return;
    }

    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.section === section) {
            link.classList.add('active');
        }
    });

    // Show section
    document.querySelectorAll('.content-section').forEach(sec => {
        sec.classList.remove('active');
    });
    document.getElementById(section + 'Section').classList.add('active');

    // Update page title
    const titles = {
        dashboard: 'Dashboard',
        products: 'Product Management',
        news: 'News Management',
        announcements: 'Announcements',
        settings: 'Settings'
    };
    document.getElementById('pageTitle').textContent = titles[section];
}

// Load Statistics
function loadStatistics() {
    const products = JSON.parse(localStorage.getItem('products')) || [];
    const news = JSON.parse(localStorage.getItem('adminPosts'))?.filter(p => p.type === 'news') || [];
    const announcements = JSON.parse(localStorage.getItem('adminPosts'))?.filter(p => p.type === 'announcement') || [];
    const activeProducts = products.filter(p => p.status === 'active');

    document.getElementById('totalProducts').textContent = products.length;
    document.getElementById('totalNews').textContent = news.length;
    document.getElementById('totalAnnouncements').textContent = announcements.length;
    document.getElementById('activeProducts').textContent = activeProducts.length;
}

/* ===================================
   PRODUCTS MANAGEMENT
   ================================== */

function loadProducts() {
    if (!currentUser.permissions.includes('products')) return;

    const products = JSON.parse(localStorage.getItem('products')) || [];
    const tbody = document.getElementById('productsTableBody');
    const empty = document.getElementById('productsEmpty');
    const container = document.getElementById('productsTableContainer');

    if (products.length === 0) {
        container.style.display = 'none';
        empty.classList.remove('hidden');
        return;
    }

    container.style.display = 'block';
    empty.classList.add('hidden');

    tbody.innerHTML = products.map(product => `
        <tr>
            <td>
                <img src="${product.image}" alt="${product.name}" class="product-image-cell" 
                     onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2260%22 height=%2260%22%3E%3Crect fill=%22%23e2e8f0%22 width=%2260%22 height=%2260%22/%3E%3Ctext x=%2230%22 y=%2235%22 text-anchor=%22middle%22 font-size=%2210%22 fill=%22%23718096%22%3ENo Image%3C/text%3E%3C/svg%3E'">
            </td>
            <td><strong>${product.name}</strong><br><small style="color: #718096;">${product.volume || ''}</small></td>
            <td><span style="text-transform: capitalize;">${product.category.replace('-', ' ')}</span></td>
            <td><strong>Nu. ${product.price}</strong></td>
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
}

function showProductModal(productId = null) {
    if (!currentUser.permissions.includes('products')) {
        showNotification('You do not have permission to manage products', 'error');
        return;
    }

    const modal = document.getElementById('productModal');
    const form = document.getElementById('productForm');
    const title = document.getElementById('productModalTitle');

    form.reset();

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
            document.getElementById('productImage').value = product.image;
            document.getElementById('productStatus').value = product.status;
        }
    } else {
        title.textContent = 'Add New Product';
        document.getElementById('productId').value = '';
    }

    modal.classList.add('active');
}

function saveProduct(e) {
    e.preventDefault();

    const products = JSON.parse(localStorage.getItem('products')) || [];
    const productId = document.getElementById('productId').value;

    const productData = {
        id: productId ? parseInt(productId) : Date.now(),
        name: document.getElementById('productName').value,
        category: document.getElementById('productCategory').value,
        price: document.getElementById('productPrice').value,
        volume: document.getElementById('productVolume').value,
        description: document.getElementById('productDescription').value,
        image: document.getElementById('productImage').value,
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
    loadStatistics();
}

function editProduct(id) {
    showProductModal(id);
}

function deleteProduct(id) {
    if (!confirm('Are you sure you want to delete this product?')) return;

    let products = JSON.parse(localStorage.getItem('products')) || [];
    products = products.filter(p => p.id !== id);
    localStorage.setItem('products', JSON.stringify(products));

    showNotification('Product deleted successfully!', 'success');
    loadProducts();
    loadStatistics();
}

/* ===================================
   NEWS MANAGEMENT
   ================================== */

function loadNews() {
    if (!currentUser.permissions.includes('news')) return;

    const allPosts = JSON.parse(localStorage.getItem('adminPosts')) || [];
    const news = allPosts.filter(p => p.type === 'news');
    const tbody = document.getElementById('newsTableBody');
    const empty = document.getElementById('newsEmpty');
    const container = document.getElementById('newsTableContainer');

    if (news.length === 0) {
        container.style.display = 'none';
        empty.classList.remove('hidden');
        return;
    }

    container.style.display = 'block';
    empty.classList.add('hidden');

    tbody.innerHTML = news.map(item => {
        const date = new Date(item.dateCreated).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });

        return `
            <tr>
                <td><strong>${item.title}</strong></td>
                <td><span style="text-transform: capitalize;">${item.category}</span></td>
                <td>${item.author}</td>
                <td>${date}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon btn-edit" onclick="editNews(${item.id})" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon btn-delete" onclick="deleteNews(${item.id})" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function showNewsModal(newsId = null) {
    if (!currentUser.permissions.includes('news')) {
        showNotification('You do not have permission to manage news', 'error');
        return;
    }

    const modal = document.getElementById('newsModal');
    const form = document.getElementById('newsForm');
    const title = document.getElementById('newsModalTitle');

    form.reset();

    if (newsId) {
        const allPosts = JSON.parse(localStorage.getItem('adminPosts')) || [];
        const newsItem = allPosts.find(p => p.id === newsId && p.type === 'news');

        if (newsItem) {
            title.textContent = 'Edit News Article';
            document.getElementById('newsId').value = newsItem.id;
            document.getElementById('newsTitle').value = newsItem.title;
            document.getElementById('newsCategory').value = newsItem.category;
            document.getElementById('newsContent').value = newsItem.content;
            document.getElementById('newsAuthor').value = newsItem.author;
        }
    } else {
        title.textContent = 'Create News Article';
        document.getElementById('newsId').value = '';
    }

    modal.classList.add('active');
}

function saveNews(e) {
    e.preventDefault();

    const allPosts = JSON.parse(localStorage.getItem('adminPosts')) || [];
    const newsId = document.getElementById('newsId').value;

    const newsData = {
        id: newsId ? parseInt(newsId) : Date.now(),
        type: 'news',
        title: document.getElementById('newsTitle').value,
        category: document.getElementById('newsCategory').value,
        content: document.getElementById('newsContent').value,
        author: document.getElementById('newsAuthor').value,
        publishedBy: currentUser.username,
        role: currentUser.roleCode,
        dateCreated: newsId ? allPosts.find(p => p.id === parseInt(newsId)).dateCreated : new Date().toISOString(),
        status: 'published'
    };

    if (newsId) {
        const index = allPosts.findIndex(p => p.id === parseInt(newsId));
        allPosts[index] = newsData;
        showNotification('News article updated successfully!', 'success');
    } else {
        allPosts.unshift(newsData);
        showNotification('News article published successfully!', 'success');
    }

    localStorage.setItem('adminPosts', JSON.stringify(allPosts));
    closeModal('newsModal');
    loadNews();
    loadStatistics();
}

function editNews(id) {
    showNewsModal(id);
}

function deleteNews(id) {
    if (!confirm('Are you sure you want to delete this news article?')) return;

    let allPosts = JSON.parse(localStorage.getItem('adminPosts')) || [];
    allPosts = allPosts.filter(p => p.id !== id);
    localStorage.setItem('adminPosts', JSON.stringify(allPosts));

    showNotification('News article deleted successfully!', 'success');
    loadNews();
    loadStatistics();
}

/* ===================================
   ANNOUNCEMENTS MANAGEMENT
   ================================== */

function loadAnnouncements() {
    if (!currentUser.permissions.includes('announcements')) return;

    const allPosts = JSON.parse(localStorage.getItem('adminPosts')) || [];
    const announcements = allPosts.filter(p => p.type === 'announcement');
    const tbody = document.getElementById('announcementsTableBody');
    const empty = document.getElementById('announcementsEmpty');
    const container = document.getElementById('announcementsTableContainer');

    if (announcements.length === 0) {
        container.style.display = 'none';
        empty.classList.remove('hidden');
        return;
    }

    container.style.display = 'block';
    empty.classList.add('hidden');

    tbody.innerHTML = announcements.map(item => {
        const date = new Date(item.dateCreated).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });

        return `
            <tr>
                <td><strong>${item.title}</strong></td>
                <td><span class="priority-badge ${item.priority}">${item.priority.toUpperCase()}</span></td>
                <td><span style="text-transform: capitalize;">${item.category}</span></td>
                <td>${date}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-icon btn-edit" onclick="editAnnouncement(${item.id})" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-icon btn-delete" onclick="deleteAnnouncement(${item.id})" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function showAnnouncementModal(announcementId = null) {
    if (!currentUser.permissions.includes('announcements')) {
        showNotification('You do not have permission to manage announcements', 'error');
        return;
    }

    const modal = document.getElementById('announcementModal');
    const form = document.getElementById('announcementForm');
    const title = document.getElementById('announcementModalTitle');

    form.reset();

    if (announcementId) {
        const allPosts = JSON.parse(localStorage.getItem('adminPosts')) || [];
        const announcement = allPosts.find(p => p.id === announcementId && p.type === 'announcement');

        if (announcement) {
            title.textContent = 'Edit Announcement';
            document.getElementById('announcementId').value = announcement.id;
            document.getElementById('announcementTitle').value = announcement.title;
            document.getElementById('announcementPriority').value = announcement.priority;
            document.getElementById('announcementCategory').value = announcement.category;
            document.getElementById('announcementContent').value = announcement.content;
            document.getElementById('announcementExpiry').value = announcement.expiry || '';
        }
    } else {
        title.textContent = 'Post Announcement';
        document.getElementById('announcementId').value = '';
    }

    modal.classList.add('active');
}

function saveAnnouncement(e) {
    e.preventDefault();

    const allPosts = JSON.parse(localStorage.getItem('adminPosts')) || [];
    const announcementId = document.getElementById('announcementId').value;

    const announcementData = {
        id: announcementId ? parseInt(announcementId) : Date.now(),
        type: 'announcement',
        title: document.getElementById('announcementTitle').value,
        priority: document.getElementById('announcementPriority').value,
        category: document.getElementById('announcementCategory').value,
        content: document.getElementById('announcementContent').value,
        expiry: document.getElementById('announcementExpiry').value,
        author: currentUser.username,
        role: currentUser.roleCode,
        dateCreated: announcementId ? allPosts.find(p => p.id === parseInt(announcementId)).dateCreated : new Date().toISOString(),
        status: 'published'
    };

    if (announcementId) {
        const index = allPosts.findIndex(p => p.id === parseInt(announcementId));
        allPosts[index] = announcementData;
        showNotification('Announcement updated successfully!', 'success');
    } else {
        allPosts.unshift(announcementData);
        showNotification('Announcement posted successfully!', 'success');
    }

    localStorage.setItem('adminPosts', JSON.stringify(allPosts));
    closeModal('announcementModal');
    loadAnnouncements();
    loadStatistics();
}

function editAnnouncement(id) {
    showAnnouncementModal(id);
}

function deleteAnnouncement(id) {
    if (!confirm('Are you sure you want to delete this announcement?')) return;

    let allPosts = JSON.parse(localStorage.getItem('adminPosts')) || [];
    allPosts = allPosts.filter(p => p.id !== id);
    localStorage.setItem('adminPosts', JSON.stringify(allPosts));

    showNotification('Announcement deleted successfully!', 'success');
    loadAnnouncements();
    loadStatistics();
}

/* ===================================
   SETTINGS
   ================================== */

function saveSettings(e) {
    e.preventDefault();

    const newName = document.getElementById('settingsName').value;
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;

    // Update user session
    currentUser.fullName = newName;
    
    // Save to storage
    if (localStorage.getItem('adminSession')) {
        localStorage.setItem('adminSession', JSON.stringify(currentUser));
    } else {
        sessionStorage.setItem('adminSession', JSON.stringify(currentUser));
    }

    setupUserInterface();
    showNotification('Settings updated successfully!', 'success');

    // Clear password fields
    document.getElementById('currentPassword').value = '';
    document.getElementById('newPassword').value = '';
}

/* ===================================
   UTILITY FUNCTIONS
   ================================== */

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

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

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('active');
}

function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('adminSession');
        sessionStorage.removeItem('adminSession');
        window.location.href = 'admin-login.html';
    }
}

// Close modals when clicking outside
window.addEventListener('click', function(e) {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('active');
    }
});

// Initialize sample data on first load
function initializeSampleData() {
    if (!localStorage.getItem('dataInitialized')) {
        // Sample products
        const sampleProducts = [
            {
                id: 1,
                name: 'Coca-Cola Classic',
                category: 'soft-drinks',
                price: 'Nu.50',
                volume: '330ml',
                description: 'The original and iconic cola taste',
                image: 'image/coca-cola.jpg',
                status: 'active',
                updatedBy: 'system',
                updatedAt: new Date().toISOString()
            },
            {
                id: 2,
                name: 'Fresh Orange Juice',
                category: 'fruit-juices',
                price: 'Nu.80',
                volume: '250ml',
                description: 'Pure and natural orange juice',
                image: 'image/orange-juice.jpg',
                status: 'active',
                updatedBy: 'system',
                updatedAt: new Date().toISOString()
            },
            {
                id: 3,
                name: 'Mineral Water',
                category: 'mineral-water',
                price: '30',
                volume: '500ml',
                description: 'Pure mineral water from Himalayan springs',
                image: 'image/water.jpg',
                status: 'active',
                updatedBy: 'system',
                updatedAt: new Date().toISOString()
            }
        ];

        localStorage.setItem('products', JSON.stringify(sampleProducts));
        localStorage.setItem('dataInitialized', 'true');
    }
}

// Initialize sample data
initializeSampleData();

console.log('✅ Admin Dashboard Initialized');
console.log('👤 User:', currentUser.username);
console.log('🔑 Permissions:', currentUser.permissions.join(', '));