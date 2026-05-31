// Authentication System
document.addEventListener('DOMContentLoaded', function () {
    const USERS_STORAGE_KEY = 'vv_users';
    const CURRENT_USER_KEY = 'vv_currentUser';

    // Initialize users if not exists
    function initializeUsers() {
        if (!localStorage.getItem(USERS_STORAGE_KEY)) {
            const defaultUsers = [
                {
                    id: 1,
                    firstName: 'Admin',
                    lastName: 'User',
                    email: 'admin@veilvogue.com',
                    password: 'admin123',
                    phone: '+923001234567',
                    role: 'admin',
                    createdAt: new Date().toISOString()
                }
            ];
            localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(defaultUsers));
        }
    }

    // Get all users
    function getUsers() {
        return JSON.parse(localStorage.getItem(USERS_STORAGE_KEY)) || [];
    }

    // Save users
    function saveUsers(users) {
        localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    }

    // Get current user
    function getCurrentUser() {
        return JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
    }

    // Set current user
    function setCurrentUser(user) {
        localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
    }

    // Logout
    function logout() {
        localStorage.removeItem(CURRENT_USER_KEY);
        window.location.href = 'index.html';
    }

    // Check if user is logged in
    function checkAuth() {
        const currentUser = getCurrentUser();
        if (!currentUser && window.location.pathname.includes('admin.html')) {
            window.location.href = 'login.html';
        }
        return currentUser;
    }

    // Password visibility toggle
    const togglePassword = document.getElementById('togglePassword');
    if (togglePassword) {
        togglePassword.addEventListener('click', function () {
            const passwordInput = document.getElementById('password');
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
        });
    }

    // Login Form Handler
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const rememberMe = document.getElementById('rememberMe').checked;

            const users = getUsers();
            const user = users.find(u => u.email === email && u.password === password);

            if (user) {
                setCurrentUser(user);

                if (user.role === 'admin') {
                    window.location.href = 'admin.html';
                } else {
                    window.location.href = 'index.html';
                }
            } else {
                alert('Invalid email or password!');
            }
        });
    }

    // Register Form Handler
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const firstName = document.getElementById('firstName').value;
            const lastName = document.getElementById('lastName').value;
            const email = document.getElementById('regEmail').value;
            const password = document.getElementById('regPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            const phone = document.getElementById('phone').value;

            // Validation
            if (password !== confirmPassword) {
                alert('Passwords do not match!');
                return;
            }

            if (password.length < 6) {
                alert('Password must be at least 6 characters long!');
                return;
            }

            const users = getUsers();

            // Check if email already exists
            if (users.find(u => u.email === email)) {
                alert('Email already registered!');
                return;
            }

            // Create new user
            const newUser = {
                id: Date.now(),
                firstName,
                lastName,
                email,
                password,
                phone,
                role: 'customer',
                createdAt: new Date().toISOString(),
                orders: []
            };

            users.push(newUser);
            saveUsers(users);
            setCurrentUser(newUser);

            alert('Registration successful! Welcome to Veil & Vogue!');
            window.location.href = 'index.html';
        });
    }


    // Update navigation based on login status - FIXED VERSION
    // Update navigation based on login status - FIXED VERSION
    function updateNavigation() {
        const currentUser = getCurrentUser();
        const navBar = document.querySelector('.navbar-nav');

        if (navBar && !navBar.querySelector('.auth-items')) {
            const authHTML = currentUser ? `
            <li class="nav-item dropdown auth-items">
                <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">
                    <i class="fas fa-user me-1"></i>${currentUser.firstName}
                </a>
                <ul class="dropdown-menu">
                    <li><a class="dropdown-item" href="profile.html"><i class="fas fa-user-circle me-2"></i>My Profile</a></li>
                    <li><a class="dropdown-item" href="order-history.html"><i class="fas fa-history me-2"></i>Order History</a></li>
                    <li><hr class="dropdown-divider"></li>
                    ${currentUser.role === 'admin' ?
                    '<li><a class="dropdown-item" href="admin.html"><i class="fas fa-user-shield me-2"></i>Admin Panel</a></li>' : ''}
                    <li><button class="dropdown-item text-danger" id="logoutBtn"><i class="fas fa-sign-out-alt me-2"></i>Logout</button></li>
                </ul>
            </li>
        ` : `
            <li class="nav-item auth-items">
                <a class="nav-link" href="login.html"><i class="fas fa-sign-in-alt me-1"></i>Login</a>
            </li>
            <li class="nav-item auth-items">
                <a class="nav-link" href="register.html"><i class="fas fa-user-plus me-1"></i>Register</a>
            </li>
        `;

            // Find cart item and insert before it
            const cartItem = navBar.querySelector('a[href="cart.html"]').parentElement;
            cartItem.insertAdjacentHTML('beforebegin', authHTML);

            // Add logout event listener
            const logoutBtn = document.getElementById('logoutBtn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', logout);
            }
        }
    }

    // Initialize
    initializeUsers();
    updateNavigation();

    // Make functions globally available
    window.auth = {
        getCurrentUser,
        logout,
        checkAuth
    };
});