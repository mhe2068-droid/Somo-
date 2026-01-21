import translations from './translations.js';

class SomoMD {
    constructor() {
        this.currentLang = localStorage.getItem('somo_lang') || 'en';
        this.currentUser = JSON.parse(localStorage.getItem('somo_user')) || null;
        this.products = JSON.parse(localStorage.getItem('somo_products')) || this.getDefaultProducts();
        
        this.viewContainer = document.getElementById('app-container');
        this.langSelector = document.getElementById('lang-selector');
        
        this.currentView = 'home';
        this.currentParams = {};

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.updateAuthUI();
        this.langSelector.value = this.currentLang;
        this.applyLanguage();
        this.renderView('home');
        
        // Initial icon render
        lucide.createIcons();
    }

    setupEventListeners() {
        // Language switching
        this.langSelector.addEventListener('change', (e) => {
            this.currentLang = e.target.value;
            localStorage.setItem('somo_lang', this.currentLang);
            this.applyLanguage();
            this.renderView(this.currentView, this.currentParams);
        });

        // Global click sounds and ripple effects
        document.addEventListener('click', (e) => {
            const target = e.target.closest('button, .logo-wrapper, .footer-links span');
            if (target) {
                this.playSound('click-soft.mp3');
                if (target.tagName === 'BUTTON') {
                    target.classList.add('clicked');
                    setTimeout(() => target.classList.remove('clicked'), 600);
                }
            }
        });

        // Handle mobile menu close on link click
        document.addEventListener('click', (e) => {
            const nav = document.getElementById('main-nav');
            if (nav.classList.contains('active') && !e.target.closest('.menu-toggle') && !e.target.closest('.main-nav')) {
                nav.classList.remove('active');
            }
        });
    }

    initScrollReveal() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        setTimeout(() => {
            const revealElements = document.querySelectorAll('.reveal');
            revealElements.forEach(el => observer.observe(el));
        }, 100);
    }

    playSound(file) {
        const audio = new Audio(file);
        audio.volume = 0.4;
        audio.play().catch(() => {}); 
    }

    t(key) {
        return translations[this.currentLang][key] || key;
    }

    applyLanguage() {
        const config = translations[this.currentLang];
        document.documentElement.lang = this.currentLang;
        document.documentElement.dir = config.dir;
        
        document.querySelectorAll('[data-t]').forEach(el => {
            const key = el.getAttribute('data-t');
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                // For placeholder handling via label, we don't usually set placeholder text if using floating labels
            } else {
                el.innerText = this.t(key);
            }
        });
    }

    updateAuthUI() {
        const authButtons = document.getElementById('auth-buttons');
        const userProfile = document.getElementById('user-profile');
        const displayUsername = document.getElementById('display-username');

        if (this.currentUser) {
            authButtons.classList.add('hidden');
            userProfile.classList.remove('hidden');
            displayUsername.innerText = this.currentUser.username;
        } else {
            authButtons.classList.remove('hidden');
            userProfile.classList.add('hidden');
        }
    }

    renderView(view, params = {}) {
        this.currentView = view;
        this.currentParams = params;
        this.viewContainer.innerHTML = `<div class="spinner"></div><p style="text-align:center">${this.t('preparing_view')}</p>`; 
        
        // Micro-delay for animation trigger
        setTimeout(() => {
            this.viewContainer.innerHTML = '';
            this.viewContainer.classList.remove('page-transition');
            void this.viewContainer.offsetWidth; 
            this.viewContainer.classList.add('page-transition');

            switch(view) {
                case 'home': this.renderHome(); break;
                case 'marketplace': this.renderMarketplace(); break;
                case 'publish': this.renderPublish(); break;
                case 'login': this.renderLogin(); break;
                case 'register': this.renderRegister(); break;
                case 'product-details': this.renderProductDetails(params.id); break;
                case 'about': this.renderAbout(); break;
                case 'policies': this.renderPolicies(); break;
            }
            
            this.applyLanguage();
            lucide.createIcons();
            this.initScrollReveal();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 50);
    }

    // --- Views ---

    renderHome() {
        this.viewContainer.innerHTML = `
            <section class="hero container reveal">
                <img src="hero-tech.png" class="hero-img" alt="Somo Tech">
                <h1 data-t="hero_title"></h1>
                <p data-t="hero_subtitle"></p>
                <div class="hero-btns">
                    <button class="btn btn-primary" onclick="window.router.push('marketplace')" data-t="btn_browse"></button>
                    <button class="btn btn-outline" onclick="window.router.push('publish')" data-t="btn_publish"></button>
                </div>
            </section>
            
            <section class="container" style="margin-top: 60px;">
                <div class="products-grid">
                    ${this.products.slice(0, 3).map((p, i) => this.getProductCardHtml(p, i)).join('')}
                </div>
            </section>
        `;
    }

    getProductCardHtml(p, index) {
        return `
            <div class="product-card reveal" style="transition-delay: ${index * 0.1}s">
                <img src="${p.image || 'product-sample.png'}" alt="${p.name}">
                <div class="product-info">
                    <span class="category-badge">${p.category}</span>
                    <h3>${p.name}</h3>
                    <p>${p.description.substring(0, 100)}${p.description.length > 100 ? '...' : ''}</p>
                    <div class="product-footer">
                        <span class="price">${p.price} ${p.currency || 'USDT'}</span>
                        <button class="btn btn-primary btn-sm" onclick="window.router.push('product-details', {id: '${p.id}'})" data-t="buy_now"></button>
                    </div>
                </div>
            </div>
        `;
    }

    renderMarketplace() {
        const cardsHtml = this.products.map((p, i) => this.getProductCardHtml(p, i)).join('');

        this.viewContainer.innerHTML = `
            <div class="container">
                <h2 class="reveal" data-t="marketplace_title" style="margin-bottom: 30px; font-size: 2.5rem; text-align: center;"></h2>
                <div class="notice-banner reveal" data-t="notice_direct"></div>
                <div class="products-grid">${cardsHtml}</div>
            </div>
        `;
    }

    renderProductDetails(id) {
        const product = this.products.find(p => p.id === id);
        if(!product) return this.renderMarketplace();

        this.viewContainer.innerHTML = `
            <div class="container">
                <button class="btn btn-outline btn-sm" style="margin-bottom: 30px;" onclick="window.router.push('marketplace')">
                    <i data-lucide="arrow-left"></i> <span data-t="back_to_market"></span>
                </button>
                <div class="detail-grid reveal">
                    <div class="detail-img-container">
                        <img src="${product.image || 'product-sample.png'}" alt="${product.name}">
                    </div>
                    <div class="detail-info">
                        <span class="category-badge">${product.category}</span>
                        <h2>${product.name}</h2>
                        <p style="font-size: 1.1rem; color: var(--text-muted); margin-bottom: 30px;">${product.description}</p>
                        
                        <div style="margin-bottom: 25px;">
                            <strong data-t="details_seller"></strong>: <span style="color: var(--primary-color)">@${product.seller}</span>
                        </div>
                        
                        <div style="margin-bottom: 25px;">
                            <strong data-t="details_wallet"></strong>:
                            <div class="wallet-box">${product.wallet}</div>
                        </div>

                        <div class="price" style="font-size: 2.5rem; margin-bottom: 40px;">${product.price} ${product.currency || 'USDT'}</div>
                        
                        <button class="btn btn-primary btn-lg" style="width: 100%; font-size: 1.1rem; padding: 18px;" onclick="window.ui.showPurchaseModal('${product.id}')" data-t="pay_now"></button>
                    </div>
                </div>
            </div>
        `;
    }

    renderPublish() {
        if (!this.currentUser) {
            this.showNotification(this.t('error_login'), 'error');
            return this.renderLogin();
        }

        this.viewContainer.innerHTML = `
            <div class="container reveal">
                <div class="form-card">
                    <h2 data-t="publish_title" style="margin-bottom: 40px; text-align: center; color: var(--primary-color);"></h2>
                    <form id="publish-form">
                        <div class="form-group">
                            <input type="text" id="p-name" placeholder=" " required>
                            <label data-t="pub_name"></label>
                        </div>
                        <div class="form-group">
                            <select id="p-cat" required>
                                <option value="Software">Software</option>
                                <option value="Templates">Templates</option>
                                <option value="Course">Course</option>
                                <option value="Assets">Assets</option>
                                <option value="Media">Media</option>
                                <option value="Gaming">Gaming</option>
                            </select>
                            <label data-t="pub_category"></label>
                        </div>
                        <div class="form-group">
                            <textarea id="p-desc" rows="4" placeholder=" " required></textarea>
                            <label data-t="pub_desc"></label>
                        </div>
                        <div style="display: flex; gap: 20px;">
                            <div class="form-group" style="flex: 2;">
                                <input type="number" id="p-price" placeholder=" " required min="0" step="0.01">
                                <label data-t="pub_price"></label>
                            </div>
                            <div class="form-group" style="flex: 1;">
                                <select id="p-curr">
                                    <option value="USDT">USDT</option>
                                    <option value="BTC">BTC</option>
                                    <option value="ETH">ETH</option>
                                </select>
                                <label data-t="pub_currency"></label>
                            </div>
                        </div>
                        <div class="form-group">
                            <input type="text" id="p-wallet" placeholder=" " required>
                            <label data-t="pub_wallet"></label>
                        </div>
                        <div class="form-group">
                            <input type="file" id="p-file-input" required>
                            <label data-t="pub_file"></label>
                        </div>
                        <button type="submit" class="btn btn-primary" id="pub-submit-btn" style="width: 100%; height: 55px; margin-top: 10px;">
                            <span data-t="pub_submit"></span>
                        </button>
                    </form>
                </div>
            </div>
        `;

        document.getElementById('publish-form').onsubmit = (e) => {
            e.preventDefault();
            this.handlePublish();
        };
    }

    renderLogin() {
        this.viewContainer.innerHTML = `
            <div class="container reveal">
                <div class="form-card">
                    <h2 data-t="login_title" style="margin-bottom: 40px; text-align: center;"></h2>
                    <form id="login-form">
                        <div class="form-group">
                            <input type="email" id="l-email" placeholder=" " required>
                            <label data-t="login_email"></label>
                        </div>
                        <div class="form-group">
                            <input type="password" id="l-pass" placeholder=" " required>
                            <label data-t="login_pass"></label>
                        </div>
                        <button type="submit" class="btn btn-primary" style="width: 100%; height: 55px; margin-top: 10px;" data-t="btn_login"></button>
                    </form>
                    <p style="margin-top: 25px; text-align: center; color: var(--text-muted);">
                        <span data-t="no_account"></span> 
                        <span style="color: var(--primary-color); cursor: pointer; font-weight: 700;" onclick="window.router.push('register')" data-t="nav_register"></span>
                    </p>
                </div>
            </div>
        `;
        document.getElementById('login-form').onsubmit = (e) => {
            e.preventDefault();
            this.handleLogin();
        };
    }

    renderRegister() {
        this.viewContainer.innerHTML = `
            <div class="container reveal">
                <div class="form-card">
                    <h2 data-t="reg_title" style="margin-bottom: 40px; text-align: center;"></h2>
                    <form id="reg-form">
                        <div class="form-group">
                            <input type="text" id="r-user" placeholder=" " required>
                            <label data-t="reg_username"></label>
                        </div>
                        <div class="form-group">
                            <input type="email" id="r-email" placeholder=" " required>
                            <label data-t="login_email"></label>
                        </div>
                        <div class="form-group">
                            <input type="password" id="r-pass" placeholder=" " required>
                            <label data-t="login_pass"></label>
                        </div>
                        <div class="form-group">
                            <input type="password" id="r-conf" placeholder=" " required>
                            <label data-t="reg_confirm"></label>
                        </div>
                        <button type="submit" class="btn btn-primary" style="width: 100%; height: 55px; margin-top: 10px;" data-t="btn_register"></button>
                    </form>
                    <p style="margin-top: 25px; text-align: center; color: var(--text-muted);">
                        <span data-t="has_account"></span> 
                        <span style="color: var(--primary-color); cursor: pointer; font-weight: 700;" onclick="window.router.push('login')" data-t="nav_login"></span>
                    </p>
                </div>
            </div>
        `;
        document.getElementById('reg-form').onsubmit = (e) => {
            e.preventDefault();
            this.handleRegister();
        };
    }

    renderAbout() {
        this.viewContainer.innerHTML = `
            <div class="container reveal" style="max-width: 900px;">
                <h1 data-t="about_title" style="margin-bottom: 30px; color: var(--primary-color); text-align: center;"></h1>
                <div style="background: var(--surface-color); padding: 50px; border-radius: 24px; border: 1px solid rgba(255,255,255,0.05); box-shadow: 0 20px 40px rgba(0,0,0,0.3);">
                    <p data-t="about_text" style="font-size: 1.3rem; line-height: 1.8; margin-bottom: 40px;"></p>
                    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 30px;">
                        <div style="text-align: center;">
                            <i data-lucide="zap" style="color: var(--primary-color); margin-bottom: 15px; width: 40px; height: 40px;"></i>
                            <h3>No Commissions</h3>
                        </div>
                        <div style="text-align: center;">
                            <i data-lucide="shield" style="color: var(--primary-color); margin-bottom: 15px; width: 40px; height: 40px;"></i>
                            <h3>Direct P2P</h3>
                        </div>
                        <div style="text-align: center;">
                            <i data-lucide="globe" style="color: var(--primary-color); margin-bottom: 15px; width: 40px; height: 40px;"></i>
                            <h3>Global Access</h3>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    renderPolicies() {
        this.viewContainer.innerHTML = `
            <div class="container reveal" style="max-width: 900px;">
                <h1 data-t="policies_title" style="margin-bottom: 40px; text-align: center;"></h1>
                <div class="notice-banner" data-t="policy_payment"></div>
                <div class="notice-banner" style="border-color: var(--error-color); color: var(--error-color); background: rgba(255, 62, 62, 0.1);" data-t="policy_disclaimer"></div>
                
                <div style="margin-top: 50px; background: var(--surface-color); padding: 40px; border-radius: 20px; border: 1px solid rgba(255,255,255,0.05);">
                    <h3 style="margin-bottom: 20px; color: #fff;">Terms & Conditions</h3>
                    <ul style="list-style: none; color: var(--text-muted); line-height: 2;">
                        <li>• By using Somo MD, you agree that you are at least 18 years old.</li>
                        <li>• All digital files must be legal and not infringe on copyrights.</li>
                        <li>• Transactions on the blockchain are irreversible. Check addresses carefully.</li>
                        <li>• Somo MD provides only the interface and does not store user data or funds.</li>
                    </ul>
                </div>
            </div>
        `;
    }

    // --- Logic ---

    handleLogin() {
        const email = document.getElementById('l-email').value;
        const pass = document.getElementById('l-pass').value;
        
        // Mock successful login - just store the user
        this.currentUser = { username: email.split('@')[0], email };
        localStorage.setItem('somo_user', JSON.stringify(this.currentUser));
        this.playSound('success-chime.mp3');
        this.showNotification(`Welcome, ${this.currentUser.username}!`, 'success');
        this.updateAuthUI();
        this.renderView('home');
    }

    handleRegister() {
        const username = document.getElementById('r-user').value;
        const email = document.getElementById('r-email').value;
        const pass = document.getElementById('r-pass').value;
        const conf = document.getElementById('r-conf').value;

        if (pass !== conf) {
            this.showNotification(this.t('error_pass_match'), 'error');
            return;
        }

        this.currentUser = { username, email };
        localStorage.setItem('somo_user', JSON.stringify(this.currentUser));
        this.playSound('success-chime.mp3');
        this.showNotification(`Account created successfully!`, 'success');
        this.updateAuthUI();
        this.renderView('home');
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('somo_user');
        this.updateAuthUI();
        this.showNotification('Logged out successfully', 'info');
        this.renderView('home');
    }

    async handlePublish() {
        const btn = document.getElementById('pub-submit-btn');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<div class="spinner" style="margin: 0; width: 24px; height: 24px; border-width: 3px;"></div>';
        btn.disabled = true;

        const fileInput = document.getElementById('p-file-input');
        let fileUrl = 'https://example.com/demo-file.zip';
        
        if (fileInput.files.length > 0) {
            try {
                fileUrl = await websim.upload(fileInput.files[0]);
            } catch (e) { 
                console.error("Upload failed, using fallback", e); 
            }
        }

        const product = {
            id: Date.now().toString(),
            name: document.getElementById('p-name').value,
            category: document.getElementById('p-cat').value,
            description: document.getElementById('p-desc').value,
            price: document.getElementById('p-price').value,
            currency: document.getElementById('p-curr').value,
            wallet: document.getElementById('p-wallet').value,
            file: fileUrl,
            seller: this.currentUser.username,
            image: `https://images.unsplash.com/photo-1614741118887-7a4ee193a5fa?auto=format&fit=crop&q=80&w=800&seed=${Date.now()}`
        };

        // Simulate network delay
        setTimeout(() => {
            this.products.unshift(product);
            localStorage.setItem('somo_products', JSON.stringify(this.products));
            
            this.playSound('success-chime.mp3');
            this.showNotification(this.t('success_pub'), 'success');
            this.renderView('marketplace');
        }, 1200);
    }

    showNotification(msg, type = 'info') {
        const area = document.getElementById('notification-container');
        const note = document.createElement('div');
        note.className = `notification ${type}`;
        note.innerText = msg;
        area.appendChild(note);
        
        // Use timeout to ensure DOM injection before class add for animation
        setTimeout(() => note.classList.add('show'), 10);

        setTimeout(() => {
            note.classList.remove('show');
            setTimeout(() => note.remove(), 400);
        }, 4000);
    }

    getDefaultProducts() {
        return [
            {
                id: '1',
                name: 'Neon UI Kit Pro',
                category: 'Templates',
                description: 'A complete Figma UI kit for modern web applications with over 500+ components, fully responsive and dark-theme optimized.',
                price: '45.00',
                currency: 'USDT',
                seller: 'SomoAdmin',
                wallet: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
                file: '#',
                image: 'product-sample.png'
            },
            {
                id: '2',
                name: 'Decentralized Course Pack',
                category: 'Course',
                description: 'Learn everything about blockchain, P2P networks, and smart contract development from absolute zero.',
                price: '29.99',
                currency: 'USDT',
                seller: 'CryptoExpert',
                wallet: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh',
                file: '#',
                image: 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?auto=format&fit=crop&q=80&w=600'
            },
            {
                id: '3',
                name: 'Lo-Fi Chill Beats Pack',
                category: 'Media',
                description: 'High-quality royalty-free lo-fi beats for your videos, streams, or personal listening. 24 tracks included.',
                price: '15.00',
                currency: 'USDT',
                seller: 'BeatMaker',
                wallet: '0x9999...8888',
                file: '#',
                image: 'https://images.unsplash.com/photo-1514525253361-bee8a1874aa9?auto=format&fit=crop&q=80&w=600'
            }
        ];
    }
}

// Global UI state helpers
window.ui = {
    toggleMobileMenu: () => {
        const nav = document.getElementById('main-nav');
        nav.classList.toggle('active');
    },

    showPurchaseModal: (productId) => {
        const modal = document.getElementById('modal-container');
        const title = document.getElementById('modal-title');
        const body = document.getElementById('modal-body');
        const confirmBtn = document.getElementById('modal-confirm');
        const closeBtn = document.getElementById('modal-close');
        const extra = document.getElementById('modal-extra');

        title.innerText = window.app.t('modal_confirm_title');
        body.innerText = window.app.t('modal_confirm_text');
        extra.innerHTML = '';
        confirmBtn.classList.remove('hidden');
        closeBtn.classList.remove('hidden');
        
        modal.classList.remove('hidden');

        closeBtn.onclick = () => modal.classList.add('hidden');
        confirmBtn.onclick = () => {
            title.innerText = window.app.t('processing');
            body.innerText = '';
            extra.innerHTML = `
                <div class="spinner"></div>
                <div class="progress-container"><div class="progress-bar" id="p-bar"></div></div>
                <p id="p-text">${window.app.t('preparing_download')}</p>
            `;
            confirmBtn.classList.add('hidden');
            closeBtn.classList.add('hidden');

            let progress = 0;
            const bar = document.getElementById('p-bar');
            const interval = setInterval(() => {
                progress += Math.random() * 8;
                if (progress >= 100) {
                    progress = 100;
                    clearInterval(interval);
                    this.completePurchase(productId);
                }
                bar.style.width = progress + '%';
            }, 150);
        };
    },

    completePurchase: (productId) => {
        window.app.playSound('success-chime.mp3');
        const extra = document.getElementById('modal-extra');
        const title = document.getElementById('modal-title');
        const closeBtn = document.getElementById('modal-close');
        const product = window.app.products.find(p => p.id === productId);

        title.innerText = 'Success!';
        extra.innerHTML = `
            <div class="success-icon"><i data-lucide="check"></i></div>
            <p style="margin-bottom: 25px; color: var(--text-muted);">Payment verified. Your digital product is ready for retrieval.</p>
            <button class="btn btn-primary" id="real-download-btn" style="width: 100%; height: 50px;">
                <i data-lucide="download"></i> ${window.app.t('download_btn')}
            </button>
        `;
        
        document.getElementById('real-download-btn').onclick = () => {
            // Logic for a real-feeling download
            const link = document.createElement('a');
            link.href = product.file === '#' ? 'data:text/plain;charset=utf-8,' + encodeURIComponent('This is a demo file for: ' + product.name) : product.file;
            link.download = `SomoMD_${product.name.replace(/\s+/g, '_')}.zip`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.app.showNotification("Download started!", "success");
        };

        closeBtn.classList.remove('hidden');
        lucide.createIcons();
    }
};

// Global Router logic
window.router = {
    push: (view, params = {}) => {
        window.app.renderView(view, params);
    }
};

// Global Auth logic
window.auth = {
    logout: () => window.app.logout()
};

// Start the Application
document.addEventListener('DOMContentLoaded', () => {
    window.app = new SomoMD();
});