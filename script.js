/* ===================================
   TASHI BEVERAGES - MAIN JAVASCRIPT
   ================================== */

// Initialize on DOM load
document.addEventListener('DOMContentLoaded', function() {
    initializeWebsite();
});

// Main initialization
function initializeWebsite() {
    setupSmoothScrolling();
    setupNavbarEffects();
    setupScrollAnimations();
    setupMobileMenu();
    setupFormHandler();
    setupHeroSlider();
    loadAnnouncements();
}

/* ===================================
   HERO SLIDER
   ================================== */

let currentSlide = 0;
let autoPlayInterval;
let isAutoPlaying = true;

function setupHeroSlider() {
    startAutoPlay();
    
    // Keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (e.key === 'ArrowLeft') prevSlide();
        if (e.key === 'ArrowRight') nextSlide();
    });
}

function changeSlide(slideIndex) {
    const slides = document.querySelectorAll('.hero-slide');
    const dots = document.querySelectorAll('.nav-dot');
    
    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));
    
    slides[slideIndex].classList.add('active');
    dots[slideIndex].classList.add('active');
    
    currentSlide = slideIndex;
    
    if (isAutoPlaying) {
        clearInterval(autoPlayInterval);
        startAutoPlay();
    }
}

function nextSlide() {
    const totalSlides = document.querySelectorAll('.hero-slide').length;
    const nextIndex = (currentSlide + 1) % totalSlides;
    changeSlide(nextIndex);
}

function prevSlide() {
    const totalSlides = document.querySelectorAll('.hero-slide').length;
    const prevIndex = (currentSlide - 1 + totalSlides) % totalSlides;
    changeSlide(prevIndex);
}

function startAutoPlay() {
    autoPlayInterval = setInterval(nextSlide, 5000);
}

function toggleAutoPlay() {
    const playBtn = document.querySelector('.play-icon');
    const pauseBtn = document.querySelector('.pause-icon');
    
    if (isAutoPlaying) {
        clearInterval(autoPlayInterval);
        isAutoPlaying = false;
        playBtn.style.display = 'block';
        pauseBtn.style.display = 'none';
    } else {
        startAutoPlay();
        isAutoPlaying = true;
        playBtn.style.display = 'none';
        pauseBtn.style.display = 'block';
    }
}

/* ===================================
   NAVIGATION
   ================================== */

function setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                
                const navLinks = document.querySelector('.nav-links');
                navLinks.classList.remove('active');
            }
        });
    });
}

function setupNavbarEffects() {
    window.addEventListener('scroll', function() {
        const navbar = document.querySelector('.navbar');
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            navbar.style.boxShadow = '0 2px 20px rgba(0,0,0,0.1)';
        } else {
            navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            navbar.style.boxShadow = 'none';
        }
    });
}

function setupMobileMenu() {
    const mobileMenu = document.querySelector('.mobile-menu');
    const navLinks = document.querySelector('.nav-links');

    if (mobileMenu && navLinks) {
        mobileMenu.addEventListener('click', function() {
            navLinks.classList.toggle('active');
            
            this.classList.toggle('active');
            const spans = this.querySelectorAll('span');
            spans.forEach((span, index) => {
                if (this.classList.contains('active')) {
                    if (index === 0) span.style.transform = 'rotate(45deg) translate(5px, 5px)';
                    if (index === 1) span.style.opacity = '0';
                    if (index === 2) span.style.transform = 'rotate(-45deg) translate(7px, -6px)';
                } else {
                    span.style.transform = 'none';
                    span.style.opacity = '1';
                }
            });
        });

        document.addEventListener('click', function(e) {
            if (!mobileMenu.contains(e.target) && !navLinks.contains(e.target)) {
                navLinks.classList.remove('active');
                mobileMenu.classList.remove('active');
                const spans = mobileMenu.querySelectorAll('span');
                spans.forEach(span => {
                    span.style.transform = 'none';
                    span.style.opacity = '1';
                });
            }
        });
    }
}

/* ===================================
   SCROLL ANIMATION
   ================================== */

function setupScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-in').forEach(el => {
        observer.observe(el);
    });
}

/* ===================================
   PRODUCT DATA & FUNCTIONS
   ================================== */

const productData = {
    'soft-drinks': {
        title: 'Soft Drinks Collection',
        items: [
            {
                id: 'coca-cola-classic',
                name: 'Coca-Cola Classic',
                price: 'Nu. 25',
                originalPrice: 'Nu. 30',
                volume: '330ml',
                description: 'The original and iconic cola taste.',
                emoji: '🥤',
                type: 'Soft Drink',
                ingredients: 'Carbonated water, high fructose corn syrup, caramel coloring, phosphoric acid, caffeine',
                quality: 'ISO 9001 Certified, FDA Approved'
            },
            {
                id: 'fanta-orange',
                name: 'Fanta Orange',
                price: 'Nu. 22',
                originalPrice: 'Nu. 27',
                volume: '330ml',
                description: 'Bursting with real orange flavor.',
                emoji: '🍊',
                type: 'Soft Drink',
                ingredients: 'Carbonated water, high fructose corn syrup, orange juice concentrate, artificial flavors',
                quality: 'ISO 9001 Certified, FDA Approved'
            },
            {
                id: 'sprite-lemon-lime',
                name: 'Sprite Lemon-Lime',
                price: 'Nu. 22',
                originalPrice: 'Nu. 27',
                volume: '330ml',
                description: 'Crisp lemon-lime taste that refreshes.',
                emoji: '🍋',
                type: 'Soft Drink',
                ingredients: 'Carbonated water, high fructose corn syrup, citric acid, lemon and lime flavors',
                quality: 'ISO 9001 Certified, FDA Approved'
            }
        ]
    },
    'energy-drinks': {
        title: 'Energy Drinks',
        items: [
            {
                id: 'charge-energy',
                name: 'Charge Energy Drink',
                price: 'Nu. 60',
                originalPrice: 'Nu. 75',
                volume: '250ml',
                description: 'Energy drink with a unique blend of ingredients.',
                emoji: '⚡',
                type: 'Energy Drink',
                ingredients: 'Taurine, caffeine, B vitamins, guarana extract, sugar',
                quality: 'ISO 9001 Certified, FDA Approved'
            }
        ]
    },
    'packaged-water': {
        title: 'Packaged Water',
        items: [
            {
                id: 'kinley-water',
                name: 'Kinley Water',
                price: 'Nu. 5',
                volume: '500ml',
                description: 'Pure spring water from Himalayas.',
                emoji: '💧',
                type: 'Mineral Water',
                ingredients: 'Pure spring water with natural minerals',
                quality: 'ISO 22000 Certified, WHO Standards'
            },
            {
                id: 'sparkling-water',
                name: 'Sparkling Water',
                price: 'Nu. 25',
                originalPrice: 'Nu. 32',
                volume: '500ml',
                description: 'Naturally carbonated mineral water.',
                emoji: '✨',
                type: 'Sparkling Water',
                ingredients: 'Pure mineral water with natural carbonation',
                quality: 'ISO 22000 Certified, WHO Standards'
            }
        ]
    }
};

function showAllProducts() {
    const container = document.getElementById('allProductsContainer');
    const grid = document.getElementById('filteredProductsGrid');
    
    document.querySelector('.products-grid').style.display = 'none';
    container.style.display = 'block';
    
    grid.innerHTML = '';
    let allProducts = [];
    
    Object.entries(productData).forEach(([category, categoryData]) => {
        categoryData.items.forEach(item => {
            allProducts.push({...item, category: category});
        });
    });
    
    allProducts.forEach((item) => {
        const itemDiv = document.createElement('div');
        itemDiv.className = `main-product-item ${item.category === 'soft-drinks' ? 'coca-cola-item' : ''}`;
        itemDiv.setAttribute('data-category', item.category);
        
        itemDiv.innerHTML = `
            <a href="product-details.html?category=${item.category}&id=${item.id}" style="text-decoration: none; color: inherit; display: block;">
                <div class="product-item-image">
                    <span style="font-size: 2rem;">${item.emoji}</span>
                </div>
                <h4>${item.name}</h4>
                <div class="price">${item.price}</div>
                <div class="volume">${item.volume}</div>
                <div class="description">${item.description}</div>
            </a>
        `;
        
        grid.appendChild(itemDiv);
    });
    
    container.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function hideAllProducts() {
    document.getElementById('allProductsContainer').style.display = 'none';
    document.querySelector('.products-grid').style.display = 'grid';
    document.getElementById('products').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function showCategoryProducts(category) {
    showAllProducts();
    setTimeout(() => {
        filterProducts(category);
    }, 300);
}

function filterProducts(category) {
    const items = document.querySelectorAll('.main-product-item');
    const buttons = document.querySelectorAll('.filter-btn');
    
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    items.forEach(item => {
        if (category === 'all' || item.getAttribute('data-category') === category) {
            item.style.display = 'block';
        } else {
            item.style.display = 'none';
        }
    });
}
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
/* ===================================
   ANNOUNCEMENTS
   ================================== */

function loadAnnouncements() {
    const posts = JSON.parse(localStorage.getItem('adminPosts')) || [];
    const container = document.getElementById('announcementsGrid');
    const emptyState = document.getElementById('emptyState');
    
    if (posts.length === 0) {
        container.style.display = 'none';
        emptyState.style.display = 'block';
        return;
    }

    container.style.display = 'grid';
    emptyState.style.display = 'none';

    const announcementsHTML = posts.map(post => {
        const date = new Date(post.dateCreated).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        const typeLabel = post.type === 'announcement' ? 'Announcement' : 'News';

        return `
            <div class="announcement-card ${post.type}" data-type="${post.type}">
                <div class="announcement-header">
                    <span class="announcement-type">${typeLabel}</span>
                    <span class="announcement-date">${date}</span>
                </div>
                <h3 class="announcement-title">${post.title}</h3>
                <div class="announcement-category">${post.category || 'General'}</div>
                <div class="announcement-content">${post.content}</div>
            </div>
        `;
    }).join('');

    container.innerHTML = announcementsHTML;
}

function filterAnnouncements(type) {
    const cards = document.querySelectorAll('.announcement-card');
    const tabs = document.querySelectorAll('.announcement-tab');

    tabs.forEach(tab => tab.classList.remove('active'));
    event.target.classList.add('active');

    cards.forEach(card => {
        if (type === 'all' || card.dataset.type === type) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
}

// Refresh announcements every 30 seconds
if (document.getElementById('announcementsGrid')) {
    setInterval(loadAnnouncements, 30000);
}

/* ===================================
   FORM HANDLERS
   ================================== */

function setupFormHandler() {
    // Contact form
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const data = Object.fromEntries(formData);
            
            if (validateForm(data)) {
                showNotification('Thank you! We will get back to you soon.', 'success');
                this.reset();
            } else {
                showNotification('Please fill in all required fields correctly.', 'error');
            }
        });
    }

    // Newsletter form
    const newsletterForm = document.getElementById('newsletterForm');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const email = this.querySelector('input[type="email"]').value;
            if (email) {
                showNotification('Thank you for subscribing!', 'success');
                this.reset();
            }
        });
    }
}

function validateForm(data) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return data.name && data.email && emailRegex.test(data.email) && data.subject && data.message;
}

function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    
    const colors = {
        success: 'background: linear-gradient(135deg, #28a745, #20c997); color: white;',
        error: 'background: linear-gradient(135deg, #cc525eff, #c82333); color: white;'
    };

    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        ${colors[type]}
        padding: 1rem 2rem;
        border-radius: 10px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.2);
        z-index: 10000;
        animation: slideIn 0.3s ease;
        max-width: 400px;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

console.log('Tashi Beverages Website Initialized');