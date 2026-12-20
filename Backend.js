//    <!-- ================= APPLICATION LOGIC ================= -->
        /**
         * LocalStorage Keys for Device Persistence
         */
        const STORAGE_KEY_USERS = 'wlc_users_db';
        const STORAGE_KEY_SESSION = 'wlc_current_user';

        /**
         * Default Demo Account (used on first visit)
         */
        const DEFAULT_USERS = [
            {
                name: 'Demo User',
                email: 'demo@example.com',
                password: hashPassword('Password123!'),
                joined: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
            }
        ];

        /**
         * Load users from localStorage or initialize with default demo account
         */
        function loadUsers() {
            try {
                const stored = localStorage.getItem(STORAGE_KEY_USERS);
                if (stored) {
                    const parsed = JSON.parse(stored);
                    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
                }
            } catch (e) {
                console.error('Failed to read users from localStorage:', e);
            }
            localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(DEFAULT_USERS));
            return [...DEFAULT_USERS];
        }

        /**
         * Save users array to localStorage
         */
        function saveUsers() {
            try {
                localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(usersDB));
            } catch (e) {
                console.error('Failed to save users to localStorage:', e);
            }
        }

        let usersDB = loadUsers();
        let currentUser = null;

        /**
         * Simple deterministic string hash for demo purposes.
         * (Note: Always use bcrypt/Argon2 on a real backend server!)
         */
        function hashPassword(str) {
            let hash = 0;
            for (let i = 0; i < str.length; i++) {
                const char = str.charCodeAt(i);
                hash = ((hash << 5) - hash) + char;
                hash |= 0;
            }
            return 'h_' + Math.abs(hash).toString(16);
        }

        /**
         * View Switcher: Shows the target section and hides all others.
         */
        function switchView(viewName) {
            const views = ['login', 'signup', 'forgot', 'dashboard'];
            views.forEach(v => {
                const el = document.getElementById(`view-${v}`);
                if (v === viewName) {
                    el.classList.remove('hidden');
                    // Re-trigger fade animation
                    el.classList.remove('fade-in');
                    void el.offsetWidth;
                    el.classList.add('fade-in');
                } else {
                    el.classList.add('hidden');
                }
            });
            clearAllErrors();
        }

        /**
         * Custom Toast Notification System
         * Replaces browser alert() dialogs with clean floating UI notifications.
         */
        function showToast(message, type = 'success') {
            const container = document.getElementById('toast-container');
            const toast = document.createElement('div');
            
            const styles = {
                success: { bg: 'bg-emerald-50 border-emerald-200 text-emerald-800', icon: 'fa-circle-check text-emerald-500' },
                error:   { bg: 'bg-red-50 border-red-200 text-red-800', icon: 'fa-circle-exclamation text-red-500' },
                info:    { bg: 'bg-brand-50 border-brand-200 text-brand-800', icon: 'fa-circle-info text-brand-500' }
            };
            const s = styles[type] || styles.info;

            toast.className = `toast-enter pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-lg text-sm font-medium ${s.bg}`;
            toast.innerHTML = `<i class="fa-solid ${s.icon} text-base"></i><span>${message}</span>`;

            container.appendChild(toast);

            // Auto-remove after 3.5 seconds
            setTimeout(() => {
                toast.style.opacity = '0';
                toast.style.transform = 'translateY(-10px)';
                toast.style.transition = 'all 0.25s ease';
                setTimeout(() => toast.remove(), 250);
            }, 3500);
        }

        /**
         * Toggle Password Input Visibility
         */
        function togglePasswordVisibility(inputId, btn) {
            const input = document.getElementById(inputId);
            const icon = btn.querySelector('i');
            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.replace('fa-eye', 'fa-eye-slash');
            } else {
                input.type = 'password';
                icon.classList.replace('fa-eye-slash', 'fa-eye');
            }
        }

        /**
         * Validation Helpers
         */
        function isValidEmail(email) {
            return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        }

        function setFieldError(errId, message) {
            const el = document.getElementById(errId);
            if (!el) return;
            el.textContent = message;
            el.classList.remove('hidden');
        }

        function clearAllErrors() {
            document.querySelectorAll('[id$="-err"]').forEach(el => {
                el.textContent = '';
                el.classList.add('hidden');
            });
        }

        function setButtonLoading(btnId, isLoading, defaultText) {
            const btn = document.getElementById(btnId);
            if (!btn) return;
            btn.disabled = isLoading;
            if (isLoading) {
                btn.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i><span>Processing...</span>`;
                btn.classList.add('opacity-80', 'cursor-not-allowed');
            } else {
                btn.innerHTML = `<span>${defaultText}</span>`;
                btn.classList.remove('opacity-80', 'cursor-not-allowed');
            }
        }

        /**
         * Real-time Password Strength Meter (Sign Up)
         */
        document.getElementById('signup-password').addEventListener('input', (e) => {
            const val = e.target.value;
            let score = 0;
            if (val.length >= 8) score++;
            if (/[A-Z]/.test(val)) score++;
            if (/[0-9]/.test(val)) score++;
            if (/[^A-Za-z0-9]/.test(val)) score++;

            const bars = [
                document.getElementById('str-bar-1'),
                document.getElementById('str-bar-2'),
                document.getElementById('str-bar-3'),
                document.getElementById('str-bar-4')
            ];
            const strText = document.getElementById('str-text');

            const colors = ['bg-red-500', 'bg-amber-500', 'bg-blue-500', 'bg-emerald-500'];
            const labels = ['Weak', 'Fair', 'Good', 'Strong'];

            bars.forEach((bar, idx) => {
                bar.className = 'flex-1 rounded-full transition-colors duration-300 ' + 
                    (idx < score ? colors[score - 1] : 'bg-slate-200');
            });

            if (val.length === 0) {
                strText.textContent = 'Use 8+ chars with uppercase, numbers & symbols.';
                strText.className = 'text-[11px] text-slate-500 mt-1';
            } else {
                strText.textContent = `Password strength: ${labels[score - 1] || 'Very Weak'}`;
                strText.className = `text-[11px] font-medium mt-1 ${score >= 3 ? 'text-emerald-600' : score === 2 ? 'text-amber-600' : 'text-red-500'}`;
            }
        });

        /**
         * Handle LOGIN Form Submission
         */
        document.getElementById('form-login').addEventListener('submit', (e) => {
            e.preventDefault();
            clearAllErrors();

            const email = document.getElementById('login-email').value.trim().toLowerCase();
            const password = document.getElementById('login-password').value;
            let isValid = true;

            if (!isValidEmail(email)) {
                setFieldError('login-email-err', 'Please enter a valid email address.');
                isValid = false;
            }
            if (!password) {
                setFieldError('login-password-err', 'Please enter your password.');
                isValid = false;
            }
            if (!isValid) return;

            setButtonLoading('btn-login', true, 'Sign in');

            // Simulate network request latency
            setTimeout(() => {
                const user = usersDB.find(u => u.email === email && u.password === hashPassword(password));
                setButtonLoading('btn-login', false, 'Sign in');

                if (user) {
                    currentUser = user;
                    if (document.getElementById('remember-me').checked) {
                        localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(user));
                    } else {
                        localStorage.removeItem(STORAGE_KEY_SESSION);
                    }
                    openDashboard(user);
                    showToast(`Welcome back, ${user.name}!`, 'success');
                    document.getElementById('form-login').reset();
                } else {
                    setFieldError('login-password-err', 'Invalid email or password.');
                    showToast('Invalid credentials. Try again.', 'error');
                }
            }, 600);
        });

        /**
         * Handle SIGN UP Form Submission
         */
        document.getElementById('form-signup').addEventListener('submit', (e) => {
            e.preventDefault();
            clearAllErrors();

            const name = document.getElementById('signup-name').value.trim();
            const email = document.getElementById('signup-email').value.trim().toLowerCase();
            const password = document.getElementById('signup-password').value;
            const confirm = document.getElementById('signup-confirm').value;
            const terms = document.getElementById('signup-terms').checked;
            let isValid = true;

            if (name.length < 2) {
                setFieldError('signup-name-err', 'Please enter your full name.');
                isValid = false;
            }
            if (!isValidEmail(email)) {
                setFieldError('signup-email-err', 'Please enter a valid email address.');
                isValid = false;
            } else if (usersDB.some(u => u.email === email)) {
                setFieldError('signup-email-err', 'An account with this email already exists.');
                isValid = false;
            }
            if (password.length < 8) {
                setFieldError('signup-password-err', 'Password must be at least 8 characters long.');
                isValid = false;
            }
            if (confirm !== password) {
                setFieldError('signup-confirm-err', 'Passwords do not match.');
                isValid = false;
            }
            if (!terms) {
                setFieldError('signup-terms-err', 'You must agree to the terms to continue.');
                isValid = false;
            }
            if (!isValid) return;

            setButtonLoading('btn-signup', true, 'Create account');

            // Simulate account creation
            setTimeout(() => {
                const newUser = {
                    name,
                    email,
                    password: hashPassword(password),
                    joined: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                };
                usersDB.push(newUser);
                saveUsers();
                currentUser = newUser;
                localStorage.setItem(STORAGE_KEY_SESSION, JSON.stringify(newUser));

                setButtonLoading('btn-signup', false, 'Create account');
                document.getElementById('form-signup').reset();
                openDashboard(newUser);
                showToast('Account created & saved locally!', 'success');
            }, 700);
        });

        /**
         * Handle FORGOT PASSWORD Form Submission
         */
        document.getElementById('form-forgot').addEventListener('submit', (e) => {
            e.preventDefault();
            clearAllErrors();

            const email = document.getElementById('forgot-email').value.trim().toLowerCase();
            const newPass = document.getElementById('forgot-new-password').value;
            let isValid = true;

            if (!isValidEmail(email)) {
                setFieldError('forgot-email-err', 'Please enter a valid email address.');
                isValid = false;
            }
            if (newPass.length < 8) {
                setFieldError('forgot-password-err', 'New password must be at least 8 characters.');
                isValid = false;
            }
            if (!isValid) return;

            setButtonLoading('btn-forgot', true, 'Update password');

            setTimeout(() => {
                const user = usersDB.find(u => u.email === email);
                setButtonLoading('btn-forgot', false, 'Update password');

                if (user) {
                    user.password = hashPassword(newPass);
                    saveUsers();
                    document.getElementById('form-forgot').reset();
                    showToast('Password updated & saved! You can now sign in.', 'success');
                    switchView('login');
                } else {
                    setFieldError('forgot-email-err', 'No account found with this email.');
                    showToast('Account not found.', 'error');
                }
            }, 600);
        });

        /**
         * Populate and open the Authenticated Dashboard
         */
        function openDashboard(user) {
            document.getElementById('dash-name').textContent = user.name;
            document.getElementById('dash-email').textContent = user.email;
            document.getElementById('dash-joined').textContent = user.joined;
            switchView('dashboard');
        }

        /**
         * Sign out the current user
         */
        function logout() {
            currentUser = null;
            localStorage.removeItem(STORAGE_KEY_SESSION);
            showToast('You have been signed out.', 'info');
            switchView('login');
        }

        /**
         * Restore saved session on page load (if "Remember me" was active)
         */
        window.addEventListener('DOMContentLoaded', () => {
            try {
                const savedSession = localStorage.getItem(STORAGE_KEY_SESSION);
                if (savedSession) {
                    const user = JSON.parse(savedSession);
                    const validUser = usersDB.find(u => u.email === user.email);
                    if (validUser) {
                        currentUser = validUser;
                        openDashboard(validUser);
                    }
                }
            } catch (e) {
                localStorage.removeItem(STORAGE_KEY_SESSION);
            }
        });
