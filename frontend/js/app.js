const state = {
    token: localStorage.getItem('token'),
    user: null,
    view: 'login', // Default to login for professional start-up
    roles: ['ADMIN', 'MANAGER', 'STAFF'],
    filters: {
        inventory: { search: '', categoryId: '' },
        movements: { search: '', startDate: '', endDate: '' },
        sales: { search: '', startDate: '', endDate: '' },
        purchases: { search: '', startDate: '', endDate: '' }
    },
    data: {
        inventory: [],
        categories: [],
        parties: []
    }
};

// API Base URL
// API Base URL
const API_URL = 'http://localhost:8080/api';

// Reusable API request helper
async function apiRequest(endpoint, options = {}) {
    const url = `${API_URL}${endpoint}`;
    const headers = {
        ...options.headers
    };

    if (!(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
    }

    if (state.token && !endpoint.includes('/auth/login') && !endpoint.includes('/auth/signup')) {
        headers['Authorization'] = `Bearer ${state.token}`;
    }

    console.log(`Attempting to fetch: ${url}`);

    try {
        const response = await fetch(url, { ...options, headers });

        if (response.status === 401) {
            if (endpoint.includes('/auth/login')) {
                throw new Error('Invalid username or password');
            }
            handleLogout();
            throw new Error('Unauthorized - please login again');
        }

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            const errorMessage = errorData.message || errorData.error || `HTTP ${response.status}: ${response.statusText}`;
            console.error(`API Error Details:`, {
                url,
                status: response.status,
                statusText: response.statusText,
                errorData
            });
            throw new Error(errorMessage);
        }

        return response.json();
    } catch (error) {
        console.error(`Fetch error for ${url}:`, error);
        if (error.name === 'TypeError') {
            throw new Error(`Connection Error: I cannot connect to the backend at ${url}. \n\nPlease make sure your Spring Boot application is running in your IDE or terminal. \n\nIf it IS running, check for any "Spring Boot" error messages in your IDE console.`);
        }
        throw error;
    }
}

// DOM Elements
const app = document.getElementById('app');

// Toast Notification System
function showToast(message, type = 'success') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let icon = 'check-circle';
    if (type === 'error') icon = 'alert-circle';
    if (type === 'warning') icon = 'alert-triangle';

    toast.innerHTML = `
        <i data-lucide="${icon}" class="toast-icon"></i>
        <div class="toast-content">${message}</div>
    `;

    container.appendChild(toast);
    lucide.createIcons();

    // Show with slight delay for transition
    setTimeout(() => toast.classList.add('show'), 10);

    // Remove after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function showConfirm(title, message) {
    return new Promise((resolve) => {
        const modal = document.createElement('div');
        modal.id = 'modal-overlay';
        modal.className = 'modal-overlay';
        modal.innerHTML = `
            <div class="modal-content confirm-modal">
                <div class="confirm-icon">
                    <i data-lucide="alert-triangle"></i>
                </div>
                <h2>${title}</h2>
                <p>${message}</p>
                <div class="form-actions" style="margin-top: 2rem;">
                    <button type="button" class="btn-secondary" id="confirm-cancel">Cancel</button>
                    <button type="button" class="btn-danger" id="confirm-proceed">Delete Permanently</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        lucide.createIcons();

        document.getElementById('confirm-cancel').onclick = () => {
            modal.remove();
            resolve(false);
        };
        document.getElementById('confirm-proceed').onclick = () => {
            modal.remove();
            resolve(true);
        };
    });
}

// Router / View Switcher
function navigate(view) {
    state.view = view;
    render();
}

function updateFilter(view, key, value) {
    state.filters[view][key] = value;
    if (view === 'inventory') fetchInventory();
    if (view === 'movements') fetchMovements();
    if (view === 'sales') fetchSales();
    if (view === 'purchases') fetchPurchases();
}

function resetFilters(view) {
    Object.keys(state.filters[view]).forEach(key => state.filters[view][key] = '');
    render();
}

// Rendering Logic
function render() {
    if (state.view === 'home') {
        renderHome();
    } else if (state.view === 'login') {
        renderLogin();
    } else if (state.view === 'signup') {
        renderSignup();
    } else if (state.view === 'dashboard') {
        renderDashboard();
    } else if (state.view === 'inventory') {
        renderInventory();
    } else if (state.view === 'sales') {
        renderSales();
    } else if (state.view === 'purchases') {
        renderPurchases();
    } else if (state.view === 'parties') {
        renderParties();
    } else if (state.view === 'categories') {
        renderCategories();
    } else if (state.view === 'movements') {
        renderMovements();
    } else if (state.view === 'reports') {
        renderReports();
    } else if (state.view === 'settings') {
        renderSettings();
    }
    lucide.createIcons();
}

function renderHome() {
    app.innerHTML = `
        <header class="navbar">
            <div class="logo">
                <i data-lucide="package"></i>
                <span>WMS Pro</span>
            </div>
            <nav>
                ${state.token ?
            `<button onclick="navigate('dashboard')" class="btn-primary">Dashboard</button>` :
            `<button onclick="navigate('login')" class="btn-primary">Login</button>`
        }
            </nav>
        </header>

        <main class="hero">
            <h1>Streamline Your Warehouse Operations</h1>
            <p>Real-time tracking, inventory management, and seamless logistics.</p>
            <div class="stats-grid">
                <div class="stat-card">
                    <i data-lucide="box"></i>
                    <h3>Inventory</h3>
                    <p>Track stock levels in real-time.</p>
                </div>
                <div class="stat-card">
                    <i data-lucide="truck"></i>
                    <h3>Shipments</h3>
                    <p>Manage inward and outward goods.</p>
                </div>
                <div class="stat-card">
                    <i data-lucide="bar-chart-3"></i>
                    <h3>Analytics</h3>
                    <p>Get insights into your operations.</p>
                </div>
            </div>
        </main>
    `;
}

function renderLogin() {
    app.innerHTML = `
        <div class="auth-page-wrapper">
            ${renderAuthVisualSide('Welcome Back')}
            <div class="auth-form-side">
                <div class="auth-glass-card">
                    <h2>Welcome Back</h2>
                    <p>Login to your WMS account</p>
                    <form id="login-form">
                        <div class="form-group">
                            <label>Username</label>
                            <input type="text" id="username" required placeholder="Enter username">
                        </div>
                        <div class="form-group password-group">
                            <label>Password</label>
                            <div class="input-with-icon">
                                <input type="password" id="password" required placeholder="Enter password">
                                <button type="button" class="password-toggle" onclick="togglePassword('password')">
                                    <i data-lucide="eye" id="password-eye"></i>
                                </button>
                            </div>
                        </div>
                        <button type="submit" class="btn-primary full-width">Sign In</button>
                        <p class="auth-footer">Don't have an account? <span onclick="navigate('signup')">Create one now</span></p>
                    </form>
                </div>
            </div>
        </div>
    `;

    document.getElementById('login-form').onsubmit = handleLogin;
    lucide.createIcons();
}

function renderSignup() {
    app.innerHTML = `
        <div class="auth-page-wrapper">
            ${renderAuthVisualSide('Create Account')}
            <div class="auth-form-side">
                <div class="auth-glass-card" style="max-width: 540px; padding: 2.5rem;">
                    <h2>Create Account</h2>
                    <p>Join the WMS Pro community</p>
                    <form id="signup-form">
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                            <div class="form-group">
                                <label>First Name</label>
                                <input type="text" id="signup-firstname" required placeholder="John">
                            </div>
                            <div class="form-group">
                                <label>Last Name</label>
                                <input type="text" id="signup-lastname" required placeholder="Doe">
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Phone Number</label>
                            <input type="tel" id="signup-phone" required placeholder="Enter phone" maxlength="10" oninput="this.value = this.value.replace(/[^0-9]/g, '')">
                        </div>
                        <div class="form-group">
                            <label>Username</label>
                            <input type="text" id="signup-username" required placeholder="Choose username">
                        </div>
                        <div class="form-group">
                            <label>Email</label>
                            <input type="email" id="signup-email" required placeholder="name@company.com">
                        </div>
                        <div class="form-group password-group">
                            <label>Password</label>
                            <div class="input-with-icon">
                                <input type="password" id="signup-password" required placeholder="••••••••">
                                <button type="button" class="password-toggle" onclick="togglePassword('signup-password')">
                                    <i data-lucide="eye" id="signup-password-eye"></i>
                                </button>
                            </div>
                        </div>
                        <div class="form-group">
                            <label>Role</label>
                            <select id="signup-role">
                                <option value="STAFF">Staff Member</option>
                                <option value="ADMIN">System Admin</option>
                            </select>
                        </div>
                        <button type="submit" class="btn-primary full-width">Get Started</button>
                        <p class="auth-footer">Already have an account? <span onclick="navigate('login')">Sign in instead</span></p>
                    </form>
                </div>
            </div>
        </div>
    `;

    document.getElementById('signup-form').onsubmit = handleSignup;
    lucide.createIcons();
}

function renderAuthVisualSide(title) {
    return `
        <div class="auth-visual-side">
            <div class="brand-badge">
                <i data-lucide="package"></i>
                <span>WMS Pro</span>
            </div>
            <h1>The Next Generation of <span style="color: var(--primary)">Warehouse</span> Intelligence.</h1>
            <p>Optimize inventory, track shipments, and gain real-time insights with the world's most intuitive warehouse management system.</p>
            
            <div class="features-list">
                <div class="feature-item">
                    <i data-lucide="shield-check"></i>
                    <span>Enterprise Security</span>
                </div>
                <div class="feature-item">
                    <i data-lucide="zap"></i>
                    <span>Real-time Sync</span>
                </div>
                <div class="feature-item">
                    <i data-lucide="bar-chart-3"></i>
                    <span>Advanced Analytics</span>
                </div>
                <div class="feature-item">
                    <i data-lucide="globe"></i>
                    <span>Global Access</span>
                </div>
            </div>
        </div>
    `;
}

// Auth Handlers
async function handleLogin(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;

    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    try {
        btn.innerHTML = '<div class="loader-spinner"></div>';
        btn.disabled = true;

        const data = await apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });

        state.token = data.token;
        localStorage.setItem('token', data.token);
        showToast('Welcome back to WMS Pro!');
        navigate('dashboard');
    } catch (err) {
        btn.innerHTML = originalText;
        btn.disabled = false;
        console.error(err);
        showToast(err.message || 'Login failed. Please check your credentials.', 'error');
    }
}

// Auth Helpers
function togglePassword(inputId) {
    const input = document.getElementById(inputId);
    const eyeIcon = document.getElementById(`${inputId}-eye`);
    if (input.type === 'password') {
        input.type = 'text';
        eyeIcon.setAttribute('data-lucide', 'eye-off');
    } else {
        input.type = 'password';
        eyeIcon.setAttribute('data-lucide', 'eye');
    }
    lucide.createIcons();
}

async function handleSignup(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;

    const firstName = document.getElementById('signup-firstname').value;
    const lastName = document.getElementById('signup-lastname').value;
    const phoneNumber = document.getElementById('signup-phone').value;
    const username = document.getElementById('signup-username').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    const role = document.getElementById('signup-role').value;

    try {
        btn.innerHTML = '<div class="loader-spinner" style="border-top-color: white;"></div>';
        btn.disabled = true;

        const data = await apiRequest('/auth/signup', {
            method: 'POST',
            body: JSON.stringify({ firstName, lastName, phoneNumber, username, email, password, role })
        });

        state.token = data.token;
        localStorage.setItem('token', data.token);
        alert('Account created successfully!');
        showToast('Account created successfully!');
        navigate('dashboard');
    } catch (err) {
        btn.innerHTML = originalText;
        btn.disabled = false;
        console.error(err);
        showToast(err.message || 'Signup failed. Please try again.', 'error');
    }
}

// Initial Render
render();

function renderDashboard() {
    state.view = 'dashboard';
    app.innerHTML = `
        <div class="dashboard-container">
            ${renderSidebar()}
            <main class="main-content">
                <header class="top-bar">
                    <div>
                        <h2>Dashboard Overview</h2>
                        <div style="display:flex; align-items:center; gap:0.5rem;">
                            <span class="status-pulse"></span>
                            <p class="text-muted" style="margin:0;">Live System Overview</p>
                        </div>
                    </div>
                    <div class="actions">
                        <button class="btn-secondary" onclick="fetchDashboardStats()"><i data-lucide="refresh-cw"></i> Refresh</button>
                    </div>
                </header>

                <!-- Quick Actions Bar -->
                <div class="quick-actions-bar">
                    <div class="action-card primary" onclick="showNewSaleModal()">
                        <div class="icon-box"><i data-lucide="shopping-cart"></i></div>
                        <div class="info">
                            <h4>New Sale</h4>
                            <p>Generate bill now</p>
                        </div>
                    </div>
                    <div class="action-card success" onclick="showAddProductModal()">
                        <div class="icon-box"><i data-lucide="package-plus"></i></div>
                        <div class="info">
                            <h4>Add Stock</h4>
                            <p>New inventory arrival</p>
                        </div>
                    </div>
                    <div class="action-card warning" onclick="navigate('movements')">
                        <div class="icon-box"><i data-lucide="truck"></i></div>
                        <div class="info">
                            <h4>Transfer</h4>
                            <p>Move stock items</p>
                        </div>
                    </div>
                </div>

                <div class="stats-grid">
                    <div class="stat-card sales">
                        <div class="stat-icon-wrapper"><i data-lucide="trending-up"></i></div>
                        <span class="label">Total Sales</span>
                        <div class="value" id="dashboard-total-sales">₹0</div>
                        <div class="trend up"><i data-lucide="arrow-up-right"></i> 12% <span class="text-muted" style="font-weight:400; font-size: 0.75rem; margin-left: 4px;">Than last month</span></div>
                    </div>
                    <div class="stat-card expense">
                        <div class="stat-icon-wrapper"><i data-lucide="file-text"></i></div>
                        <span class="label">Total Stock Value</span>
                        <div class="value" id="dashboard-stock-value">₹0</div>
                        <div class="trend up"><i data-lucide="arrow-up-right"></i> 8% <span class="text-muted" style="font-weight:400; font-size: 0.75rem; margin-left: 4px;">inventory growth</span></div>
                    </div>
                    <div class="stat-card sent">
                        <div class="stat-icon-wrapper"><i data-lucide="shopping-cart"></i></div>
                        <span class="label">Pending Orders</span>
                        <div class="value" id="pending-orders-count">0</div>
                        <div class="trend up"><i data-lucide="arrow-up-right"></i> 32% <span class="text-muted" style="font-weight:400; font-size: 0.75rem; margin-left: 4px;">New requests</span></div>
                    </div>
                    <div class="stat-card received">
                        <div class="stat-icon-wrapper"><i data-lucide="layers"></i></div>
                        <span class="label">Categories</span>
                        <div class="value" id="total-categories-count">0</div>
                        <div class="trend down"><i data-lucide="arrow-down-right"></i> 3% <span class="text-muted" style="font-weight:400; font-size: 0.75rem; margin-left: 4px;">Item consolidation</span></div>
                    </div>
                </div>

                <div class="grid-2" style="display:grid; grid-template-columns: 2fr 1fr; gap: 2rem; margin-top: 2rem;">
                    <div class="card">
                        <h3>Inventory Distribution</h3>
                        <div style="height: 350px;">
                            <canvas id="productsChart"></canvas>
                        </div>
                    </div>
                    
                    <div class="card">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 1.5rem;">
                            <h3>Recent Activity</h3>
                            <i data-lucide="more-vertical" class="text-muted" style="cursor:pointer;"></i>
                        </div>
                        <div id="dashboard-activity-timeline" class="activity-timeline">
                            <p class="text-muted">Loading activity...</p>
                        </div>
                    </div>
                </div>

                <div class="card" style="margin-top: 2rem;">
                    <div style="display:flex; justify-content: space-between; align-items: center; margin-bottom: 1.5rem;">
                        <h3>Stock Levels by Product</h3>
                        <button class="btn-secondary btn-sm" onclick="navigate('inventory')">View All</button>
                    </div>
                    <div style="height: 300px;">
                        <canvas id="dashboardStockChart"></canvas>
                    </div>
                </div>
            </main>
        </div>
    `;
    fetchDashboardStats();
}

function renderParties() {
    app.innerHTML = `
        <div class="dashboard-container">
            ${renderSidebar()}
            <main class="main-content">
                <header class="top-bar">
                    <div>
                        <h2>Parties Management</h2>
                        <p class="text-muted">Manage your Customers and Suppliers</p>
                    </div>
                    <div class="actions">
                        <button class="btn-primary" onclick="showAddPartyModal()">+ Add Party</button>
                    </div>
                </header>

                <div class="card">
                    <div class="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Type</th>
                                    <th>Email</th>
                                    <th>Phone</th>
                                    <th>Tax Number</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="parties-table-body">
                                <tr><td colspan="6">Loading parties...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    `;
    fetchParties();
}

async function fetchParties() {
    try {
        const parties = await apiRequest('/parties');
        state.data.parties = parties; // Store for modal access
        const tbody = document.getElementById('parties-table-body');
        if (!tbody) return;

        if (parties.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No parties found. Add your first customer or supplier!</td></tr>';
            return;
        }

        tbody.innerHTML = parties.map(p => `
            <tr>
                <td>
                    <div style="display:flex; align-items:center; gap:0.75rem;">
                        <div class="stat-icon-wrapper" style="width:32px; height:32px; margin:0; font-size: 0.75rem; background:#f1f5f9;">
                            <i data-lucide="${p.type === 'CUSTOMER' ? 'user' : 'truck'}" style="width:16px;"></i>
                        </div>
                        <span style="font-weight:600;">${p.name}</span>
                    </div>
                </td>
                <td><span class="badge ${p.type === 'CUSTOMER' ? 'processing' : 'pending'}">${p.type}</span></td>
                <td class="text-muted">${p.email || 'N/A'}</td>
                <td>${p.phone || 'N/A'}</td>
                <td><code style="background:#f1f5f9; padding:2px 4px; border-radius:4px;">${p.taxNumber || 'N/A'}</code></td>
                <td>
                    <div class="actions">
                        <button class="btn-secondary btn-sm" onclick="showEditPartyModal(${p.id})">
                            <i data-lucide="edit" style="width:14px;"></i>
                        </button>
                        <button class="btn-secondary btn-sm" onclick="handleDeleteParty(${p.id})">
                            <i data-lucide="trash-2" style="width:14px; color: #ef4444;"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
        lucide.createIcons();
    } catch (err) {
        console.error('Error fetching parties:', err);
    }
}

function showAddPartyModal() {
    const modal = document.createElement('div');
    modal.id = 'modal-overlay';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <h2>Add New Party</h2>
            <form id="add-party-form">
                <div class="form-group">
                    <label>Party Name</label>
                    <input type="text" id="party-name" required placeholder="Business or Person Name">
                </div>
                <div class="form-group">
                    <label>Type</label>
                    <select id="party-type" required>
                        <option value="CUSTOMER">Customer</option>
                        <option value="SUPPLIER">Supplier</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" id="party-email" placeholder="email@example.com">
                </div>
                <div class="form-group">
                    <label>Phone</label>
                    <input type="text" id="party-phone" placeholder="Phone number">
                </div>
                <div class="form-group">
                    <label>Tax Number (GST/PAN)</label>
                    <input type="text" id="party-tax" placeholder="Tax Identification">
                </div>
                <div class="form-group">
                    <label>Address</label>
                    <input type="text" id="party-address" placeholder="Full Address">
                </div>
                <div class="form-actions">
                    <button type="button" class="btn-secondary" onclick="hideModal()">Cancel</button>
                    <button type="submit" class="btn-primary">Save Party</button>
                </div>
            </form>
        </div>
    `;
    document.body.appendChild(modal);
    document.getElementById('add-party-form').onsubmit = handleAddParty;
}

async function handleAddParty(e) {
    e.preventDefault();
    const name = document.getElementById('party-name').value;
    const type = document.getElementById('party-type').value;
    const email = document.getElementById('party-email').value;
    const phone = document.getElementById('party-phone').value;
    const taxNumber = document.getElementById('party-tax').value;
    const address = document.getElementById('party-address').value;

    try {
        await apiRequest('/parties', {
            method: 'POST',
            body: JSON.stringify({ name, type, email, phone, taxNumber, address })
        });
        showToast('Party added successfully!');
        hideModal();
        fetchParties();
    } catch (err) {
        showToast(err.message || 'Failed to add party', 'error');
    }
}

async function handleDeleteParty(id) {
    const confirmed = await showConfirm('Delete Party', 'This action cannot be undone. Are you sure you want to delete this party?');
    if (!confirmed) return;
    try {
        await apiRequest(`/parties/${id}`, { method: 'DELETE' });
        showToast('Party deleted successfully');
        fetchParties();
    } catch (err) {
        showToast(err.message || 'Failed to delete party', 'error');
    }
}

function showEditPartyModal(id) {
    const party = state.data.parties.find(p => p.id === id);
    if (!party) {
        showToast('Error: Party not found', 'error');
        return;
    }

    const modal = document.createElement('div');
    modal.id = 'modal-overlay';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <h2>Edit Party</h2>
            <form id="edit-party-form">
                <div class="form-group">
                    <label>Party Name</label>
                    <input type="text" id="edit-party-name" required value="${party.name.replace(/"/g, '&quot;')}" placeholder="Business or Person Name">
                </div>
                <div class="form-group">
                    <label>Type</label>
                    <select id="edit-party-type" required>
                        <option value="CUSTOMER" ${party.type === 'CUSTOMER' ? 'selected' : ''}>Customer</option>
                        <option value="SUPPLIER" ${party.type === 'SUPPLIER' ? 'selected' : ''}>Supplier</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" id="edit-party-email" value="${party.email || ''}" placeholder="email@example.com">
                </div>
                <div class="form-group">
                    <label>Phone</label>
                    <input type="text" id="edit-party-phone" value="${party.phone || ''}" placeholder="Phone number">
                </div>
                <div class="form-group">
                    <label>Tax Number (GST/PAN)</label>
                    <input type="text" id="edit-party-tax" value="${party.taxNumber || ''}" placeholder="Tax Identification">
                </div>
                <div class="form-group">
                    <label>Address</label>
                    <input type="text" id="edit-party-address" value="${party.address || ''}" placeholder="Full Address">
                </div>
                <div class="form-actions">
                    <button type="button" class="btn-secondary" onclick="hideModal()">Cancel</button>
                    <button type="submit" class="btn-primary">Update Party</button>
                </div>
            </form>
        </div>
    `;
    document.body.appendChild(modal);
    document.getElementById('edit-party-form').onsubmit = (e) => handleEditParty(e, id);
}

async function handleEditParty(e, id) {
    e.preventDefault();
    const name = document.getElementById('edit-party-name').value;
    const type = document.getElementById('edit-party-type').value;
    const email = document.getElementById('edit-party-email').value;
    const phone = document.getElementById('edit-party-phone').value;
    const taxNumber = document.getElementById('edit-party-tax').value;
    const address = document.getElementById('edit-party-address').value;
    try {
        await apiRequest(`/parties/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ name, type, email, phone, taxNumber, address })
        });
        showToast('Party updated successfully!');
        hideModal();
        fetchParties();
    } catch (err) {
        showToast(err.message || 'Failed to update party.', 'error');
    }
}

function renderSidebar() {
    const menuItems = [
        { view: 'dashboard', icon: 'layout-dashboard', label: 'Dashboard' },
        { view: 'parties', icon: 'users', label: 'Parties' },
        { view: 'inventory', icon: 'package-check', label: 'Product Manager' },
        { view: 'sales', icon: 'trending-up', label: 'Sales' },
        { view: 'purchases', icon: 'shopping-bag', label: 'Purchases' },
        { view: 'categories', icon: 'layers', label: 'Categories' },
        { view: 'movements', icon: 'truck', label: 'Stock Transfer' },
        { view: 'orders', icon: 'shopping-cart', label: 'Online Orders' },
        { view: 'reports', icon: 'bar-chart-2', label: 'Sales Reports' },
        { view: 'settings', icon: 'settings', label: 'Settings' }
    ];

    return `
        <aside class="sidebar">
            <div class="logo">
                <i data-lucide="box"></i>
                <span>WMS Pro</span>
            </div>
            <ul class="nav-links">
                ${menuItems.map(item => `
                    <li onclick="navigate('${item.view}')" class="${state.view === item.view ? 'active' : ''}">
                        <div class="nav-item-content">
                            <i data-lucide="${item.icon}"></i> ${item.label}
                        </div>
                        <i data-lucide="chevron-right" class="chevron"></i>
                    </li>
                `).join('')}
                <li onclick="handleLogout()" style="margin-top: 2rem; color: #f87171;">
                    <div class="nav-item-content">
                        <i data-lucide="log-out"></i> Logout
                    </div>
                </li>
            </ul>
        </aside>
    `;
}

async function fetchDashboardStats() {
    try {
        const [products, orders, categories] = await Promise.all([
            apiRequest('/inventory').catch(() => []),
            apiRequest('/orders').catch(() => []),
            apiRequest('/categories').catch(() => [])
        ]);

        const orderEl = document.getElementById('pending-orders-count');
        const catEl = document.getElementById('total-categories-count');
        const timelineEl = document.getElementById('dashboard-activity-timeline');
        const stockValEl = document.getElementById('dashboard-stock-value');
        const salesValEl = document.getElementById('dashboard-total-sales');

        if (orderEl) orderEl.innerText = orders.filter(o => o.status === 'PENDING').length;
        if (catEl) catEl.innerText = categories.length;

        const totalStockValue = products.reduce((acc, p) => acc + (p.quantity * (p.purchasePrice || 0)), 0);
        if (stockValEl) stockValEl.innerText = `₹${totalStockValue.toLocaleString('en-IN')}`;

        const totalSales = orders.filter(o => o.type === 'SALE').reduce((acc, o) => acc + (o.totalAmount || 0), 0);
        if (salesValEl) salesValEl.innerText = `₹${totalSales.toLocaleString('en-IN')}`;

        // Create Interwoven Activity Feed
        if (timelineEl) {
            const activities = [];

            // Add Recent Products
            products.slice(-3).forEach(p => {
                activities.push({
                    type: 'product',
                    title: 'New Product Added',
                    desc: `${p.name} (SKU: ${p.sku})`,
                    time: p.createdAt || new Date(),
                    icon: 'package-plus',
                    iconClass: 'success'
                });
            });

            // Add Recent Orders
            orders.slice(-4).forEach(o => {
                const isSale = o.type === 'SALE';
                activities.push({
                    type: 'order',
                    title: isSale ? 'Sale Completed' : 'Purchase Recorded',
                    desc: `${isSale ? 'Sold to' : 'Bought from'} ${o.party ? o.party.name : 'Customer'}`,
                    time: o.createdAt,
                    icon: isSale ? 'shopping-cart' : 'shopping-bag',
                    iconClass: isSale ? 'primary' : 'warning'
                });
            });

            // Sort by time descending
            activities.sort((a, b) => new Date(b.time) - new Date(a.time));

            timelineEl.innerHTML = activities.slice(0, 5).map(act => `
                <div class="activity-item">
                    <div class="activity-dot">
                        <i data-lucide="${act.icon}"></i>
                    </div>
                    <div class="activity-content">
                        <div class="activity-time">${new Date(act.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Today</div>
                        <div class="activity-title">${act.title}</div>
                        <div class="activity-desc">${act.desc}</div>
                    </div>
                </div>
            `).join('') || '<p class="text-muted">No recent activity found.</p>';
        }

        renderProductsChart(products);
        renderDashboardStockChart(products);
        lucide.createIcons();
    } catch (err) {
        console.error('General error in fetchDashboardStats:', err);
    }
}

function renderDashboardStockChart(products) {
    const ctx = document.getElementById('dashboardStockChart');
    if (!ctx) return;

    const data = products.slice(0, 7);
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.map(p => p.name),
            datasets: [{
                label: 'Stock Quantity',
                data: data.map(p => p.quantity),
                backgroundColor: '#3b82f6',
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, grid: { display: false } },
                x: { grid: { display: false } }
            }
        }
    });
}

let productsChart = null;

function renderProductsChart(products) {
    const ctx = document.getElementById('productsChart');
    if (!ctx) return;

    // Aggregate data: Count products per category
    const categoryCounts = {};
    products.forEach(p => {
        const catName = p.category ? p.category.name : 'Uncategorized';
        categoryCounts[catName] = (categoryCounts[catName] || 0) + 1;
    });

    const labels = Object.keys(categoryCounts);
    const data = Object.values(categoryCounts);

    const chartCatEl = document.getElementById('chart-categories-count');
    if (chartCatEl) chartCatEl.innerText = labels.length;

    if (productsChart) {
        productsChart.destroy();
    }

    productsChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                label: 'Products',
                data: data,
                backgroundColor: [
                    '#fb8c05', // Primary
                    '#49d7bf', // Surface
                    '#1e293b', // Sidebar
                    '#64748b', // Secondary
                    '#ef4444', // Danger
                    '#3b82f6', // Info
                    '#10b981'  // Success
                ],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                }
            }
        }
    });
}

function handleLogout() {
    state.token = null;
    localStorage.removeItem('token');
    navigate('home');
}

function renderInventory() {
    app.innerHTML = `
        <div class="dashboard-container">
            ${renderSidebar()}
            <main class="main-content">
                <div class="top-bar">
                    <h2>Inventory Management</h2>
                    <button class="btn-primary" onclick="showAddProductModal()">+ Add Product</button>
                </div>

                <div class="filter-bar card">
                    <div class="filter-group">
                        <i data-lucide="search"></i>
                        <input type="text" placeholder="Search by name or SKU..." 
                            value="${state.filters.inventory.search}"
                            oninput="updateFilter('inventory', 'search', this.value)">
                    </div>
                    <div class="filter-group">
                        <i data-lucide="filter"></i>
                        <select onchange="updateFilter('inventory', 'categoryId', this.value)" id="inventory-category-filter">
                            <option value="">All Categories</option>
                        </select>
                    </div>
                    <button class="btn-secondary" onclick="resetFilters('inventory')">Reset</button>
                </div>

                <div class="card">
                    <div class="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Image</th>
                                    <th>Name</th>
                                    <th>SKU</th>
                                    <th>Quantity</th>
                                    <th>Price (Sale)</th>
                                    <th>Category</th>
                                    <th>MFG DATE</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="inventory-table-body">
                                <tr><td colspan="8">Loading...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    `;
    fetchInventory();
    populateCategoryFilter('inventory-category-filter', state.filters.inventory.categoryId);
    lucide.createIcons();
}

async function populateCategoryFilter(elementId, currentValue) {
    const categories = await apiRequest('/categories').catch(() => []);
    const select = document.getElementById(elementId);
    if (!select) return;

    select.innerHTML = `<option value="">All Categories</option>` +
        categories.map(c => `<option value="${c.id}" ${currentValue == c.id ? 'selected' : ''}>${c.name}</option>`).join('');
}

async function fetchInventory() {
    try {
        let products = await apiRequest('/inventory');
        state.data.inventory = products; // Store for modal access
        const tbody = document.getElementById('inventory-table-body');
        const filters = state.filters.inventory;

        // Apply filters
        if (filters.search) {
            const query = filters.search.toLowerCase();
            products = products.filter(p =>
                p.name.toLowerCase().includes(query) ||
                p.sku.toLowerCase().includes(query)
            );
        }
        if (filters.categoryId) {
            products = products.filter(p => p.category && p.category.id == filters.categoryId);
        }

        if (products.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="text-center">No products found matching filters.</td></tr>';
            return;
        }

        tbody.innerHTML = products.map(p => `
            <tr>
                <td>
                    ${p.productImage ? `<img src="http://localhost:8080${p.productImage}" class="product-thumb" alt="${p.name}">` : '<div class="no-img">No Img</div>'}
                </td>
                <td><strong>${p.name}</strong></td>
                <td><span class="badge badge-secondary">${p.sku}</span></td>
                <td><strong class="${p.quantity < 10 ? 'text-danger' : ''}">${p.quantity}</strong></td>
                <td>₹${(p.sellingPrice || 0).toLocaleString('en-IN')}</td>
                <td>${p.category ? `<span class="badge badge-primary">${p.category.name}</span>` : '<span class="text-muted italic">No Category</span>'}</td>
                <td class="text-muted">${p.MFGDate || 'N/A'}</td>
                <td>
                    <div class="row-actions">
                        <button onclick="showEditProductModal(${p.id})" class="btn-icon" data-tooltip="Edit Product">
                            <i data-lucide="edit"></i>
                        </button>
                        <button onclick="handleDeleteProduct(${p.id})" class="btn-icon text-danger" data-tooltip="Delete Product">
                            <i data-lucide="trash-2"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
        lucide.createIcons();
    } catch (err) {
        console.error('Error fetching inventory:', err);
    }
}

function renderSales() {
    state.view = 'sales';
    app.innerHTML = `
        <div class="dashboard-container">
            ${renderSidebar()}
            <main class="main-content">
                <header class="top-bar">
                    <div class="header-with-icon">
                        <i data-lucide="shopping-cart" class="text-primary"></i>
                        <div>
                            <h2>Sales Orders</h2>
                            <p class="text-muted">Direct sales to customers</p>
                        </div>
                    </div>
                    <button class="btn-primary" onclick="showNewSaleModal()">+ New Sale</button>
                </header>

                <div class="filter-bar card">
                    <div class="filter-group">
                        <i data-lucide="search"></i>
                        <input type="text" placeholder="Search customer or #ID..." 
                            value="${state.filters.sales.search}"
                            oninput="updateFilter('sales', 'search', this.value)">
                    </div>
                    <div class="filter-group" style="flex: 0.6;">
                        <i data-lucide="calendar"></i>
                        <input type="date" value="${state.filters.sales.startDate}"
                            onchange="updateFilter('sales', 'startDate', this.value)">
                    </div>
                    <div class="filter-group" style="flex: 0.6;">
                        <i data-lucide="calendar"></i>
                        <input type="date" value="${state.filters.sales.endDate}"
                            onchange="updateFilter('sales', 'endDate', this.value)">
                    </div>
                    <button class="btn-secondary" onclick="resetFilters('sales')">Reset</button>
                </div>

                <div class="card">
                    <div class="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Order ID</th>
                                    <th>Customer</th>
                                    <th>Status</th>
                                    <th>Amount</th>
                                    <th>Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="sales-table-body">
                                <tr><td colspan="5">Loading sales...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    `;
    fetchSales();
    lucide.createIcons();
}

async function fetchSales() {
    try {
        let orders = await apiRequest('/orders?type=SALE');
        const tbody = document.getElementById('sales-table-body');
        if (!tbody) return;
        const filters = state.filters.sales;

        // Apply filters
        if (filters.search) {
            const query = filters.search.toLowerCase();
            orders = orders.filter(o =>
                (o.party && o.party.name.toLowerCase().includes(query)) ||
                (o.customerName && o.customerName.toLowerCase().includes(query)) ||
                (`#${o.id}`).includes(query)
            );
        }
        if (filters.startDate) {
            orders = orders.filter(o => new Date(o.createdAt) >= new Date(filters.startDate));
        }
        if (filters.endDate) {
            orders = orders.filter(o => new Date(o.createdAt) <= new Date(filters.endDate + 'T23:59:59'));
        }

        if (orders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No sales recorded yet.</td></tr>';
            return;
        }

        tbody.innerHTML = orders.map(o => `
            <tr>
                <td><span style="font-weight:600;">#${o.id}</span></td>
                <td>${o.party ? o.party.name : (o.customerName || 'N/A')}</td>
                <td><span class="badge ${o.status.toLowerCase()}">${o.status}</span></td>
                <td style="font-weight:600;">₹${o.totalAmount.toLocaleString('en-IN')}</td>
                <td class="text-muted">${new Date(o.createdAt).toLocaleDateString()} ${new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                <td>
                    <button onclick="showInvoiceModal(${o.id})" class="btn-icon text-primary" data-tooltip="Print Invoice">
                        <i data-lucide="printer"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        console.error('Error fetching sales:', err);
    }
}

function renderPurchases() {
    state.view = 'purchases';
    app.innerHTML = `
        <div class="dashboard-container">
            ${renderSidebar()}
            <main class="main-content">
                <header class="top-bar">
                    <div class="header-with-icon">
                        <i data-lucide="shopping-bag" class="text-primary"></i>
                        <div>
                            <h2>Purchases</h2>
                            <p class="text-muted">Stock inward from suppliers</p>
                        </div>
                    </div>
                    <button class="btn-primary" onclick="showNewPurchaseModal()">+ New Purchase</button>
                </header>

                <div class="filter-bar card">
                    <div class="filter-group">
                        <i data-lucide="search"></i>
                        <input type="text" placeholder="Search supplier or #ID..." 
                            value="${state.filters.purchases.search}"
                            oninput="updateFilter('purchases', 'search', this.value)">
                    </div>
                    <div class="filter-group" style="flex: 0.6;">
                        <i data-lucide="calendar"></i>
                        <input type="date" value="${state.filters.purchases.startDate}"
                            onchange="updateFilter('purchases', 'startDate', this.value)">
                    </div>
                    <div class="filter-group" style="flex: 0.6;">
                        <i data-lucide="calendar"></i>
                        <input type="date" value="${state.filters.purchases.endDate}"
                            onchange="updateFilter('purchases', 'endDate', this.value)">
                    </div>
                    <button class="btn-secondary" onclick="resetFilters('purchases')">Reset</button>
                </div>

                <div class="card">
                    <div class="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Supplier</th>
                                    <th>Status</th>
                                    <th>Total Cost</th>
                                    <th>Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="purchases-table-body">
                                <tr><td colspan="5">Loading purchases...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    `;
    fetchPurchases();
    lucide.createIcons();
}

async function fetchPurchases() {
    try {
        let orders = await apiRequest('/orders?type=PURCHASE');
        const tbody = document.getElementById('purchases-table-body');
        if (!tbody) return;
        const filters = state.filters.purchases;

        // Apply filters
        if (filters.search) {
            const query = filters.search.toLowerCase();
            orders = orders.filter(o =>
                (o.party && o.party.name.toLowerCase().includes(query)) ||
                (`#${o.id}`).includes(query)
            );
        }
        if (filters.startDate) {
            orders = orders.filter(o => new Date(o.createdAt) >= new Date(filters.startDate));
        }
        if (filters.endDate) {
            orders = orders.filter(o => new Date(o.createdAt) <= new Date(filters.endDate + 'T23:59:59'));
        }

        if (orders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center">No purchases matches current filters.</td></tr>';
            return;
        }

        tbody.innerHTML = orders.map(o => `
            <tr>
                <td><span style="font-weight:600;">#${o.id}</span></td>
                <td>${o.party ? o.party.name : 'Unknown Supplier'}</td>
                <td><span class="badge success">RECEIVED</span></td>
                <td style="font-weight:600;">₹${o.totalAmount.toLocaleString('en-IN')}</td>
                <td class="text-muted">${new Date(o.createdAt).toLocaleDateString()}</td>
                <td>
                    <button onclick="showInvoiceModal(${o.id})" class="btn-icon text-primary" data-tooltip="Print Bill">
                        <i data-lucide="printer"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        console.error('Error fetching purchases:', err);
    }
}

function renderCategories() {
    app.innerHTML = `
        <div class="dashboard-container">
            ${renderSidebar()}
            <main class="main-content">
                <div class="top-bar">
                    <div class="header-with-icon">
                        <i data-lucide="layers" class="text-primary"></i>
                        <h2>Category Manager</h2>
                    </div>
                    <button class="btn-primary" onclick="showAddCategoryModal()">+ Add Category</button>
                </div>
                <div class="card">
                    <div class="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Category Name</th>
                                    <th>Total SKUs</th>
                                    <th>Stock Volume</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody id="categories-table-body">
                                <tr><td colspan="4">Loading categories...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    `;
    fetchCategories();
}

async function fetchCategories() {
    try {
        const [categories, products] = await Promise.all([
            apiRequest('/categories'),
            apiRequest('/inventory')
        ]);

        state.data.categories = categories; // Store for modal access
        const tbody = document.getElementById('categories-table-body');

        if (categories.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center">No categories found.</td></tr>';
            return;
        }

        tbody.innerHTML = categories.map(c => {
            const catProducts = products.filter(p => p.category && p.category.id === c.id);
            const skuCount = catProducts.length;
            const stockVolume = catProducts.reduce((sum, p) => sum + (p.quantity || 0), 0);

            return `
                <tr>
                    <td><strong>${c.name}</strong></td>
                    <td>${skuCount} Products</td>
                    <td>${stockVolume} Units</td>
                    <td>
                        <button onclick="showEditCategoryModal(${c.id})" class="btn-icon" data-tooltip="Edit Category">
                            <i data-lucide="edit"></i>
                        </button>
                        <button onclick="handleDeleteCategory(${c.id})" class="btn-icon text-danger" data-tooltip="Delete Category">
                            <i data-lucide="trash-2"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
        lucide.createIcons();
    } catch (err) {
        console.error('Error fetching categories:', err);
    }
}

function renderMovements() {
    app.innerHTML = `
        <div class="dashboard-container">
            ${renderSidebar()}
            <main class="main-content">
                <div class="top-bar">
                    <div class="header-with-icon">
                        <i data-lucide="truck" class="text-primary"></i>
                        <h2>Stock Transfer History</h2>
                    </div>
                    <button class="btn-primary" onclick="showRecordMovementModal()">Record Movement</button>
                </div>

                <div class="filter-bar card">
                    <div class="filter-group">
                        <i data-lucide="search"></i>
                        <input type="text" placeholder="Search product or remarks..." 
                            value="${state.filters.movements.search}"
                            oninput="updateFilter('movements', 'search', this.value)">
                    </div>
                    <div class="filter-group" style="flex: 0.6;">
                        <i data-lucide="calendar"></i>
                        <input type="date" value="${state.filters.movements.startDate}"
                            onchange="updateFilter('movements', 'startDate', this.value)">
                    </div>
                    <div class="filter-group" style="flex: 0.6;">
                        <i data-lucide="calendar"></i>
                        <input type="date" value="${state.filters.movements.endDate}"
                            onchange="updateFilter('movements', 'endDate', this.value)">
                    </div>
                    <button class="btn-secondary" onclick="resetFilters('movements')">Reset</button>
                </div>
                
                <div class="card">
                    <div class="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Product</th>
                                    <th>Type</th>
                                    <th>Quantity</th>
                                    <th>Remarks</th>
                                </tr>
                            </thead>
                            <tbody id="movements-table-body">
                                <tr><td colspan="5">Loading history...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    `;
    fetchMovements();
    lucide.createIcons();
}

async function fetchMovements() {
    try {
        let movements = await apiRequest('/movements');
        const tbody = document.getElementById('movements-table-body');
        const filters = state.filters.movements;

        // Apply filters
        if (filters.search) {
            const query = filters.search.toLowerCase();
            movements = movements.filter(m =>
                (m.product && m.product.name.toLowerCase().includes(query)) ||
                (m.remarks && m.remarks.toLowerCase().includes(query))
            );
        }
        if (filters.startDate) {
            movements = movements.filter(m => new Date(m.timestamp || m.createdAt) >= new Date(filters.startDate));
        }
        if (filters.endDate) {
            movements = movements.filter(m => new Date(m.timestamp || m.createdAt) <= new Date(filters.endDate + 'T23:59:59'));
        }

        if (movements.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center">No movements found matching filters.</td></tr>';
            return;
        }

        tbody.innerHTML = movements.sort((a, b) => b.id - a.id).map(m => `
            <tr>
                <td class="text-muted">${new Date(m.timestamp || m.createdAt).toLocaleString('en-IN')}</td>
                <td><strong>${m.product ? m.product.name : 'Unknown'}</strong></td>
                <td>
                    <span class="badge badge-${m.type === 'INWARD' || m.type === 'IN' ? 'success' : 'danger'}">
                        ${m.type}
                    </span>
                </td>
                <td>${m.quantity}</td>
                <td class="text-muted italic">${m.remarks || '-'}</td>
            </tr>
        `).join('');
    } catch (err) {
        console.error('Error fetching movements:', err);
    }
}

// Modal Handlers
async function showAddProductModal() {
    const categories = await apiRequest('/categories').catch(() => []);

    const modal = document.createElement('div');
    modal.id = 'modal-overlay';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <h2>Add New Product</h2>
            <form id="add-product-form">
                <div class="form-group">
                    <label>Product Name</label>
                    <input type="text" id="prod-name" required placeholder="e.g. Cardboard Box">
                </div>
                <div class="form-group">
                    <label>SKU</label>
                    <input type="text" id="prod-sku" required placeholder="e.g. SKU-123">
                </div>
                <div class="form-group">
                    <label>Category</label>
                    <select id="prod-category">
                        <option value="">Select Category</option>
                        ${categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Quantity</label>
                    <input type="number" id="prod-quantity" required value="0">
                </div>
                <div class="form-group">
                    <label>Purchase Price (Buying)</label>
                    <input type="number" id="prod-purchase-price" required value="0" step="0.01">
                </div>
                <div class="form-group">
                    <label>Selling Price (Selling)</label>
                    <input type="number" id="prod-selling-price" required value="0" step="0.01">
                </div>
                <div class="form-group">
                    <label>Manufacturing Date</label>
                    <input type="date" id="prod-mfg" required>
                </div>
                <div class="form-group">
                    <label>Product Image</label>
                    <input type="file" id="prod-image" accept="image/*">
                </div>
                <div class="form-actions">
                    <button type="button" class="btn-secondary" onclick="hideModal()">Cancel</button>
                    <button type="submit" class="btn-primary">Add Product</button>
                </div>
            </form>
        </div>
    `;
    document.body.appendChild(modal);
    document.getElementById('add-product-form').onsubmit = handleAddProduct;
}

function showAddCategoryModal() {
    const modal = document.createElement('div');
    modal.id = 'modal-overlay';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <h2>Add New Category</h2>
            <form id="add-category-form">
                <div class="form-group">
                    <label>Category Name</label>
                    <input type="text" id="cat-name" required placeholder="e.g. Electronics">
                </div>
                <div class="form-actions">
                    <button type="button" class="btn-secondary" onclick="hideModal()">Cancel</button>
                    <button type="submit" class="btn-primary">Add Category</button>
                </div>
            </form>
        </div>
    `;
    document.body.appendChild(modal);
    document.getElementById('add-category-form').onsubmit = handleAddCategory;
}

async function handleAddCategory(e) {
    e.preventDefault();
    const name = document.getElementById('cat-name').value;
    try {
        await apiRequest('/categories', {
            method: 'POST',
            body: JSON.stringify({ name })
        });
        showToast('Category added successfully!');
        hideModal();
        fetchCategories();
    } catch (err) {
        showToast(err.message || 'Failed to add category.', 'error');
    }
}

async function handleDeleteCategory(id) {
    const confirmed = await showConfirm('Delete Category', 'Permanently delete this category? All associated products will lose their category tag.');
    if (!confirmed) return;
    try {
        await apiRequest(`/categories/${id}`, { method: 'DELETE' });
        fetchCategories();
    } catch (err) {
        showToast(err.message || 'Failed to delete category.', 'error');
    }
}

function showEditCategoryModal(id) {
    const category = state.data.categories.find(c => c.id === id);
    if (!category) {
        showToast('Error: Category not found', 'error');
        return;
    }

    const modal = document.createElement('div');
    modal.id = 'modal-overlay';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <h2>Edit Category</h2>
            <form id="edit-category-form">
                <div class="form-group">
                    <label>Category Name</label>
                    <input type="text" id="edit-cat-name" required value="${category.name.replace(/"/g, '&quot;')}" placeholder="e.g. Electronics">
                </div>
                <div class="form-actions">
                    <button type="button" class="btn-secondary" onclick="hideModal()">Cancel</button>
                    <button type="submit" class="btn-primary">Update Category</button>
                </div>
            </form>
        </div>
    `;
    document.body.appendChild(modal);
    document.getElementById('edit-category-form').onsubmit = (e) => handleEditCategory(e, id);
}

async function handleEditCategory(e, id) {
    e.preventDefault();
    const name = document.getElementById('edit-cat-name').value;
    try {
        await apiRequest(`/categories/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ name })
        });
        showToast('Category updated successfully!');
        hideModal();
        fetchCategories();
    } catch (err) {
        showToast(err.message || 'Failed to update category.', 'error');
    }
}

function hideModal() {
    const modal = document.getElementById('modal-overlay');
    if (modal) {
        modal.remove();
    }
}

async function handleAddProduct(e) {
    e.preventDefault();
    const name = document.getElementById('prod-name').value;
    const sku = document.getElementById('prod-sku').value;
    const categoryId = document.getElementById('prod-category').value;
    const quantity = parseInt(document.getElementById('prod-quantity').value);
    const mfgDate = document.getElementById('prod-mfg').value;
    const purchasePrice = parseFloat(document.getElementById('prod-purchase-price').value);
    const sellingPrice = parseFloat(document.getElementById('prod-selling-price').value);
    const imageFile = document.getElementById('prod-image').files[0];

    const product = { name, sku, quantity, MFGDate: mfgDate, purchasePrice, sellingPrice };
    if (categoryId) product.category = { id: parseInt(categoryId) };

    const formData = new FormData();
    formData.append('product', JSON.stringify(product));
    if (imageFile) {
        formData.append('image', imageFile);
    }

    try {
        await apiRequest('/inventory', {
            method: 'POST',
            body: formData
        });

        showToast('Product added successfully!');
        hideModal();
        fetchInventory();
    } catch (err) {
        console.error(err);
        showToast(err.message || 'Failed to add product.', 'error');
    }
}

async function showEditProductModal(id) {
    const product = state.data.inventory.find(p => p.id === id);
    if (!product) {
        showToast('Error: Product not found', 'error');
        return;
    }

    const categories = await apiRequest('/categories').catch(() => []);

    const modal = document.createElement('div');
    modal.id = 'modal-overlay';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <h2>Edit Product</h2>
            <form id="edit-product-form">
                <div class="form-group">
                    <label>Product Name</label>
                    <input type="text" id="edit-name" required value="${product.name.replace(/"/g, '&quot;')}">
                </div>
                <div class="form-group">
                    <label>SKU</label>
                    <input type="text" id="edit-sku" required value="${product.sku.replace(/"/g, '&quot;')}">
                </div>
                <div class="form-group">
                    <label>Category</label>
                    <select id="edit-category">
                        <option value="">Select Category</option>
                        ${categories.map(c => `<option value="${c.id}" ${product.category && product.category.id === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Quantity</label>
                    <input type="number" id="edit-quantity" required value="${product.quantity}">
                </div>
                <div class="form-group">
                    <label>Purchase Price (Buying)</label>
                    <input type="number" id="edit-purchase-price" required value="${product.purchasePrice || 0}" step="0.01">
                </div>
                <div class="form-group">
                    <label>Selling Price (Selling)</label>
                    <input type="number" id="edit-selling-price" required value="${product.sellingPrice || 0}" step="0.01">
                </div>
                <div class="form-group">
                    <label>Manufacturing Date</label>
                    <input type="date" id="edit-mfg" value="${product.MFGDate || ''}" required>
                </div>
                <div class="form-group">
                    <label>Product Image (Optional)</label>
                    <input type="file" id="edit-image" accept="image/*">
                </div>
                <div class="form-actions">
                    <button type="button" class="btn-secondary" onclick="hideModal()">Cancel</button>
                    <button type="submit" class="btn-primary">Save Changes</button>
                </div>
            </form>
        </div>
    `;
    document.body.appendChild(modal);
    document.getElementById('edit-product-form').onsubmit = (e) => handleEditProduct(e, product.id);
}

async function showNewPurchaseModal() {
    const suppliers = await apiRequest('/parties').then(p => p.filter(x => x.type === 'SUPPLIER')).catch(() => []);
    const products = await apiRequest('/inventory').catch(() => []);

    const modal = document.createElement('div');
    modal.id = 'modal-overlay';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <h2>Record Stock Purchase</h2>
            <form id="purchase-form">
                <div class="form-group">
                    <label>Select Supplier</label>
                    <select id="pur-party" required>
                        <option value="">Choose Supplier...</option>
                        ${suppliers.map(s => `<option value="${s.id}">${s.name}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Select Product</label>
                    <select id="pur-product" required onchange="updatePurchasePricePreview()">
                        <option value="">Choose Product...</option>
                        ${products.map(p => `<option value="${p.id}" data-price="${p.purchasePrice}">${p.name} (MFG: ${p.MFGDate || 'N/A'})</option>`).join('')}
                    </select>
                </div>
                <div class="form-row" style="display:grid; grid-template-columns: 1fr 1fr; gap:1rem;">
                    <div class="form-group">
                        <label>Quantity</label>
                        <input type="number" id="pur-qty" required min="1" value="1" oninput="updatePurchasePricePreview()">
                    </div>
                    <div class="form-group">
                        <label>Unit Cost (₹)</label>
                        <input type="number" id="pur-unit-cost" required step="0.01" oninput="updatePurchasePricePreview()">
                    </div>
                </div>
                <div class="card" style="margin: 1rem 0; padding:1rem; background: var(--primary-light);">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-weight:600;">Total Investment:</span>
                        <span id="pur-total-preview" style="font-size: 1.25rem; font-weight:700; color: var(--primary);">₹0.00</span>
                    </div>
                </div>
                <div class="form-actions">
                    <button type="button" class="btn-secondary" onclick="hideModal()">Cancel</button>
                    <button type="submit" class="btn-primary">Confirm Purchase</button>
                </div>
            </form>
        </div>
        `;
    document.body.appendChild(modal);

    window.updatePurchasePricePreview = () => {
        const productSelect = document.getElementById('pur-product');
        const unitCostInput = document.getElementById('pur-unit-cost');
        const qtyInput = document.getElementById('pur-qty');
        const totalEl = document.getElementById('pur-total-preview');

        if (!unitCostInput.value && productSelect.selectedIndex > 0) {
            unitCostInput.value = productSelect.options[productSelect.selectedIndex].dataset.price;
        }

        const total = (parseFloat(unitCostInput.value) || 0) * (parseInt(qtyInput.value) || 0);
        totalEl.innerText = `₹${total.toLocaleString('en-IN')} `;
    };

    document.getElementById('purchase-form').onsubmit = handlePurchaseSubmit;
}

async function handlePurchaseSubmit(e) {
    e.preventDefault();
    const partyId = document.getElementById('pur-party').value;
    const productId = document.getElementById('pur-product').value;
    const quantity = parseInt(document.getElementById('pur-qty').value);
    const unitPrice = parseFloat(document.getElementById('pur-unit-cost').value);

    try {
        const order = {
            party: { id: parseInt(partyId) },
            type: 'PURCHASE',
            status: 'COMPLETED',
            totalAmount: unitPrice * quantity,
            items: [{
                product: { id: parseInt(productId) },
                quantity: quantity,
                price: unitPrice
            }]
        };

        await apiRequest('/orders', {
            method: 'POST',
            body: JSON.stringify(order)
        });

        showToast('Purchase recorded! Stock updated.');
        hideModal();
        fetchPurchases();
    } catch (err) {
        showToast(err.message || 'Failed to record purchase', 'error');
    }
}

async function showNewSaleModal() {
    const customers = await apiRequest('/parties').then(p => p.filter(x => x.type === 'CUSTOMER')).catch(() => []);
    const products = await apiRequest('/inventory').catch(() => []);

    const modal = document.createElement('div');
    modal.id = 'modal-overlay';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content" style="max-width: 600px;">
            <h2>Create Sales Order</h2>
            <form id="sale-form">
                <div class="form-group">
                    <label>Select Customer</label>
                    <select id="sale-party" required>
                        <option value="">Choose Customer...</option>
                        ${customers.map(c => `<option value="${c.id}">${c.name}</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Select Product</label>
                    <select id="sale-product" required onchange="updateSalePricePreview()">
                        <option value="">Choose Product...</option>
                        ${products.map(p => `<option value="${p.id}" data-price="${p.sellingPrice}" data-stock="${p.quantity}">${p.name} (Stock: ${p.quantity} | MFG: ${p.MFGDate || 'N/A'})</option>`).join('')}
                    </select>
                </div>
                <div class="form-row" style="display:grid; grid-template-columns: 1fr 1fr; gap:1rem;">
                    <div class="form-group">
                        <label>Quantity</label>
                        <input type="number" id="sale-qty" required min="1" value="1" oninput="updateSalePricePreview()">
                    </div>
                    <div class="form-group">
                        <label>Unit Price (₹)</label>
                        <input type="number" id="sale-unit-price" required step="0.01" oninput="updateSalePricePreview()">
                    </div>
                </div>
                <div id="stock-warning" style="color: #ef4444; font-size: 0.875rem; display:none; margin-bottom:1rem;">Insufficient stock!</div>
                <div class="card" style="margin: 1rem 0; padding:1rem; background: var(--primary-light);">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-weight:600;">Total Billing Amount:</span>
                        <span id="sale-total-preview" style="font-size: 1.25rem; font-weight:700; color: var(--primary);">₹0.00</span>
                    </div>
                </div>
                <div class="form-actions">
                    <button type="button" class="btn-secondary" onclick="hideModal()">Cancel</button>
                    <button type="submit" class="btn-primary">Generate Bill</button>
                </div>
            </form>
        </div>
        `;
    document.body.appendChild(modal);

    window.updateSalePricePreview = () => {
        const productSelect = document.getElementById('sale-product');
        const unitPriceInput = document.getElementById('sale-unit-price');
        const qtyInput = document.getElementById('sale-qty');
        const totalEl = document.getElementById('sale-total-preview');
        const warningEl = document.getElementById('stock-warning');

        if (productSelect.selectedIndex > 0) {
            const opt = productSelect.options[productSelect.selectedIndex];
            if (!unitPriceInput.value) {
                unitPriceInput.value = opt.dataset.price;
            }

            const stock = parseInt(opt.dataset.stock);
            const qty = parseInt(qtyInput.value) || 0;
            warningEl.style.display = qty > stock ? 'block' : 'none';
        }

        const total = (parseFloat(unitPriceInput.value) || 0) * (parseInt(qtyInput.value) || 0);
        totalEl.innerText = `₹${total.toLocaleString('en-IN')} `;
    };

    document.getElementById('sale-form').onsubmit = handleSaleSubmit;
}

async function handleSaleSubmit(e) {
    e.preventDefault();
    const partyId = document.getElementById('sale-party').value;
    const productId = document.getElementById('sale-product').value;
    const quantity = parseInt(document.getElementById('sale-qty').value);
    const unitPrice = parseFloat(document.getElementById('sale-unit-price').value);

    try {
        const order = {
            party: { id: parseInt(partyId) },
            type: 'SALE',
            status: 'COMPLETED',
            totalAmount: unitPrice * quantity,
            items: [{
                product: { id: parseInt(productId) },
                quantity: quantity,
                price: unitPrice
            }]
        };

        await apiRequest('/orders', {
            method: 'POST',
            body: JSON.stringify(order)
        });

        showToast('Sale recorded! Bill generated.');
        hideModal();
        fetchSales();
    } catch (err) {
        showToast(err.message || 'Failed to record sale', 'error');
    }
}

async function handleEditProduct(e, id) {
    e.preventDefault();
    const name = document.getElementById('edit-name').value;
    const sku = document.getElementById('edit-sku').value;
    const categoryId = document.getElementById('edit-category').value;
    const quantity = parseInt(document.getElementById('edit-quantity').value);
    const mfgDate = document.getElementById('edit-mfg').value;
    const purchasePrice = parseFloat(document.getElementById('edit-purchase-price').value);
    const sellingPrice = parseFloat(document.getElementById('edit-selling-price').value);
    const imageFile = document.getElementById('edit-image').files[0];

    const product = { name, sku, quantity, MFGDate: mfgDate, purchasePrice, sellingPrice };
    if (categoryId) product.category = { id: parseInt(categoryId) };

    const formData = new FormData();
    formData.append('product', JSON.stringify(product));
    if (imageFile) {
        formData.append('image', imageFile);
    }

    try {
        await apiRequest(`/inventory/${id}`, {
            method: 'PUT',
            body: formData
        });

        showToast('Product updated successfully!');
        hideModal();
        fetchInventory();
    } catch (err) {
        console.error(err);
        showToast(err.message || 'Failed to update product.', 'error');
    }
}

async function handleDeleteProduct(id) {
    const confirmed = await showConfirm('Delete Product', 'Are you sure you want to remove this product from inventory?');
    if (!confirmed) return;

    try {
        await apiRequest(`/inventory/${id}`, {
            method: 'DELETE'
        });
        showToast('Product deleted successfully!');
        fetchInventory();
    } catch (err) {
        console.error(err);
        showToast(err.message || 'Failed to delete product.', 'error');
    }
}

async function showRecordMovementModal() {
    const products = await apiRequest('/inventory').catch(() => []);

    const modal = document.createElement('div');
    modal.id = 'modal-overlay';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-content">
            <h2>Record Movement</h2>
            <form id="record-movement-form">
                <div class="form-group">
                    <label>Product</label>
                    <select id="mov-product" required>
                        <option value="">Select Product</option>
                        ${products.map(p => `<option value="${p.id}">${p.name} (SKU: ${p.sku})</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Type</label>
                    <select id="mov-type" required>
                        <option value="IN">Inward (Stock In)</option>
                        <option value="OUT">Outward (Stock Out)</option>
                    </select>
                </div>
                <div class="form-group">
                    <label>Quantity</label>
                    <input type="number" id="mov-quantity" required min="1">
                </div>
                <div class="form-group">
                    <label>Remarks</label>
                    <input type="text" id="mov-remarks" placeholder="Optional notes">
                </div>
                <div class="form-group checkbox-group">
                    <input type="checkbox" id="mov-qc">
                    <label for="mov-qc">Quality Check Passed</label>
                </div>
                <div class="form-actions">
                    <button type="button" class="btn-secondary" onclick="hideModal()">Cancel</button>
                    <button type="submit" class="btn-primary">Record</button>
                </div>
            </form>
        </div>
        `;
    document.body.appendChild(modal);
    document.getElementById('record-movement-form').onsubmit = handleRecordMovement;
}

async function handleRecordMovement(e) {
    e.preventDefault();
    const productId = document.getElementById('mov-product').value;
    const type = document.getElementById('mov-type').value;
    const quantity = parseInt(document.getElementById('mov-quantity').value);
    const remarks = document.getElementById('mov-remarks').value;
    const qualityCheckPassed = document.getElementById('mov-qc').checked;

    try {
        await apiRequest('/movements', {
            method: 'POST',
            body: JSON.stringify({ productId: parseInt(productId), type, quantity, remarks, qualityCheckPassed })
        });
        showToast('Movement recorded!');
        hideModal();
        if (state.view === 'inventory') fetchInventory();
        if (state.view === 'dashboard') fetchDashboardStats();
    } catch (err) {
        showToast(err.message || 'Failed to record movement.', 'error');
    }
}

async function showAddOrderModal() {
    const products = await apiRequest('/inventory').catch(() => []);

    const modal = document.createElement('div');
    modal.id = 'modal-overlay';
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        < div class="modal-content" >
            <h2>Create New Order</h2>
            <form id="add-order-form">
                <div class="form-group">
                    <label>Customer Name</label>
                    <input type="text" id="order-customer" required placeholder="e.g. John Doe">
                </div>
                <div class="form-group">
                    <label>Product</label>
                    <select id="order-product" required>
                        <option value="">Select Product</option>
                        ${products.map(p => `<option value="${p.id}">${p.name} (SKU: ${p.sku})</option>`).join('')}
                    </select>
                </div>
                <div class="form-group">
                    <label>Quantity</label>
                    <input type="number" id="order-quantity" required min="1">
                </div>
                <div class="form-actions">
                    <button type="button" class="btn-secondary" onclick="hideModal()">Cancel</button>
                    <button type="submit" class="btn-primary">Create Order</button>
                </div>
            </form>
        </div>
        `;
    document.body.appendChild(modal);
    document.getElementById('add-order-form').onsubmit = handleAddOrder;
}

async function handleAddOrder(e) {
    e.preventDefault();
    const customerName = document.getElementById('order-customer').value;
    const productId = document.getElementById('order-product').value;
    const quantity = parseInt(document.getElementById('order-quantity').value);

    try {
        await apiRequest('/orders', {
            method: 'POST',
            body: JSON.stringify({
                customerName,
                status: 'PENDING',
                totalAmount: 0.0,
                items: [{ product: { id: parseInt(productId) }, quantity }]
            })
        });
        showToast('Order created successfully!');
        hideModal();
        fetchOrders();
    } catch (err) {
        showToast(err.message || 'Failed to create order.', 'error');
    }
}

function renderReports() {
    app.innerHTML = `
        < div class="dashboard-container" >
            ${renderSidebar()}
    <main class="main-content">
        <div class="top-bar">
            <div class="header-with-icon">
                <i data-lucide="bar-chart-2" class="text-primary"></i>
                <h2>Inventory Reports</h2>
            </div>
            <button class="btn-primary" onclick="handleExportCSV()" data-tooltip="Download CSV Report">
                <i data-lucide="download"></i> Export to CSV
            </button>
        </div>

        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-header">
                    <i data-lucide="trending-up" class="text-success"></i>
                    <h3>Total Revenue</h3>
                </div>
                <p id="total-revenue" class="stat-value">₹0</p>
            </div>
            <div class="stat-card">
                <div class="stat-header">
                    <i data-lucide="shopping-bag" class="text-primary"></i>
                    <h3>Total Investment</h3>
                </div>
                <p id="total-investment" class="stat-value">₹0</p>
            </div>
            <div class="stat-card">
                <div class="stat-header">
                    <i data-lucide="pie-chart" class="text-warning"></i>
                    <h3>Stock Valuation</h3>
                </div>
                <p id="total-valuation" class="stat-value">₹0</p>
            </div>
            <div class="stat-card danger-card">
                <div class="stat-header">
                    <i data-lucide="alert-triangle" class="text-danger"></i>
                    <h3>Low Stock Alarm</h3>
                </div>
                <p id="low-stock-count" class="stat-value">0</p>
            </div>
        </div>

        <div class="card chart-container-wrapper" style="margin-top: 2rem;">
            <h3>Stock Levels per Product</h3>
            <div class="chart-container" style="max-width: 800px; height: 350px;">
                <canvas id="stockLevelsChart"></canvas>
            </div>
        </div>

        <div class="reports-charts-grid" style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-top: 2rem;">
            <div class="card chart-container-wrapper" style="margin-top: 0;">
                <h3>SKU Count by Category</h3>
                <div class="chart-container" style="height: 300px;">
                    <canvas id="categoryDistributionChart"></canvas>
                </div>
            </div>

            <div class="card chart-container-wrapper" style="margin-top: 0;">
                <h3>Total Stock Volume by Category</h3>
                <div class="chart-container" style="height: 300px;">
                    <canvas id="stockVolumeChart"></canvas>
                </div>
            </div>
        </div>

        <div class="card" style="margin-top: 2rem;">
            <h3>Low Stock Alerts</h3>
            <div class="table-container">
                <table class="inventory-table">
                    <thead>
                        <tr>
                            <th>Product</th>
                            <th>SKU</th>
                            <th>Current Stock</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody id="low-stock-table-body">
                        <tr><td colspan="4">Calculating stock levels...</td></tr>
                    </tbody>
                </table>
            </div>
        </div>
    </main>
        </div>
        `;
    fetchReportStats();
    lucide.createIcons();
}

let stockLevelsChart = null;

async function fetchReportStats() {
    try {
        const [products, orders] = await Promise.all([
            apiRequest('/inventory'),
            apiRequest('/orders')
        ]);

        // Financials
        const totalValuation = products.reduce((sum, p) => sum + (p.quantity * (p.purchasePrice || 0)), 0);
        const totalRevenue = orders.filter(o => o.type === 'SALE').reduce((sum, o) => sum + o.totalAmount, 0);
        const totalInvestment = orders.filter(o => o.type === 'PURCHASE').reduce((sum, o) => sum + o.totalAmount, 0);
        const lowStockItems = products.filter(p => p.quantity < 10);

        document.getElementById('total-revenue').innerText = `₹${totalRevenue.toLocaleString('en-IN')} `;
        document.getElementById('total-investment').innerText = `₹${totalInvestment.toLocaleString('en-IN')} `;
        document.getElementById('total-valuation').innerText = `₹${totalValuation.toLocaleString('en-IN')} `;
        document.getElementById('low-stock-count').innerText = lowStockItems.length;

        renderStockLevelsChart(products);
        renderCategoryValuationChart(products);
        renderFinancialTrendChart(orders);
        renderLowStockTable(lowStockItems);
    } catch (err) {
        console.error('Error in fetchReportStats:', err);
    }
}

function renderStockLevelsChart(products) {
    const ctx = document.getElementById('stockLevelsChart');
    if (!ctx) return;

    const labels = products.map(p => p.name);
    const data = products.map(p => p.quantity);

    if (stockLevelsChart) {
        stockLevelsChart.destroy();
    }

    stockLevelsChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Available Stock',
                data: data,
                backgroundColor: products.map(p => p.quantity < 10 ? '#ef4444' : '#fb8c05'),
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: 'Quantity'
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

let categoryValuationChart = null;
let financialTrendChart = null;

function renderCategoryValuationChart(products) {
    const ctx = document.getElementById('categoryDistributionChart');
    if (!ctx) return;

    const categoryValues = {};
    products.forEach(p => {
        const catName = p.category ? p.category.name : 'Uncategorized';
        const val = (p.quantity || 0) * (p.purchasePrice || 0);
        categoryValues[catName] = (categoryValues[catName] || 0) + val;
    });

    const labels = Object.keys(categoryValues);
    const data = Object.values(categoryValues);

    if (categoryValuationChart) categoryValuationChart.destroy();

    categoryValuationChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: ['#3b82f6', '#10b981', '#fb8c05', '#ef4444', '#8b5cf6', '#ec4899', '#64748b'],
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'right' },
                title: { display: true, text: 'Inventory Value by Category (₹)' }
            }
        }
    });
}

function renderFinancialTrendChart(orders) {
    const ctx = document.getElementById('stockVolumeChart');
    if (!ctx) return;

    // Group by date
    const dailyData = {};
    const last30Days = [...Array(30)].map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (29 - i));
        return d.toISOString().split('T')[0];
    });

    last30Days.forEach(day => dailyData[day] = { sales: 0, purchases: 0 });

    orders.forEach(o => {
        const day = o.createdAt.split('T')[0];
        if (dailyData[day]) {
            if (o.type === 'SALE') dailyData[day].sales += o.totalAmount;
            if (o.type === 'PURCHASE') dailyData[day].purchases += o.totalAmount;
        }
    });

    if (financialTrendChart) financialTrendChart.destroy();

    financialTrendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: last30Days.map(d => d.split('-').slice(1).reverse().join('/')),
            datasets: [
                {
                    label: 'Sales Revenue',
                    data: last30Days.map(d => dailyData[d].sales),
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    fill: true,
                    tension: 0.4
                },
                {
                    label: 'Purchase Investment',
                    data: last30Days.map(d => dailyData[d].purchases),
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    fill: true,
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { intersect: false, mode: 'index' },
            scales: {
                y: { beginAtZero: true, ticks: { callback: v => '₹' + v.toLocaleString() } }
            }
        }
    });
}

function renderLowStockTable(lowStockItems) {
    const tbody = document.getElementById('low-stock-table-body');
    if (!tbody) return;

    if (lowStockItems.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4">No low stock items detected. All systems go!</td></tr>';
        return;
    }

    tbody.innerHTML = lowStockItems.map(p => `
        < tr >
            <td>${p.name}</td>
            <td>${p.sku}</td>
            <td><strong>${p.quantity}</strong></td>
            <td><span class="badge badge-danger">Reorder Needed</span></td>
        </tr >
        `).join('');
}

function renderSettings() {
    const userRole = state.user ? state.user.role : 'ADMIN';
    app.innerHTML = `
        < div class="dashboard-container" >
            ${renderSidebar()}
    <main class="main-content">
        <div class="top-bar">
            <div class="header-with-icon">
                <i data-lucide="settings" class="text-primary"></i>
                <h2>System Settings</h2>
            </div>
        </div>

        <div class="grid-2" style="display:grid; grid-template-columns: 1fr 1fr; gap: 2rem;">
            <div class="card">
                <h3><i data-lucide="user" style="vertical-align: middle; margin-right: 0.5rem;"></i> Profile Information</h3>
                <div style="margin-top: 1.5rem;">
                    <div class="form-group">
                        <label>Username</label>
                        <input type="text" value="${state.user ? state.user.username : 'Warehouse Admin'}" disabled>
                    </div>
                    <div class="form-group">
                        <label>Role</label>
                        <input type="text" value="${userRole}" disabled>
                            <small class="text-muted">Contact super-admin to change roles.</small>
                    </div>
                    <button class="btn-secondary" onclick="handleLogout()">Logout Session</button>
                </div>
            </div>

            <div class="card">
                <h3><i data-lucide="shield-check" style="vertical-align: middle; margin-right: 0.5rem;"></i> Security & Data</h3>
                <div style="margin-top: 1.5rem;">
                    <div class="form-group">
                        <label>API Endpoint</label>
                        <input type="text" value="${API_URL}" disabled>
                    </div>
                    <div class="form-group">
                        <label>Database Connection</label>
                        <div style="color: #10b981; font-weight: 600;">● Online</div>
                    </div>
                    <button class="btn-primary" disabled>Change Password (Coming Soon)</button>
                </div>
            </div>
        </div>

        <div class="card" style="margin-top: 2rem;">
            <h3>About WMS Pro</h3>
            <p class="text-muted" style="margin-top: 1rem;">Version 2.0.0 (Modern Edition)</p>
            <p>Designed for high-performance warehouse management and real-time financial tracking.</p>
        </div>
    </main>
        </div>
        `;
    lucide.createIcons();
}

async function showInvoiceModal(orderId) {
    try {
        const order = await apiRequest(`/ orders / ${orderId} `);
        const modal = document.createElement('div');
        modal.id = 'modal-overlay';
        modal.className = 'modal-overlay';

        const invoiceDate = new Date(order.createdAt).toLocaleDateString();
        const itemsHtml = order.orderItems.map(item => `
        < tr >
                <td>${item.product.name}</td>
                <td>${item.quantity}</td>
                <td>₹${item.price.toLocaleString('en-IN')}</td>
                <td>₹${(item.quantity * item.price).toLocaleString('en-IN')}</td>
            </tr >
        `).join('');

        modal.innerHTML = `
        < div class="modal-content" style = "max-width: 800px; padding: 0;" >
                <div class="invoice-container">
                    <div class="invoice-header">
                        <div class="company-info">
                            <h1>WMS Pro</h1>
                            <p>Premium Logistics Solutions</p>
                            <p>GSTIN: 27AABCM1234Z1Z5</p>
                        </div>
                        <div class="invoice-meta text-right">
                            <h2 style="color: #3b82f6;">INVOICE</h2>
                            <p><strong>#INV-${order.id}</strong></p>
                            <p>Date: ${invoiceDate}</p>
                        </div>
                    </div>

                    <div class="invoice-details">
                        <div class="bill-to">
                            <p class="text-muted" style="margin-bottom: 0.5rem; font-weight: 600;">BILL TO</p>
                            <h3>${order.party ? order.party.name : (order.customerName || 'Walk-in Customer')}</h3>
                            <p>${order.party ? order.party.email || '' : ''}</p>
                            <p>${order.party ? order.party.phone || '' : ''}</p>
                        </div>
                        <div class="order-info text-right">
                            <p><strong>Order Type:</strong> ${order.type}</p>
                            <p><strong>Status:</strong> ${order.status}</p>
                        </div>
                    </div>

                    <table class="invoice-table">
                        <thead>
                            <tr>
                                <th>Description</th>
                                <th>Qty</th>
                                <th>Rate</th>
                                <th>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${itemsHtml}
                        </tbody>
                    </table>

                    <div class="invoice-footer">
                        <p>Subtotal: ₹${order.totalAmount.toLocaleString('en-IN')}</p>
                        <p>Tax (0%): ₹0</p>
                        <div class="total-row" style="margin-top: 0.5rem; color: #3b82f6;">
                            GRAND TOTAL: ₹${order.totalAmount.toLocaleString('en-IN')}
                        </div>
                    </div>

                    <div style="margin-top: 3rem; font-size: 0.875rem;" class="text-muted">
                        <p><strong>Notes:</strong></p>
                        <p>Subject to local jurisdiction. Computer generated invoice, no signature required.</p>
                    </div>
                </div>
                
                <div class="form-actions modal-actions" style="padding: 1.5rem; background: #f8fafc; border-top: 1px solid #e2e8f0;">
                    <button class="btn-secondary" onclick="hideModal()">Close</button>
                    <button class="btn-primary" onclick="window.print()">
                        <i data-lucide="printer"></i> Print Invoice
                    </button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        lucide.createIcons();
    } catch (err) {
        console.error('Error showing invoice:', err);
        showToast('Failed to load invoice details.', 'error');
    }
}
async function handleExportCSV() {
    try {
        const orders = await apiRequest('/orders');
        if (orders.length === 0) {
            showToast('No data available to export.', 'warning');
            return;
        }

        // CSV Header
        const headers = ['Order ID', 'Type', 'Customer/Supplier', 'Status', 'Total Amount', 'Date'];

        // CSV Rows
        const rows = orders.map(o => [
            o.id,
            o.type,
            o.party ? o.party.name : (o.customerName || 'N/A'),
            o.status,
            o.totalAmount,
            new Date(o.createdAt).toLocaleDateString()
        ]);

        // Combine into CSV string
        const csvContent = [
            headers.join(','),
            ...rows.map(r => r.join(','))
        ].join('\n');

        downloadCSV(csvContent, `WMS_Report_${new Date().toISOString().split('T')[0]}.csv`);
    } catch (err) {
        console.error('Export failed:', err);
        showToast('Failed to generate CSV export.', 'error');
    }
}

function downloadCSV(csvString, filename) {
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

// Expose functions to global scope for HTML onclick handlers
window.navigate = navigate;
window.handleLogout = handleLogout;
window.updateFilter = updateFilter;
window.resetFilters = resetFilters;

window.showAddPartyModal = showAddPartyModal;
window.handleDeleteParty = handleDeleteParty;
window.showEditPartyModal = showEditPartyModal;

window.showAddProductModal = showAddProductModal;
window.showEditProductModal = showEditProductModal;
window.handleDeleteProduct = handleDeleteProduct;

window.showAddCategoryModal = showAddCategoryModal;
window.showEditCategoryModal = showEditCategoryModal;
window.handleDeleteCategory = handleDeleteCategory;

window.showNewSaleModal = showNewSaleModal;
window.showNewPurchaseModal = showNewPurchaseModal;
window.showRecordMovementModal = showRecordMovementModal;
window.fetchDashboardStats = fetchDashboardStats;

window.showAddOrderModal = showAddOrderModal;
window.showInvoiceModal = showInvoiceModal;
window.handleExportCSV = handleExportCSV;

window.hideModal = hideModal;
window.togglePassword = togglePassword;

// Initial Render
document.addEventListener('DOMContentLoaded', () => {
    // Check if we are already logged in
    if (state.token) {
        // validate token or just go to dashboard?
        // simple approach:
        if (state.view === 'login') {
            navigate('dashboard');
        } else {
            render();
        }
    } else {
        render();
    }
});