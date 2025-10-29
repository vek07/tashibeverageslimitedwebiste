/* ===================================
   ADMIN DASHBOARD JAVASCRIPT
   Tashi Beverages Admin Panel
   ================================== */

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    checkAdminAuth();
    initializeDashboard();
});

// Check authentication
function checkAdminAuth() {
    const adminUser = JSON.parse(sessionStorage.getItem('adminUser'));
    
    if (!adminUser) {
        window.location.href = 'admin-login.html';
        return;
    }

    // Update UI
    document.getElementById('userRole').textContent = adminUser.role === 'hr' ? 'Human Resources' : 'General Manager';
    document.getElementById('userName').textContent = `Logged in as: ${adminUser.username}`;

    // Hide news tab for HR
    const newsTab = document.getElementById('newsTab');
    if (adminUser.role === 'hr') {
        newsTab.style.display = 'none';
    }

    return adminUser;
}

// Initialize dashboard
function initializeDashboard() {
    loadStatistics();
    loadPosts();
    setupForms();
}

// Setup forms
function setupForms() {
    document.getElementById('announcementForm').addEventListener('submit', function(e) {
        e.preventDefault();
        publishAnnouncement();
    });

    document.getElementById('newsForm').addEventListener('submit', function(e) {
        e.preventDefault();
        publishNews();
    });
}

// Publish announcement
function publishAnnouncement() {
    const adminUser = JSON.parse(sessionStorage.getItem('adminUser'));
    
    const announcement = {
        id: Date.now(),
        type: 'announcement',
        title: document.getElementById('annTitle').value,
        content: document.getElementById('annContent').value,
        priority: document.getElementById('annPriority').value,
        category: document.getElementById('annCategory').value,
        expiry: document.getElementById('annExpiry').value,
        author: adminUser.username,
        role: adminUser.role,
        dateCreated: new Date().toISOString(),
        status: 'published'
    };

    const posts = JSON.parse(localStorage.getItem('adminPosts')) || [];
    posts.unshift(announcement);
    localStorage.setItem('adminPosts', JSON.stringify(posts));

    showNotification('Announcement published successfully!', 'success');
    document.getElementById('announcementForm').reset();
    
    loadPosts();
    loadStatistics();
}

// Publish news
function publishNews() {
    const adminUser = JSON.parse(sessionStorage.getItem('adminUser'));
    
    if (adminUser.role !== 'gm') {
        showNotification('Only General Manager can publish news articles.', 'error');
        return;
    }

    const news = {
        id: Date.now(),
        type: 'news',
        title: document.getElementById('newsTitle').value,
        content: document.getElementById('newsContent').value,
        category: document.getElementById('newsCategory').value,
        author: document.getElementById('newsAuthor').value,
        publishedBy: adminUser.username,
        role: adminUser.role,
        dateCreated: new Date().toISOString(),
        status: 'published'
    };

    const posts = JSON.parse(localStorage.getItem('adminPosts')) || [];
    posts.unshift(news);
    localStorage.setItem('adminPosts', JSON.stringify(posts));

    showNotification('News article published successfully!', 'success');
    document.getElementById('newsForm').reset();
    
    loadPosts();
    loadStatistics();
}

// Load statistics
function loadStatistics() {
    const posts = JSON.parse(localStorage.getItem('adminPosts')) || [];
    
    const announcements = posts.filter(p => p.type === 'announcement').length;
    const news = posts.filter(p => p.type === 'news').length;
    
    const today = new Date().toDateString();
    const todayPosts = posts.filter(p => new Date(p.dateCreated).toDateString() === today).length;
    
    document.getElementById('totalAnnouncements').textContent = announcements;
    document.getElementById('totalNews').textContent = news;
    document.getElementById('todayPosts').textContent = todayPosts;
}

// Load and display posts
function loadPosts() {
    const posts = JSON.parse(localStorage.getItem('adminPosts')) || [];
    const postsContainer = document.getElementById('postsList');
    
    if (posts.length === 0) {
        postsContainer.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">No posts yet. Create your first announcement or news article!</p>';
        return;
    }

    const postsHTML = posts.map(post => {
        const date = new Date(post.dateCreated).toLocaleDateString();
        const time = new Date(post.dateCreated).toLocaleTimeString();
        
        let priorityBadge = '';
        if (post.type === 'announcement' && post.priority) {
            const priorityColors = {
                high: 'background: #dc3545; color: white;',
                medium: 'background: #ffc107; color: #333;',
                low: 'background: #28a745; color: white;'
            };
            priorityBadge = `<span style="${priorityColors[post.priority]} padding: 0.2rem 0.5rem; border-radius: 10px; font-size: 0.7rem; font-weight: 500;">${post.priority.toUpperCase()}</span>`;
        }

        return `
            <div class="post-item">
                <div class="post-header">
                    <div>
                        <div class="post-title">${post.title} ${priorityBadge}</div>
                        <div class="post-meta">
                            ${post.type.toUpperCase()} â€¢ ${post.category} â€¢ By ${post.author || post.publishedBy} â€¢ ${date} at ${time}
                        </div>
                    </div>
                    <div class="post-actions">
                        <button class="action-btn edit-btn" onclick="editPost(${post.id})">Edit</button>
                        <button class="action-btn delete-btn" onclick="deletePost(${post.id})">Delete</button>
                    </div>
                </div>
                <div class="post-content">
                    ${post.content.substring(0, 200)}${post.content.length > 200 ? '...' : ''}
                </div>
            </div>
        `;
    }).join('');

    postsContainer.innerHTML = postsHTML;
}

// Edit post
function editPost(postId) {
    const posts = JSON.parse(localStorage.getItem('adminPosts')) || [];
    const post = posts.find(p => p.id === postId);
    
    if (!post) return;

    if (post.type === 'announcement') {
        showTab('announcements');
        document.getElementById('annTitle').value = post.title;
        document.getElementById('annContent').value = post.content;
        document.getElementById('annPriority').value = post.priority;
        document.getElementById('annCategory').value = post.category;
        document.getElementById('annExpiry').value = post.expiry || '';
    } else if (post.type === 'news') {
        showTab('news');
        document.getElementById('newsTitle').value = post.title;
        document.getElementById('newsContent').value = post.content;
        document.getElementById('newsCategory').value = post.category;
        document.getElementById('newsAuthor').value = post.author;
    }

    deletePost(postId, true);
    showNotification('Post loaded for editing. Make changes and publish again.', 'info');
}

// Delete post
function deletePost(postId, silent = false) {
    if (!silent && !confirm('Are you sure you want to delete this post?')) {
        return;
    }

    let posts = JSON.parse(localStorage.getItem('adminPosts')) || [];
    posts = posts.filter(p => p.id !== postId);
    localStorage.setItem('adminPosts', JSON.stringify(posts));

    if (!silent) {
        showNotification('Post deleted successfully!', 'success');
    }
    
    loadPosts();
    loadStatistics();
}

// Show/hide tabs
function showTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');
}

// Show notification
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    
    const colors = {
        success: 'background: linear-gradient(135deg, #28a745, #20c997); color: white;',
        error: 'background: linear-gradient(135deg, #dc3545, #c82333); color: white;',
        info: 'background: linear-gradient(135deg, #17a2b8, #138496); color: white;'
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
        animation: slideInRight 0.3s ease;
        max-width: 400px;
        font-weight: 500;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        sessionStorage.removeItem('adminUser');
        window.location.href = 'admin-login.html';
    }
}

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Export data (for backup)
function exportData() {
    const posts = JSON.parse(localStorage.getItem('adminPosts')) || [];
    const dataStr = JSON.stringify(posts, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = `tashi-beverages-posts-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    
    showNotification('Data exported successfully!', 'success');
}

// Clear all data
function clearAllData() {
    if (confirm('âš ï¸ WARNING: This will delete ALL posts. This action cannot be undone. Are you sure?')) {
        if (confirm('Final confirmation: Delete everything?')) {
            localStorage.removeItem('adminPosts');
            loadPosts();
            loadStatistics();
            showNotification('All data cleared successfully!', 'success');
        }
    }
}

// Log initialization
console.log('Admin Dashboard Initialized ✓');