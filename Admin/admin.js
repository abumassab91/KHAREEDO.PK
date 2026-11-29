document.addEventListener('DOMContentLoaded', () => {
    const DEFAULT_OWNER_USER = 'admin';
    const DEFAULT_OWNER_PASS = 'admin';
    const OWNER_CREDS_KEY = 'khareedo_owner_credentials';
    const CRED_RESET_FLAG = 'khareedo_cred_reset_v2';
    const SEED_DONE_FLAG = 'khareedo_inventory_seeded_v1';

    const STORAGE_KEY = 'khareedo_orders';
    const MESSAGES_KEY = 'khareedo_messages';
    const PAYMENTS_KEY = 'khareedo_payment_accounts';
    const INVENTORY_KEY = 'khareedo_inventory';
    const CATEGORIES_KEY = 'khareedo_categories';
    const STORE_SETTINGS_KEY = 'khareedo_store_settings';
    const CHAT_FAQ_KEY = 'khareedo_chat_faqs';
    const PROMO_CODES_KEY = 'khareedo_promo_codes';
    const SECURITY_CONFIG_KEY = 'khareedo_security_config';
    const LOGIN_LOCK_STATE_KEY = 'khareedo_login_lock_state';
    const STAFF_KEY = 'khareedo_staff_accounts';
    const SESSION_ROLE_KEY = 'khareedo_active_role';

    if (!localStorage.getItem(CRED_RESET_FLAG)) {
        localStorage.removeItem(OWNER_CREDS_KEY);
        localStorage.removeItem(LOGIN_LOCK_STATE_KEY);
        localStorage.setItem(CRED_RESET_FLAG, 'done');
    }

    const DEFAULT_CATEGORIES = [
        { id: 'smartphones', name: 'Smartphones', subtitle: 'Flagships & 5G Phones', icon: 'bx-mobile' },
        { id: 'consoles', name: 'Gaming Consoles', subtitle: 'PS5, Slim & Pro', icon: 'bx-joystick' },
        { id: 'gaming-mice', name: 'Gaming Mice', subtitle: 'Optical & Drag-Click', icon: 'bx-mouse' },
        { id: 'keyboards', name: 'Keyboards', subtitle: 'Mechanical & RGB', icon: 'bxs-keyboard' },
        { id: 'audio', name: 'Headsets & Audio', subtitle: '7.1 Surround Sound', icon: 'bx-headphone' },
        { id: 'pc-accessories', name: 'PC Accessories', subtitle: 'Pads, Stands & Hubs', icon: 'bx-desktop' },
        { id: 'phone-accessories', name: 'Phone Accessories', subtitle: 'Chargers, Coolers & Buds', icon: 'bx-mobile-alt' }
    ];

    const DEFAULT_STORE_SETTINGS = {
        bannerText: 'Free Nationwide Delivery Across Pakistan • 100% Original Sealed Gear',
        heroTitle: 'Next-Gen Tech & Pro Gaming Gear.',
        heroSubtitle: '100% authentic hardware, verified nationwide delivery across Pakistan, and instant order-verified support.',
        warrantyText: '7-Day Check & Replacement Warranty',
        codFee: 350,
        deliveryText: '3 se 4 working days'
    };

    const DEFAULT_CHAT_FAQS = [
        {
            q: 'Delivery kitne din mein hoti hai?',
            a: 'Pakistan bhar mein standard delivery {DELIVERY} mein TCS / Leopards / PostEx ke zariye hoti hai.'
        },
        {
            q: 'Cash on Delivery (COD) ka kya tareeqa hai?',
            a: 'COD orders ko confirm karne ke liye PKR {COD_FEE}/- advance delivery confirmation bhejni hoti hai; baqi raqam parcel milne par rider ko deni hoti hai.'
        },
        {
            q: 'Kya products 100% original hain?',
            a: 'Ji haan! Khareedo.pk par har product 100% original brand-sealed hota hai aur {WARRANTY} ke sath aata hai.'
        },
        {
            q: 'Apna order kaise track karun?',
            a: 'Order dispatch hote hi aapko official Courier Name, Tracking Number (CN), aur Courier Website link bhej diya jata hai.'
        },
        {
            q: 'Support team se kaise baat karun?',
            a: 'Aap Contact page par apna Order ID aur Phone Number verify karke seedha hamari support team ko message bhej sakte hain.'
        }
    ];

    const DEFAULT_PROMOS = [
        {
            code: 'KHAREEDO10',
            type: 'percent',
            value: 10,
            visibility: 'public',
            minOrder: 1500,
            maxDiscount: 1000,
            maxUses: 0,
            usedCount: 0,
            onePerPhone: true,
            usedPhones: [],
            active: true
        }
    ];

    const DEFAULT_SECURITY_CONFIG = {
        maxAttempts: 5,
        lockoutMins: 15,
        idleMins: 10
    };

    const loginScreen = document.getElementById('loginScreen');
    const adminDashboard = document.getElementById('adminDashboard');
    const adminLoginForm = document.getElementById('adminLoginForm');
    const adminUsernameInput = document.getElementById('adminUsername');
    const adminPasswordInput = document.getElementById('adminPassword');
    const togglePassBtn = document.getElementById('togglePassBtn');
    const loginError = document.getElementById('loginError');
    const loginErrorText = document.getElementById('loginErrorText');
    const activeRoleBadge = document.getElementById('activeRoleBadge');

    const refreshOrdersBtn = document.getElementById('refreshOrdersBtn');
    const logoutBtn = document.getElementById('logoutBtn');

    const statTotalOrders = document.getElementById('statTotalOrders');
    const statPendingOrders = document.getElementById('statPendingOrders');
    const statTotalStock = document.getElementById('statTotalStock');
    const statTotalRevenue = document.getElementById('statTotalRevenue');
    const revenueStatCard = document.getElementById('revenueStatCard');

    const orderSearchInput = document.getElementById('orderSearchInput');
    const statusFilterSelect = document.getElementById('statusFilterSelect');
    const clearAllOrdersBtn = document.getElementById('clearAllOrdersBtn');

    const filteredCountText = document.getElementById('filteredCountText');
    const emptyOrdersState = document.getElementById('emptyOrdersState');
    const ordersList = document.getElementById('ordersList');

    const msgTabCount = document.getElementById('msgTabCount');
    const messagesList = document.getElementById('messagesList');
    const emptyMessagesState = document.getElementById('emptyMessagesState');
    const clearAllMessagesBtn = document.getElementById('clearAllMessagesBtn');

    const paymentSettingsForm = document.getElementById('paymentSettingsForm');

    const inventoryProductForm = document.getElementById('inventoryProductForm');
    const prodCategorySelect = document.getElementById('prodCategory');
    const prodNewCategoryInput = document.getElementById('prodNewCategory');
    const variantRowsContainer = document.getElementById('variantRowsContainer');
    const addVariantRowBtn = document.getElementById('addVariantRowBtn');
    const cancelEditProductBtn = document.getElementById('cancelEditProductBtn');
    const inventoryList = document.getElementById('inventoryList');
    const inventoryCountBadge = document.getElementById('inventoryCountBadge');
    const inventorySearchInput = document.getElementById('inventorySearchInput');
    const inventorySortSelect = document.getElementById('inventorySortSelect');
    const qrScanInput = document.getElementById('qrScanInput');
    const qrStockInBtn = document.getElementById('qrStockInBtn');
    const qrStockOutBtn = document.getElementById('qrStockOutBtn');
    const openCameraScanBtn = document.getElementById('openCameraScanBtn');
    const closeCameraScanBtn = document.getElementById('closeCameraScanBtn');
    const cameraScannerBox = document.getElementById('cameraScannerBox');
    const qrVideoPreview = document.getElementById('qrVideoPreview');
    const cameraScanStatus = document.getElementById('cameraScanStatus');

    const addCategoryForm = document.getElementById('addCategoryForm');
    const categoriesManageList = document.getElementById('categoriesManageList');
    const storeSettingsForm = document.getElementById('storeSettingsForm');
    const addChatFaqForm = document.getElementById('addChatFaqForm');
    const chatFaqsManageList = document.getElementById('chatFaqsManageList');

    const addPromoForm = document.getElementById('addPromoForm');
    const promoCodesList = document.getElementById('promoCodesList');

    const securityPolicyForm = document.getElementById('securityPolicyForm');
    const ownerCredentialsForm = document.getElementById('ownerCredentialsForm');
    const ownerNewUsernameInput = document.getElementById('ownerNewUsername');
    const ownerCurrentPasswordInput = document.getElementById('ownerCurrentPassword');
    const ownerNewPasswordInput = document.getElementById('ownerNewPassword');

    const addStaffForm = document.getElementById('addStaffForm');
    const staffList = document.getElementById('staffList');

    const adminToast = document.getElementById('adminToast');
    const adminToastText = document.getElementById('adminToastText');
    let toastTimer = null;
    let cameraStream = null;
    let scanInterval = null;
    let idleLockTimer = null;

    const orderPaymentToggles = {};

    // === MULTI-VARIANT BUILDER HELPERS ===
    function addVariantBuilderRow(data = {}) {
        if (!variantRowsContainer) return;
        const row = document.createElement('div');
        row.className = 'variant-builder-row';
        row.style.cssText = 'display:grid; grid-template-columns: 1.4fr 1fr 0.9fr 1.3fr auto; gap:8px; align-items:center; background:#fff; padding:10px; border-radius:10px; border:1px solid rgba(0,0,0,0.1);';

        row.innerHTML = `
            <input type="text" class="vb-name" value="${escapeHTML(data.name || '')}" placeholder="Edition / Color (e.g. PS5 Slim Digital / White) *" required style="padding:8px 10px; border:1px solid #ccc; border-radius:7px; font-size:13px;">
            <input type="number" class="vb-price" value="${escapeHTML(data.price || '')}" placeholder="Variant Price (PKR) *" required style="padding:8px 10px; border:1px solid #ccc; border-radius:7px; font-size:13px;">
            <input type="number" class="vb-stock" value="${escapeHTML(data.stock ?? '')}" placeholder="Stock Qty *" required style="padding:8px 10px; border:1px solid #ccc; border-radius:7px; font-size:13px;">
            <input type="file" class="vb-file" accept="image/*" style="font-size:12px;">
            <input type="hidden" class="vb-existing-img" value="${escapeHTML(data.img || '')}">
            <button type="button" class="card-btn delete-btn remove-vb-row" style="padding:7px 10px;" title="Remove variant"><i class='bx bx-x'></i></button>
        `;

        row.querySelector('.remove-vb-row')?.addEventListener('click', () => row.remove());
        variantRowsContainer.appendChild(row);
    }

    addVariantRowBtn?.addEventListener('click', () => addVariantBuilderRow());

    function resetProductForm() {
        if (!inventoryProductForm) return;
        inventoryProductForm.reset();
        populateCategoryDropdown();
        document.getElementById('editProductId').value = '';
        document.getElementById('productFormHeading').textContent = 'Add / Update Product & Variants';
        if (variantRowsContainer) variantRowsContainer.innerHTML = '';
        cancelEditProductBtn?.classList.add('hidden');
    }

    cancelEditProductBtn?.addEventListener('click', resetProductForm);

    function getProductTotalStock(item) {
        if (Array.isArray(item.variants) && item.variants.length > 0) {
            return item.variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
        }
        return Number(item.stock) || 0;
    }

    // === Z++ SECURITY: SHA-256 PASSWORD HASHER ===
    async function sha256Hex(plainText) {
        if (window.crypto && window.crypto.subtle) {
            const encoder = new TextEncoder();
            const data = encoder.encode(String(plainText));
            const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
            return Array.from(new Uint8Array(hashBuffer))
                .map(b => b.toString(16).padStart(2, '0'))
                .join('');
        }
        return 'fallback_' + btoa(unescape(encodeURIComponent(String(plainText))));
    }

    function getSecurityConfig() {
        try {
            const raw = JSON.parse(localStorage.getItem(SECURITY_CONFIG_KEY));
            if (raw && typeof raw === 'object') {
                return {
                    maxAttempts: Math.max(2, Number(raw.maxAttempts) || 5),
                    lockoutMins: Math.max(1, Number(raw.lockoutMins) || 15),
                    idleMins: Math.max(0, Number(raw.idleMins ?? 10))
                };
            }
        } catch {}
        return DEFAULT_SECURITY_CONFIG;
    }

    function loadSecurityPolicyForm() {
        const cfg = getSecurityConfig();
        const maxEl = document.getElementById('secMaxAttemptsInput');
        const lockEl = document.getElementById('secLockoutMinsInput');
        const idleEl = document.getElementById('secIdleMinsInput');
        if (maxEl) maxEl.value = cfg.maxAttempts;
        if (lockEl) lockEl.value = cfg.lockoutMins;
        if (idleEl) idleEl.value = cfg.idleMins;
    }

    if (securityPolicyForm) {
        securityPolicyForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!isCurrentUserOwner()) return;
            const updated = {
                maxAttempts: Math.max(2, Number(document.getElementById('secMaxAttemptsInput').value) || 5),
                lockoutMins: Math.max(1, Number(document.getElementById('secLockoutMinsInput').value) || 15),
                idleMins: Math.max(0, Number(document.getElementById('secIdleMinsInput').value) || 0)
            };
            localStorage.setItem(SECURITY_CONFIG_KEY, JSON.stringify(updated));
            resetIdleAutoLockTimer();
            showToast('Z++ Security rules updated!');
        });
    }

    function getLockState() {
        try {
            return JSON.parse(localStorage.getItem(LOGIN_LOCK_STATE_KEY)) || { attempts: 0, lockedUntil: 0 };
        } catch {
            return { attempts: 0, lockedUntil: 0 };
        }
    }

    function saveLockState(state) {
        localStorage.setItem(LOGIN_LOCK_STATE_KEY, JSON.stringify(state));
    }

    function resetIdleAutoLockTimer() {
        clearTimeout(idleLockTimer);
        if (adminDashboard.classList.contains('hidden')) return;
        const cfg = getSecurityConfig();
        if (cfg.idleMins > 0) {
            idleLockTimer = setTimeout(() => {
                lockPortal();
                alert(`Z++ Security: Dashboard auto-locked after ${cfg.idleMins} minutes of inactivity.`);
            }, cfg.idleMins * 60 * 1000);
        }
    }

    ['mousemove', 'keydown', 'click', 'touchstart'].forEach(evt => {
        document.addEventListener(evt, resetIdleAutoLockTimer, { passive: true });
    });

    // === 0. CATEGORIES, STORE SETTINGS, AI CHAT FAQS & PROTECTED PROMO CODES ===
    function getStoredCategories() {
        try {
            const raw = localStorage.getItem(CATEGORIES_KEY);
            if (raw === null) {
                localStorage.setItem(CATEGORIES_KEY, JSON.stringify(DEFAULT_CATEGORIES));
                return DEFAULT_CATEGORIES;
            }
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_CATEGORIES;
        } catch {
            return DEFAULT_CATEGORIES;
        }
    }

    function saveStoredCategories(arr) {
        localStorage.setItem(CATEGORIES_KEY, JSON.stringify(arr));
    }

    function ensureCategoryExists(catName, subtitle = 'Explore Collection', icon = 'bx-category-alt') {
        const cleanName = String(catName || '').trim();
        if (!cleanName) return null;
        const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || ('cat-' + Date.now());
        const cats = getStoredCategories();
        const existing = cats.find(c => c.id === slug || c.name.toLowerCase() === cleanName.toLowerCase());
        if (existing) return existing;

        const newObj = { id: slug, name: cleanName, subtitle, icon };
        cats.push(newObj);
        saveStoredCategories(cats);
        return newObj;
    }

    function getCategoryNameById(catId) {
        const found = getStoredCategories().find(c => c.id === catId);
        return found ? found.name : (catId || 'General');
    }

    function populateCategoryDropdown() {
        if (!prodCategorySelect) return;
        const cats = getStoredCategories();
        const currentVal = prodCategorySelect.value;
        prodCategorySelect.innerHTML = cats.map(c =>
            `<option value="${escapeHTML(c.id)}">Category: ${escapeHTML(c.name)}</option>`
        ).join('');
        if (currentVal && cats.some(c => c.id === currentVal)) {
            prodCategorySelect.value = currentVal;
        }
    }

    function getStoreSettings() {
        try {
            const saved = JSON.parse(localStorage.getItem(STORE_SETTINGS_KEY));
            if (saved && typeof saved === 'object') {
                return { ...DEFAULT_STORE_SETTINGS, ...saved };
            }
        } catch {}
        return DEFAULT_STORE_SETTINGS;
    }

    function loadStoreSettingsForm() {
        const s = getStoreSettings();
        const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val ?? ''; };
        setVal('storeBannerInput', s.bannerText);
        setVal('storeHeroTitleInput', s.heroTitle);
        setVal('storeHeroSubtitleInput', s.heroSubtitle);
        setVal('storeWarrantyInput', s.warrantyText);
        setVal('storeCodFeeInput', s.codFee);
        setVal('storeDeliveryTextInput', s.deliveryText);
    }

    if (storeSettingsForm) {
        storeSettingsForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!isCurrentUserOwner()) return;
            const updated = {
                bannerText: document.getElementById('storeBannerInput').value.trim(),
                heroTitle: document.getElementById('storeHeroTitleInput').value.trim() || DEFAULT_STORE_SETTINGS.heroTitle,
                heroSubtitle: document.getElementById('storeHeroSubtitleInput').value.trim() || DEFAULT_STORE_SETTINGS.heroSubtitle,
                warrantyText: document.getElementById('storeWarrantyInput').value.trim() || DEFAULT_STORE_SETTINGS.warrantyText,
                codFee: Number(document.getElementById('storeCodFeeInput').value) || 350,
                deliveryText: document.getElementById('storeDeliveryTextInput').value.trim() || '3 se 4 working days'
            };
            localStorage.setItem(STORE_SETTINGS_KEY, JSON.stringify(updated));
            showToast('Storefront content & policies saved!');
        });
    }

    function getStoredChatFaqs() {
        try {
            const raw = localStorage.getItem(CHAT_FAQ_KEY);
            if (raw === null) {
                localStorage.setItem(CHAT_FAQ_KEY, JSON.stringify(DEFAULT_CHAT_FAQS));
                return DEFAULT_CHAT_FAQS;
            }
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : DEFAULT_CHAT_FAQS;
        } catch {
            return DEFAULT_CHAT_FAQS;
        }
    }

    function saveStoredChatFaqs(arr) {
        localStorage.setItem(CHAT_FAQ_KEY, JSON.stringify(arr));
    }

    function renderChatFaqsManager() {
        if (!chatFaqsManageList) return;
        const faqs = getStoredChatFaqs();
        chatFaqsManageList.innerHTML = faqs.map((f, idx) => `
            <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; padding:10px 14px; border-radius:10px; background:#FAF9F6; border:1px solid rgba(0,0,0,0.08);">
                <div>
                    <strong style="display:block; font-size:13.5px; color:#000;">Q: ${escapeHTML(f.q)}</strong>
                    <span style="font-size:12.5px; color:#555;">A: ${escapeHTML(f.a)}</span>
                </div>
                <button type="button" class="card-btn delete-btn del-faq-btn" data-faq-idx="${idx}" style="padding:6px 10px; font-size:12px;">
                    <i class='bx bx-trash'></i>
                </button>
            </div>
        `).join('');
    }

    if (addChatFaqForm) {
        addChatFaqForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!isCurrentUserOwner()) return;
            const q = document.getElementById('faqQuestionInput').value.trim();
            const a = document.getElementById('faqAnswerInput').value.trim();
            if (!q || !a) return;
            const faqs = getStoredChatFaqs();
            faqs.push({ q, a });
            saveStoredChatFaqs(faqs);
            addChatFaqForm.reset();
            renderChatFaqsManager();
            showToast('AI Support Q&A added!');
        });
    }

    if (chatFaqsManageList) {
        chatFaqsManageList.addEventListener('click', (e) => {
            const delBtn = e.target.closest('.del-faq-btn');
            if (!delBtn) return;
            const faqs = getStoredChatFaqs();
            faqs.splice(Number(delBtn.dataset.faqIdx), 1);
            saveStoredChatFaqs(faqs);
            renderChatFaqsManager();
            showToast('Q&A removed.');
        });
    }

    function getStoredPromos() {
        try {
            const raw = localStorage.getItem(PROMO_CODES_KEY);
            if (raw === null) {
                localStorage.setItem(PROMO_CODES_KEY, JSON.stringify(DEFAULT_PROMOS));
                return DEFAULT_PROMOS;
            }
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : DEFAULT_PROMOS;
        } catch {
            return DEFAULT_PROMOS;
        }
    }

    function saveStoredPromos(arr) {
        localStorage.setItem(PROMO_CODES_KEY, JSON.stringify(arr));
    }

    function renderPromosManager() {
        if (!promoCodesList) return;
        const promos = getStoredPromos();
        if (promos.length === 0) {
            promoCodesList.innerHTML = `<div class="empty-orders-state"><p>No promo codes created yet.</p></div>`;
            return;
        }
        promoCodesList.innerHTML = promos.map((p, idx) => {
            const isPublic = (p.visibility || 'private') === 'public';
            const minOrder = Number(p.minOrder) || 0;
            const maxCap = Number(p.maxDiscount) || 0;
            const maxUses = Number(p.maxUses) || 0;
            const usedCount = Number(p.usedCount) || 0;

            return `
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:14px 16px; border-radius:12px; background:#FAF9F6; border:1px solid rgba(0,0,0,0.08);">
                <div>
                    <div style="display:flex; align-items:center; flex-wrap:wrap; gap:6px;">
                        <span class="order-id-badge">${escapeHTML(p.code)}</span>
                        <strong style="font-size:14px;">${p.type === 'percent' ? `${p.value}% OFF` : `PKR ${Number(p.value).toLocaleString()}/- OFF`}</strong>
                        <span class="status-pill ${isPublic ? 'status-dispatched' : 'status-pending'}">
                            ${isPublic ? 'PUBLIC (Offers Page)' : 'PRIVATE / VIP (Hidden)'}
                        </span>
                        <span class="status-pill ${p.active ? 'status-confirmed' : 'status-cancelled'}">${p.active ? 'ACTIVE' : 'PAUSED'}</span>
                    </div>
                    <p style="font-size:12px; color:#555; margin-top:6px;">
                        Min Order: <strong>${minOrder > 0 ? `PKR ${minOrder.toLocaleString()}` : 'None'}</strong> •
                        Max Cap: <strong>${maxCap > 0 ? `PKR ${maxCap.toLocaleString()}` : 'None'}</strong> •
                        Uses: <strong>${usedCount}${maxUses > 0 ? ` / ${maxUses}` : ' (Unlimited)'}</strong> •
                        ${p.onePerPhone !== false ? '1 Use Per Phone' : 'Multi-Use'}
                    </p>
                </div>
                <div style="display:flex; gap:6px; flex-wrap:wrap;">
                    <button type="button" class="card-btn toggle-vis-btn" data-pidx="${idx}">
                        ${isPublic ? 'Make Private' : 'Make Public'}
                    </button>
                    <button type="button" class="card-btn toggle-promo-btn" data-pidx="${idx}">${p.active ? 'Pause' : 'Activate'}</button>
                    <button type="button" class="card-btn delete-btn del-promo-btn" data-pidx="${idx}"><i class='bx bx-trash'></i></button>
                </div>
            </div>
        `}).join('');
    }

    if (addPromoForm) {
        addPromoForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!isCurrentUserOwner()) return;
            const code = document.getElementById('promoCodeNameInput').value.trim().toUpperCase();
            const visibility = document.getElementById('promoVisibilitySelect').value;
            const type = document.getElementById('promoTypeSelect').value;
            let value = Number(document.getElementById('promoValueInput').value) || 0;
            const minOrder = Math.max(0, Number(document.getElementById('promoMinOrderInput').value) || 0);
            const maxDiscount = Math.max(0, Number(document.getElementById('promoMaxCapInput').value) || 0);
            const maxUses = Math.max(0, Number(document.getElementById('promoMaxUsesInput').value) || 0);
            const onePerPhone = document.getElementById('promoOnePerPhoneCheck').checked;

            if (!code || value <= 0) return;
            if (type === 'percent' && value > 95) {
                value = 95;
                showToast('Percentage capped at 95% to prevent zero-rupee orders.');
            }

            const promos = getStoredPromos().filter(p => p.code !== code);
            promos.unshift({
                code,
                visibility,
                type,
                value,
                minOrder,
                maxDiscount,
                maxUses,
                usedCount: 0,
                onePerPhone,
                usedPhones: [],
                active: true
            });
            saveStoredPromos(promos);
            addPromoForm.reset();
            document.getElementById('promoOnePerPhoneCheck').checked = true;
            renderPromosManager();
            showToast(`${visibility === 'private' ? 'Private VIP' : 'Public'} promo "${code}" created!`);
        });
    }

    if (promoCodesList) {
        promoCodesList.addEventListener('click', (e) => {
            const visBtn = e.target.closest('.toggle-vis-btn');
            if (visBtn) {
                const promos = getStoredPromos();
                const idx = Number(visBtn.dataset.pidx);
                if (promos[idx]) {
                    promos[idx].visibility = (promos[idx].visibility || 'private') === 'public' ? 'private' : 'public';
                    saveStoredPromos(promos);
                    renderPromosManager();
                    showToast(`"${promos[idx].code}" is now ${promos[idx].visibility.toUpperCase()}.`);
                }
                return;
            }
            const tBtn = e.target.closest('.toggle-promo-btn');
            if (tBtn) {
                const promos = getStoredPromos();
                const idx = Number(tBtn.dataset.pidx);
                if (promos[idx]) {
                    promos[idx].active = !promos[idx].active;
                    saveStoredPromos(promos);
                    renderPromosManager();
                    showToast(`Promo "${promos[idx].code}" ${promos[idx].active ? 'activated' : 'paused'}.`);
                }
                return;
            }
            const dBtn = e.target.closest('.del-promo-btn');
            if (dBtn) {
                const promos = getStoredPromos();
                promos.splice(Number(dBtn.dataset.pidx), 1);
                saveStoredPromos(promos);
                renderPromosManager();
                showToast('Promo code deleted.');
            }
        });
    }

    function renderCategoriesManager() {
        populateCategoryDropdown();
        if (!categoriesManageList) return;
        const cats = getStoredCategories();
        const ownerMode = isCurrentUserOwner();

        categoriesManageList.innerHTML = cats.map(c => `
            <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:12px 14px; border:1px solid rgba(0,0,0,0.08); border-radius:12px; background:#FAF9F6;">
                <div style="display:flex; align-items:center; gap:10px;">
                    <div style="width:36px; height:36px; border-radius:9px; background:#000; color:#fff; display:flex; align-items:center; justify-content:center; font-size:18px;">
                        <i class='bx ${escapeHTML(c.icon || 'bx-shopping-bag')}'></i>
                    </div>
                    <div>
                        <strong style="display:block; font-size:14px;">${escapeHTML(c.name)}</strong>
                        <span style="font-size:12px; color:#666;">${escapeHTML(c.subtitle || '')}</span>
                    </div>
                </div>
                ${ownerMode && cats.length > 1 ? `
                    <button type="button" class="card-btn delete-btn del-cat-btn" data-cat-id="${escapeHTML(c.id)}" style="padding:6px 10px; font-size:12px;">
                        <i class='bx bx-trash'></i>
                    </button>
                ` : ''}
            </div>
        `).join('');
    }

    if (addCategoryForm) {
        addCategoryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('catNameInput').value.trim();
            const subtitle = document.getElementById('catSubtitleInput').value.trim();
            const icon = document.getElementById('catIconSelect').value || 'bx-shopping-bag';
            if (!name) return;

            const created = ensureCategoryExists(name, subtitle, icon);
            addCategoryForm.reset();
            renderCategoriesManager();
            if (created) {
                showToast(`Category "${created.name}" ready!`);
            }
        });
    }

    if (categoriesManageList) {
        categoriesManageList.addEventListener('click', (e) => {
            const delBtn = e.target.closest('.del-cat-btn');
            if (!delBtn) return;
            const catId = delBtn.dataset.catId;
            const cats = getStoredCategories();
            const target = cats.find(c => c.id === catId);
            if (!target) return;
            if (!confirm(`Delete category "${target.name}"?`)) return;

            saveStoredCategories(cats.filter(c => c.id !== catId));
            renderCategoriesManager();
            showToast(`Category "${target.name}" removed.`);
        });
    }

    // === 1. OWNER CREDENTIALS STORAGE (SHA-256 HASHED) ===
    async function getOwnerCredentials() {
        try {
            const saved = JSON.parse(localStorage.getItem(OWNER_CREDS_KEY));
            if (saved && saved.username && saved.passwordHash) {
                return saved;
            }
        } catch {}
        const defaultHash = await sha256Hex(DEFAULT_OWNER_PASS);
        const initial = { username: DEFAULT_OWNER_USER, passwordHash: defaultHash };
        localStorage.setItem(OWNER_CREDS_KEY, JSON.stringify(initial));
        return initial;
    }

    async function saveOwnerCredentials(username, newPlainPassword) {
        const hash = await sha256Hex(newPlainPassword);
        localStorage.setItem(OWNER_CREDS_KEY, JSON.stringify({ username, passwordHash: hash }));
    }

    async function populateOwnerCredentialsForm() {
        if (!ownerNewUsernameInput) return;
        const creds = await getOwnerCredentials();
        ownerNewUsernameInput.value = creds.username;
    }

    // === 2. ONE-TIME DEFAULT INVENTORY SEED ===
    function ensureDefaultInventory() {
        const raw = localStorage.getItem(INVENTORY_KEY);
        if (raw === null && !localStorage.getItem(SEED_DONE_FLAG)) {
            saveStoredInventory([
                {
                    id: 'prod-1',
                    sku: 'KPK-A70',
                    brand: 'A4TECH BLOODY',
                    name: 'A4Tech Bloody A70 Gaming Mouse',
                    category: 'gaming-mice',
                    categoryLabel: 'Gaming Mice',
                    price: 4899,
                    cost: 3400,
                    stock: 27,
                    img: '../Assets/bloodyA70.jpg',
                    specs: '0.2ms Light Strike Optical Switches • Drag-Click Grip • 10,000 CPI Sensor • Metal X\'Glide Armor Boot.',
                    variants: [
                        { id: 'v-1', name: 'Plain Matte Texture', price: 4899, stock: 15, img: '../Assets/bloodyA70.jpg' },
                        { id: 'v-2', name: 'Lighting RGB Texture', price: 4899, stock: 12, img: '../Assets/bloodyA70-light.jpg' }
                    ]
                }
            ]);
            localStorage.setItem(SEED_DONE_FLAG, 'done');
        }
    }

    // === 3. ROLE-BASED AUTHENTICATION & BRUTE-FORCE LOCKOUT ===
    function getStoredStaff() {
        try {
            const parsed = JSON.parse(localStorage.getItem(STAFF_KEY));
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    function saveStoredStaff(arr) {
        localStorage.setItem(STAFF_KEY, JSON.stringify(arr));
    }

    function applyRolePermissions(sessionObj) {
        const isOwner = sessionObj.role === 'OWNER';
        if (activeRoleBadge) {
            activeRoleBadge.textContent = isOwner
                ? `OWNER (${sessionObj.name.toUpperCase()})`
                : `${sessionObj.name.toUpperCase()} (${sessionObj.role.toUpperCase()})`;
        }

        document.querySelectorAll('.owner-only-el').forEach((el) => {
            el.classList.toggle('hidden', !isOwner);
        });

        if (revenueStatCard) {
            revenueStatCard.classList.toggle('hidden', !isOwner);
        }
    }

    function unlockPortal(sessionObj) {
        sessionStorage.setItem(SESSION_ROLE_KEY, JSON.stringify(sessionObj));
        saveLockState({ attempts: 0, lockedUntil: 0 });
        loginScreen.classList.add('hidden');
        adminDashboard.classList.remove('hidden');
        loginError.classList.remove('visible');
        if (adminUsernameInput) adminUsernameInput.value = '';
        adminPasswordInput.value = '';
        getStoredCategories();
        getStoredChatFaqs();
        getStoredPromos();
        ensureDefaultInventory();
        applyRolePermissions(sessionObj);
        loadPaymentSettingsForm();
        loadStoreSettingsForm();
        loadSecurityPolicyForm();
        populateOwnerCredentialsForm();
        resetIdleAutoLockTimer();
        renderAll();
    }

    function lockPortal() {
        clearTimeout(idleLockTimer);
        stopCameraScanner();
        sessionStorage.removeItem(SESSION_ROLE_KEY);
        adminDashboard.classList.add('hidden');
        loginScreen.classList.remove('hidden');
        if (adminUsernameInput) adminUsernameInput.value = '';
        adminPasswordInput.value = '';
    }

    try {
        const savedSession = JSON.parse(sessionStorage.getItem(SESSION_ROLE_KEY));
        if (savedSession && savedSession.role) {
            unlockPortal(savedSession);
        }
    } catch {}

    adminLoginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const secCfg = getSecurityConfig();
        const lockState = getLockState();
        const now = Date.now();

        if (lockState.lockedUntil && now < lockState.lockedUntil) {
            const minsLeft = Math.ceil((lockState.lockedUntil - now) / 60000);
            if (loginErrorText) {
                loginErrorText.textContent = `Z++ Lockout Active: Too many failed attempts. Try again in ${minsLeft} min(s).`;
            }
            loginError.classList.add('visible');
            return;
        }

        const enteredUser = adminUsernameInput ? adminUsernameInput.value.trim() : '';
        const enteredPass = adminPasswordInput.value.trim();
        const ownerCreds = await getOwnerCredentials();
        const enteredPassHash = await sha256Hex(enteredPass);

        if (
            enteredUser.toLowerCase() === ownerCreds.username.toLowerCase() &&
            enteredPassHash === ownerCreds.passwordHash
        ) {
            unlockPortal({ role: 'OWNER', name: ownerCreds.username });
            showToast(`Welcome back, ${ownerCreds.username}!`);
            return;
        }

        if (!enteredUser) {
            const matchedStaff = getStoredStaff().find((s) => s.key === enteredPass);
            if (matchedStaff) {
                unlockPortal({ role: matchedStaff.role, name: matchedStaff.name });
                showToast(`Welcome ${matchedStaff.name}!`);
                return;
            }
        }

        const nextAttempts = (lockState.attempts || 0) + 1;
        if (nextAttempts >= secCfg.maxAttempts) {
            const lockUntil = now + (secCfg.lockoutMins * 60 * 1000);
            saveLockState({ attempts: nextAttempts, lockedUntil: lockUntil });
            if (loginErrorText) {
                loginErrorText.textContent = `Z++ Security Lock: ${secCfg.maxAttempts} failed tries. Locked for ${secCfg.lockoutMins} minutes.`;
            }
        } else {
            saveLockState({ attempts: nextAttempts, lockedUntil: 0 });
            const remaining = secCfg.maxAttempts - nextAttempts;
            if (loginErrorText) {
                loginErrorText.textContent = `Incorrect credentials. ${remaining} attempt(s) left before lockout.`;
            }
        }

        loginError.classList.add('visible');
        adminPasswordInput.focus();
        adminPasswordInput.select();
    });

    togglePassBtn.addEventListener('click', () => {
        const isPassword = adminPasswordInput.type === 'password';
        adminPasswordInput.type = isPassword ? 'text' : 'password';
        togglePassBtn.innerHTML = isPassword ? "<i class='bx bx-hide'></i>" : "<i class='bx bx-show'></i>";
    });

    logoutBtn.addEventListener('click', lockPortal);

    if (ownerCredentialsForm) {
        ownerCredentialsForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            if (!isCurrentUserOwner()) return;

            const newUsername = ownerNewUsernameInput.value.trim();
            const currentPass = ownerCurrentPasswordInput.value.trim();
            const newPass = ownerNewPasswordInput.value.trim();
            const currentCreds = await getOwnerCredentials();
            const currentPassHash = await sha256Hex(currentPass);

            if (!newUsername || !newPass) {
                showToast('Username and new password cannot be empty.');
                return;
            }

            if (currentPassHash !== currentCreds.passwordHash) {
                showToast('Current password is incorrect!');
                ownerCurrentPasswordInput.focus();
                return;
            }

            if (newPass.length < 4) {
                showToast('New password must be at least 4 characters.');
                return;
            }

            await saveOwnerCredentials(newUsername, newPass);
            const updatedSession = { role: 'OWNER', name: newUsername };
            sessionStorage.setItem(SESSION_ROLE_KEY, JSON.stringify(updatedSession));
            applyRolePermissions(updatedSession);

            ownerCurrentPasswordInput.value = '';
            ownerNewPasswordInput.value = '';
            showToast('Owner credentials encrypted & updated!');
        });
    }

    // === 4. TABS NAVIGATION ===
    const tabBtns = document.querySelectorAll('.admin-tab-btn');
    const tabPanels = document.querySelectorAll('.admin-tab-panel');

    tabBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const targetId = btn.dataset.tab;
            tabBtns.forEach((b) => {
                b.style.background = '#FFFFFF';
                b.style.color = '#111111';
                b.style.borderColor = 'rgba(0,0,0,0.16)';
            });
            btn.style.background = '#000000';
            btn.style.color = '#FFFFFF';
            btn.style.borderColor = '#000000';

            tabPanels.forEach((panel) => {
                panel.classList.toggle('hidden', panel.id !== targetId);
            });
        });
    });

    // === 5. STORAGE HELPERS ===
    function getStoredOrders() {
        try {
            const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    function saveStoredOrders(arr) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
    }

    function getStoredMessages() {
        try {
            const parsed = JSON.parse(localStorage.getItem(MESSAGES_KEY));
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    function saveStoredMessages(arr) {
        localStorage.setItem(MESSAGES_KEY, JSON.stringify(arr));
    }

    function getStoredInventory() {
        try {
            const parsed = JSON.parse(localStorage.getItem(INVENTORY_KEY));
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    function saveStoredInventory(arr) {
        localStorage.setItem(INVENTORY_KEY, JSON.stringify(arr));
        localStorage.setItem(SEED_DONE_FLAG, 'done');
    }

    function getPaymentAccounts() {
        try {
            return JSON.parse(localStorage.getItem(PAYMENTS_KEY)) || {
                bankName: '', bankTitle: '', bankAcc: '', epTitle: '', epNum: '', jcTitle: '', jcNum: ''
            };
        } catch {
            return { bankName: '', bankTitle: '', bankAcc: '', epTitle: '', epNum: '', jcTitle: '', jcNum: '' };
        }
    }

    function loadPaymentSettingsForm() {
        const acc = getPaymentAccounts();
        const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
        setVal('payBankName', acc.bankName);
        setVal('payBankTitle', acc.bankTitle);
        setVal('payBankAcc', acc.bankAcc);
        setVal('payEpTitle', acc.epTitle);
        setVal('payEpNum', acc.epNum);
        setVal('payJcTitle', acc.jcTitle);
        setVal('payJcNum', acc.jcNum);
    }

    if (paymentSettingsForm) {
        paymentSettingsForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const updated = {
                bankName: document.getElementById('payBankName').value.trim(),
                bankTitle: document.getElementById('payBankTitle').value.trim(),
                bankAcc: document.getElementById('payBankAcc').value.trim(),
                epTitle: document.getElementById('payEpTitle').value.trim(),
                epNum: document.getElementById('payEpNum').value.trim(),
                jcTitle: document.getElementById('payJcTitle').value.trim(),
                jcNum: document.getElementById('payJcNum').value.trim()
            };
            localStorage.setItem(PAYMENTS_KEY, JSON.stringify(updated));
            showToast('Payment accounts saved!');
        });
    }

    // === 6. FORMATTING HELPERS ===
    function parseNumericPrice(order) {
        if (typeof order.totalPrice === 'number') return order.totalPrice;
        if (typeof order.total === 'number') return order.total;
        const cleaned = parseInt(String(order.totalPrice || order.total || '0').replace(/[^0-9]/g, ''), 10);
        return isNaN(cleaned) ? 0 : cleaned;
    }

    function formatPKR(amount) {
        return `PKR ${Number(amount || 0).toLocaleString('en-PK')}/-`;
    }

    function escapeHTML(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function isCurrentUserOwner() {
        try {
            const s = JSON.parse(sessionStorage.getItem(SESSION_ROLE_KEY));
            return s && s.role === 'OWNER';
        } catch {
            return false;
        }
    }

    function getStatusBadgeClass(status) {
        switch (status) {
            case 'Confirmed': return 'status-confirmed';
            case 'Dispatched': return 'status-dispatched';
            case 'Delivered': return 'status-delivered';
            case 'Cancelled': return 'status-cancelled';
            default: return 'status-pending';
        }
    }

    function updateStats(allOrders) {
        const totalCount = allOrders.length;
        const pendingCount = allOrders.filter(o => (o.status || 'Pending Contact') === 'Pending Contact').length;
        const totalStock = getStoredInventory().reduce((sum, p) => sum + getProductTotalStock(p), 0);
        const totalRevenue = allOrders.reduce((sum, o) => o.status === 'Cancelled' ? sum : sum + parseNumericPrice(o), 0);

        statTotalOrders.textContent = totalCount;
        statPendingOrders.textContent = pendingCount;
        if (statTotalStock) statTotalStock.textContent = totalStock;
        statTotalRevenue.textContent = formatPKR(totalRevenue);
    }

    // === 7. RENDER ORDERS ===
    function renderDashboard() {
        const allOrders = getStoredOrders();
        updateStats(allOrders);
        const ownerMode = isCurrentUserOwner();

        const searchQuery = orderSearchInput.value.trim().toLowerCase();
        const statusFilter = statusFilterSelect.value;

        const filteredOrders = allOrders.filter((order) => {
            const currentStatus = order.status || 'Pending Contact';
            const matchesStatus = statusFilter === 'all' || currentStatus === statusFilter;
            const searchableText = [
                order.orderId, order.id, order.customerName, order.name,
                order.customerPhone, order.phone, order.customerCity, order.city,
                order.product, order.variant, order.trackingNumber
            ].filter(Boolean).join(' ').toLowerCase();

            return matchesStatus && (!searchQuery || searchableText.includes(searchQuery));
        });

        filteredCountText.textContent = `Showing ${filteredOrders.length} ${filteredOrders.length === 1 ? 'order' : 'orders'}`;

        if (filteredOrders.length === 0) {
            ordersList.innerHTML = '';
            emptyOrdersState.classList.remove('hidden');
            return;
        }

        emptyOrdersState.classList.add('hidden');

        ordersList.innerHTML = filteredOrders.map((order) => {
            const orderId = order.orderId || order.id || 'KPK-UNKNOWN';
            if (!orderPaymentToggles[orderId]) {
                orderPaymentToggles[orderId] = { bank: false, ep: true, jc: true };
            }
            const tgl = orderPaymentToggles[orderId];

            const dateStr = order.date || 'Just now';
            const status = order.status || 'Pending Contact';
            const badgeClass = getStatusBadgeClass(status);
            const product = order.product || 'Product';
            const variant = order.variant || 'Standard';
            const qty = order.quantity || 1;
            const totalFormatted = formatPKR(parseNumericPrice(order));
            const paymentMethod = order.payment || 'Cash on Delivery (COD)';
            const name = order.customerName || 'N/A';
            const phone = order.customerPhone || 'N/A';
            const city = order.city || 'N/A';
            const address = order.address || 'N/A';

            const courierName = order.courierName || '';
            const trackingNum = order.trackingNumber || '';
            const courierUrl = order.courierUrl || '';

            const toggleBtnStyle = (active) => active
                ? 'background:#000; color:#fff; border:1px solid #000;'
                : 'background:#FAF9F6; color:#555; border:1px solid #ccc;';

            return `
            <article class="order-item-card" data-order-id="${escapeHTML(orderId)}">
                <div class="order-card-top">
                    <div class="order-id-group">
                        <span class="order-id-badge">${escapeHTML(orderId)}</span>
                        <span class="order-date-text"><i class='bx bx-time-five'></i> ${escapeHTML(dateStr)}</span>
                    </div>
                    <span class="status-pill ${badgeClass}">${escapeHTML(status)}</span>
                </div>

                <div class="order-card-body">
                    <div class="detail-block">
                        <h5>Product &amp; Payment</h5>
                        <p><strong>${escapeHTML(product)}</strong></p>
                        <p>Items: ${escapeHTML(variant)} &times; <strong>${escapeHTML(qty)}</strong></p>
                        <p class="price-highlight">${escapeHTML(totalFormatted)}</p>
                        <span class="payment-tag">${escapeHTML(paymentMethod)}</span>
                    </div>

                    <div class="detail-block">
                        <h5>Customer &amp; Delivery</h5>
                        <p><strong>${escapeHTML(name)}</strong></p>
                        <p><i class='bx bx-phone'></i> ${escapeHTML(phone)}</p>
                        <p><i class='bx bx-map-pin'></i> <strong>${escapeHTML(city)}</strong> — ${escapeHTML(address)}</p>
                    </div>

                    <div class="detail-block">
                        <h5>Courier Dispatch &amp; Tracking</h5>
                        <div style="display:flex; flex-direction:column; gap:6px;">
                            <input type="text" class="courier-name-input" data-id="${escapeHTML(orderId)}" value="${escapeHTML(courierName)}" placeholder="Courier (e.g. TCS, Leopards, PostEx)" style="padding:7px 10px; border:1px solid #ccc; border-radius:7px; font-size:12.5px;">
                            <input type="text" class="courier-cn-input" data-id="${escapeHTML(orderId)}" value="${escapeHTML(trackingNum)}" placeholder="Tracking Number (CN)" style="padding:7px 10px; border:1px solid #ccc; border-radius:7px; font-size:12.5px;">
                            <input type="url" class="courier-url-input" data-id="${escapeHTML(orderId)}" value="${escapeHTML(courierUrl)}" placeholder="Courier Tracking Website URL" style="padding:7px 10px; border:1px solid #ccc; border-radius:7px; font-size:12.5px;">
                            <button type="button" class="card-btn save-courier-btn" data-id="${escapeHTML(orderId)}" style="justify-content:center; font-size:12px; padding:7px;">
                                <i class='bx bxs-truck'></i> Save Courier &amp; Mark Dispatched
                            </button>
                        </div>
                    </div>
                </div>

                <div style="background:#FAF9F6; border:1px solid rgba(0,0,0,0.07); border-radius:10px; padding:10px 14px; margin-bottom:12px; display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:10px;">
                    <span style="font-size:12px; font-weight:600; color:#444;">Include Payment Accounts in Confirmation Copy:</span>
                    <div style="display:flex; gap:6px; flex-wrap:wrap;">
                        <button type="button" class="card-btn pay-toggle-btn" data-id="${escapeHTML(orderId)}" data-method="bank" style="${toggleBtnStyle(tgl.bank)} padding:5px 10px; font-size:12px;">
                            ${tgl.bank ? '✓' : '+'} Bank
                        </button>
                        <button type="button" class="card-btn pay-toggle-btn" data-id="${escapeHTML(orderId)}" data-method="ep" style="${toggleBtnStyle(tgl.ep)} padding:5px 10px; font-size:12px;">
                            ${tgl.ep ? '✓' : '+'} EasyPaisa
                        </button>
                        <button type="button" class="card-btn pay-toggle-btn" data-id="${escapeHTML(orderId)}" data-method="jc" style="${toggleBtnStyle(tgl.jc)} padding:5px 10px; font-size:12px;">
                            ${tgl.jc ? '✓' : '+'} JazzCash
                        </button>
                    </div>
                </div>

                <div class="order-card-actions">
                    <div class="status-updater">
                        <label for="status-${escapeHTML(orderId)}">Status:</label>
                        <select id="status-${escapeHTML(orderId)}" class="status-select" data-id="${escapeHTML(orderId)}">
                            <option value="Pending Contact" ${status === 'Pending Contact' ? 'selected' : ''}>Pending Contact</option>
                            <option value="Confirmed" ${status === 'Confirmed' ? 'selected' : ''}>Confirmed</option>
                            <option value="Dispatched" ${status === 'Dispatched' ? 'selected' : ''}>Dispatched</option>
                            <option value="Delivered" ${status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                            <option value="Cancelled" ${status === 'Cancelled' ? 'selected' : ''}>Cancelled</option>
                        </select>
                    </div>

                    <div class="action-btns-group">
                        <button type="button" class="card-btn copy-confirm-msg-btn" data-id="${escapeHTML(orderId)}" style="background:#000; color:#fff; border-color:#000;">
                            <i class='bx bxl-whatsapp'></i> Copy Confirmation Msg
                        </button>
                        <button type="button" class="card-btn copy-track-msg-btn" data-id="${escapeHTML(orderId)}">
                            <i class='bx bxs-truck'></i> Copy Courier Tracking Msg
                        </button>
                        <button type="button" class="card-btn copy-phone-btn" data-phone="${escapeHTML(phone)}">
                            <i class='bx bx-copy'></i> Phone
                        </button>
                        ${ownerMode ? `<button type="button" class="card-btn delete-btn" data-id="${escapeHTML(orderId)}"><i class='bx bx-trash'></i></button>` : ''}
                    </div>
                </div>
            </article>`;
        }).join('');
    }

    // === 8. RENDER INVENTORY & VARIANT STOCK ===
    function renderInventory() {
        const rawItems = getStoredInventory();
        const ownerMode = isCurrentUserOwner();
        if (!inventoryList) return;

        let mapped = rawItems.map((item, idx) => ({ ...item, _origIndex: idx }));

        const invQuery = (inventorySearchInput ? inventorySearchInput.value : '').trim().toLowerCase();
        const invSort = inventorySortSelect ? inventorySortSelect.value : 'newest';

        if (invQuery) {
            mapped = mapped.filter((item) => {
                const catLabel = item.categoryLabel || getCategoryNameById(item.category);
                const variantStr = (item.variants || []).map(v => v.name).join(' ');
                const hay = `${item.name || ''} ${item.brand || ''} ${item.sku || ''} ${catLabel} ${variantStr}`.toLowerCase();
                return hay.includes(invQuery);
            });
        }

        if (invSort === 'price-asc') {
            mapped.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
        } else if (invSort === 'price-desc') {
            mapped.sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
        } else if (invSort === 'stock-asc') {
            mapped.sort((a, b) => getProductTotalStock(a) - getProductTotalStock(b));
        } else if (invSort === 'name-asc') {
            mapped.sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
        }

        if (inventoryCountBadge) {
            inventoryCountBadge.textContent = `${mapped.length} ${mapped.length === 1 ? 'Product' : 'Products'}`;
        }

        if (mapped.length === 0) {
            inventoryList.innerHTML = `
                <div class="empty-orders-state">
                    <div class="empty-icon"><i class='bx bx-box'></i></div>
                    <h4>No Products in Inventory</h4>
                    <p>Use the form above to add new products and editions/color variants.</p>
                </div>
            `;
            return;
        }

        inventoryList.innerHTML = mapped.map((item) => {
            const totalStock = getProductTotalStock(item);
            const lowStock = totalStock <= 3;
            const profit = (Number(item.price) || 0) - (Number(item.cost) || 0);
            const qrImgUrl = `https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=${encodeURIComponent(item.sku)}`;
            const catLabel = item.categoryLabel || getCategoryNameById(item.category);
            const brandLabel = String(item.brand || 'KHAREEDO OFFICIAL').toUpperCase();
            const variants = Array.isArray(item.variants) ? item.variants : [];

            const variantsPillsHtml = variants.length > 0
                ? `<div style="display:flex; flex-wrap:wrap; gap:6px; margin-top:8px;">
                    ${variants.map((v, vIdx) => `
                        <span style="display:inline-flex; align-items:center; gap:6px; font-size:11.5px; font-weight:600; padding:4px 9px; border-radius:8px; background:#FAF9F6; border:1px solid rgba(0,0,0,0.12);">
                            ${escapeHTML(v.name)}: <strong>PKR ${Number(v.price).toLocaleString()}</strong> (${Number(v.stock) || 0} left)
                            <button type="button" class="v-stock-adj-btn" data-pidx="${item._origIndex}" data-vidx="${vIdx}" data-delta="-1" style="border:1px solid #ccc; background:#fff; width:20px; height:20px; border-radius:4px; cursor:pointer;">-</button>
                            <button type="button" class="v-stock-adj-btn" data-pidx="${item._origIndex}" data-vidx="${vIdx}" data-delta="1" style="border:1px solid #ccc; background:#fff; width:20px; height:20px; border-radius:4px; cursor:pointer;">+</button>
                        </span>
                    `).join('')}
                   </div>`
                : '';

            return `
            <article class="order-item-card">
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px;">
                    <div style="display:flex; align-items:center; gap:14px; flex:1; min-width:260px;">
                        <img src="${escapeHTML(item.img || '../Assets/bloodyA70.jpg')}" alt="${escapeHTML(item.name)}" style="width:68px; height:68px; object-fit:contain; border-radius:10px; background:#FAF9F6; border:1px solid #eee; padding:6px;">
                        <div>
                            <div style="display:flex; gap:6px; flex-wrap:wrap; align-items:center;">
                                <span class="order-id-badge" style="font-size:11.5px; letter-spacing:0.8px;">${escapeHTML(brandLabel)}</span>
                                <span class="payment-tag" style="margin-top:0;">SKU: ${escapeHTML(item.sku)}</span>
                                <span class="payment-tag" style="margin-top:0;">${escapeHTML(catLabel)}</span>
                            </div>
                            <h4 style="font-size:16px; font-weight:700; margin-top:5px;">${escapeHTML(item.name)}</h4>
                            <p style="font-size:13.5px; color:#333;">
                                Base Price: <strong>${formatPKR(item.price)}</strong>
                                ${ownerMode && item.cost ? ` • Profit/Unit: <strong style="color:#027a48;">${formatPKR(profit)}</strong>` : ''}
                            </p>
                            ${variantsPillsHtml}
                        </div>
                    </div>

                    <div style="display:flex; align-items:center; gap:16px; flex-wrap:wrap;">
                        <div style="text-align:center; padding:8px 14px; border-radius:10px; background:${lowStock ? '#fef3f2' : '#ecfdf3'}; border:1px solid ${lowStock ? '#fecdca' : '#abefc6'};">
                            <span style="display:block; font-size:11px; font-weight:700; color:${lowStock ? '#b42318' : '#027a48'};">
                                ${lowStock ? 'LOW STOCK' : 'TOTAL STOCK'}
                            </span>
                            <strong style="font-size:20px; color:#111;">${totalStock}</strong>
                        </div>

                        ${variants.length === 0 ? `
                        <div style="display:flex; gap:6px;">
                            <button type="button" class="card-btn inv-qty-btn" data-sku="${escapeHTML(item.sku)}" data-delta="-1">-1</button>
                            <button type="button" class="card-btn inv-qty-btn" data-sku="${escapeHTML(item.sku)}" data-delta="1">+1</button>
                        </div>
                        ` : ''}

                        <div style="text-align:center; background:#FAF9F6; padding:6px; border-radius:8px; border:1px solid #eee;">
                            <img src="${qrImgUrl}" alt="QR ${escapeHTML(item.sku)}" style="width:64px; height:64px; display:block;">
                            <button type="button" class="card-btn print-qr-btn" data-sku="${escapeHTML(item.sku)}" data-name="${escapeHTML(item.name)}" data-price="${escapeHTML(item.price)}" style="margin-top:4px; padding:3px 7px; font-size:11px;">
                                <i class='bx bx-printer'></i> Print QR
                            </button>
                        </div>

                        <div style="display:flex; flex-direction:column; gap:6px;">
                            <button type="button" class="card-btn edit-prod-btn" data-index="${item._origIndex}"><i class='bx bx-edit'></i> Edit</button>
                            <button type="button" class="card-btn delete-btn del-prod-btn" data-index="${item._origIndex}"><i class='bx bx-trash'></i> Delete</button>
                        </div>
                    </div>
                </div>
            </article>`;
        }).join('');
    }

    if (inventorySearchInput) inventorySearchInput.addEventListener('input', renderInventory);
    if (inventorySortSelect) inventorySortSelect.addEventListener('change', renderInventory);

    function adjustStockBySku(skuCode, delta) {
        const cleanSku = String(skuCode || '').trim().toUpperCase();
        if (!cleanSku) return false;
        const items = getStoredInventory();
        const idx = items.findIndex((i) => String(i.sku || '').toUpperCase() === cleanSku);
        if (idx === -1) {
            showToast(`SKU "${cleanSku}" not found!`);
            return false;
        }
        if (Array.isArray(items[idx].variants) && items[idx].variants.length > 0) {
            items[idx].variants[0].stock = Math.max(0, (Number(items[idx].variants[0].stock) || 0) + delta);
            items[idx].stock = getProductTotalStock(items[idx]);
        } else {
            items[idx].stock = Math.max(0, (Number(items[idx].stock) || 0) + delta);
        }
        saveStoredInventory(items);
        renderInventory();
        updateStats(getStoredOrders());
        showToast(`${items[idx].name}: Total stock is now ${getProductTotalStock(items[idx])}`);
        return true;
    }

    qrStockInBtn?.addEventListener('click', () => {
        if (adjustStockBySku(qrScanInput.value, 1)) qrScanInput.value = '';
    });
    qrStockOutBtn?.addEventListener('click', () => {
        if (adjustStockBySku(qrScanInput.value, -1)) qrScanInput.value = '';
    });
    qrScanInput?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            if (adjustStockBySku(qrScanInput.value, 1)) qrScanInput.value = '';
        }
    });

    function stopCameraScanner() {
        if (scanInterval) {
            clearInterval(scanInterval);
            scanInterval = null;
        }
        if (cameraStream) {
            cameraStream.getTracks().forEach((t) => t.stop());
            cameraStream = null;
        }
        if (cameraScannerBox) cameraScannerBox.classList.add('hidden');
    }

    openCameraScanBtn?.addEventListener('click', async () => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            showToast('Camera access not supported in this browser.');
            return;
        }
        try {
            cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
            qrVideoPreview.srcObject = cameraStream;
            cameraScannerBox.classList.remove('hidden');

            if ('BarcodeDetector' in window) {
                const detector = new BarcodeDetector({ formats: ['qr_code', 'code_128', 'ean_13'] });
                scanInterval = setInterval(async () => {
                    try {
                        const codes = await detector.detect(qrVideoPreview);
                        if (codes.length > 0) {
                            const scannedVal = codes[0].rawValue;
                            qrScanInput.value = scannedVal;
                            cameraScanStatus.textContent = `Scanned: ${scannedVal}`;
                            adjustStockBySku(scannedVal, 1);
                            stopCameraScanner();
                        }
                    } catch {}
                }, 700);
            } else {
                cameraScanStatus.textContent = 'Camera active. Use USB scanner or type SKU above.';
            }
        } catch {
            showToast('Camera permission denied.');
        }
    });

    closeCameraScanBtn?.addEventListener('click', stopCameraScanner);

    function readFileAsDataURL(file) {
        return new Promise((resolve) => {
            if (!file) return resolve(null);
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(file);
        });
    }

    if (inventoryProductForm) {
        inventoryProductForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const editId = document.getElementById('editProductId').value;
            const sku = document.getElementById('prodSku').value.trim().toUpperCase();
            const brand = (document.getElementById('prodBrand').value.trim() || 'KHAREEDO OFFICIAL').toUpperCase();
            const name = document.getElementById('prodName').value.trim();
            const typedNewCat = prodNewCategoryInput ? prodNewCategoryInput.value.trim() : '';
            const specs = document.getElementById('prodSpecs')?.value.trim() || '';

            let category = prodCategorySelect.value || 'smartphones';
            let categoryLabel = getCategoryNameById(category);

            if (typedNewCat) {
                const createdCat = ensureCategoryExists(typedNewCat, 'Explore Collection', 'bx-category-alt');
                if (createdCat) {
                    category = createdCat.id;
                    categoryLabel = createdCat.name;
                    renderCategoriesManager();
                }
            }

            const basePrice = Number(document.getElementById('prodPrice').value) || 0;
            const cost = Number(document.getElementById('prodCost').value) || 0;
            const baseStock = Number(document.getElementById('prodStock').value) || 0;
            const mainFileInput = document.getElementById('prodImageFile');
            const mainImgData = await readFileAsDataURL(mainFileInput?.files?.[0]);

            // Collect Multi-Variant Rows
            const variantRows = Array.from(document.querySelectorAll('.variant-builder-row'));
            const variants = [];
            for (let i = 0; i < variantRows.length; i++) {
                const r = variantRows[i];
                const vName = r.querySelector('.vb-name')?.value.trim();
                if (!vName) continue;
                const vPrice = Number(r.querySelector('.vb-price')?.value) || basePrice;
                const vStock = Math.max(0, Number(r.querySelector('.vb-stock')?.value) || 0);
                const vFile = r.querySelector('.vb-file')?.files?.[0];
                const existingVImg = r.querySelector('.vb-existing-img')?.value || '';
                const uploadedVImg = await readFileAsDataURL(vFile);
                variants.push({
                    id: 'var-' + Date.now() + '-' + i,
                    name: vName,
                    price: vPrice,
                    stock: vStock,
                    img: uploadedVImg || existingVImg || mainImgData || ''
                });
            }

            const items = getStoredInventory();
            const resolvedMainImg = mainImgData || (variants[0]?.img) || null;
            const computedTotalStock = variants.length > 0
                ? variants.reduce((s, v) => s + v.stock, 0)
                : baseStock;
            const computedMinPrice = variants.length > 0
                ? Math.min(...variants.map(v => v.price))
                : basePrice;

            if (editId !== '') {
                const idx = items.findIndex((i, index) => String(i.id || index) === String(editId));
                if (idx !== -1) {
                    const finalImg = resolvedMainImg || items[idx].img || '../Assets/bloodyA70.jpg';
                    const finalizedVariants = variants.map(v => ({ ...v, img: v.img || finalImg }));
                    items[idx] = {
                        ...items[idx],
                        id: items[idx].id || ('prod-' + Date.now()),
                        sku,
                        brand,
                        name,
                        category,
                        categoryLabel,
                        price: computedMinPrice,
                        cost,
                        stock: computedTotalStock,
                        specs,
                        img: finalImg,
                        variants: finalizedVariants
                    };
                }
            } else {
                const finalImg = resolvedMainImg || '../Assets/bloodyA70.jpg';
                const finalizedVariants = variants.map(v => ({ ...v, img: v.img || finalImg }));
                items.unshift({
                    id: 'prod-' + Date.now(),
                    sku,
                    brand,
                    name,
                    category,
                    categoryLabel,
                    price: computedMinPrice,
                    cost,
                    stock: computedTotalStock,
                    specs,
                    img: finalImg,
                    variants: finalizedVariants
                });
            }

            saveStoredInventory(items);
            resetProductForm();
            renderInventory();
            updateStats(getStoredOrders());
            showToast(`Saved "${name}" (${variants.length > 0 ? variants.length + ' variants' : 'Single edition'})!`);
        });
    }

    if (inventoryList) {
        inventoryList.addEventListener('click', (e) => {
            const vAdjBtn = e.target.closest('.v-stock-adj-btn');
            if (vAdjBtn) {
                const pIdx = Number(vAdjBtn.dataset.pidx);
                const vIdx = Number(vAdjBtn.dataset.vidx);
                const delta = Number(vAdjBtn.dataset.delta);
                const items = getStoredInventory();
                if (items[pIdx]?.variants?.[vIdx]) {
                    items[pIdx].variants[vIdx].stock = Math.max(0, (Number(items[pIdx].variants[vIdx].stock) || 0) + delta);
                    items[pIdx].stock = getProductTotalStock(items[pIdx]);
                    saveStoredInventory(items);
                    renderInventory();
                    updateStats(getStoredOrders());
                    showToast(`${items[pIdx].variants[vIdx].name} stock updated!`);
                }
                return;
            }

            const qtyBtn = e.target.closest('.inv-qty-btn');
            if (qtyBtn) {
                adjustStockBySku(qtyBtn.dataset.sku, Number(qtyBtn.dataset.delta));
                return;
            }

            const printBtn = e.target.closest('.print-qr-btn');
            if (printBtn) {
                const { sku, name, price } = printBtn.dataset;
                const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(sku)}`;
                const w = window.open('', '_blank', 'width=360,height=420');
                w.document.write(`
                    <div style="font-family:sans-serif; text-align:center; padding:24px; border:2px dashed #000;">
                        <h3 style="margin:0 0 6px;">Khareedo.pk</h3>
                        <p style="margin:0 0 12px; font-size:14px;">${name}</p>
                        <img src="${qrUrl}" style="width:180px; height:180px;">
                        <p style="font-weight:700; margin:10px 0 4px;">SKU: ${sku}</p>
                        <p style="margin:0;">PKR ${Number(price).toLocaleString('en-PK')}/-</p>
                        <script>window.onload = () => { window.print(); };<\/script>
                    </div>
                `);
                w.document.close();
                return;
            }

            const editBtn = e.target.closest('.edit-prod-btn');
            if (editBtn) {
                const idx = Number(editBtn.dataset.index);
                const items = getStoredInventory();
                const item = items[idx];
                if (!item) return;
                populateCategoryDropdown();
                document.getElementById('editProductId').value = String(item.id || idx);
                document.getElementById('prodSku').value = item.sku || '';
                document.getElementById('prodBrand').value = String(item.brand || 'KHAREEDO OFFICIAL').toUpperCase();
                document.getElementById('prodName').value = item.name || '';
                prodCategorySelect.value = item.category || getStoredCategories()[0]?.id || 'smartphones';
                if (prodNewCategoryInput) prodNewCategoryInput.value = '';
                document.getElementById('prodPrice').value = item.price || '';
                document.getElementById('prodCost').value = item.cost || '';
                document.getElementById('prodStock').value = item.stock ?? 0;
                if (document.getElementById('prodSpecs')) document.getElementById('prodSpecs').value = item.specs || '';

                if (variantRowsContainer) {
                    variantRowsContainer.innerHTML = '';
                    (item.variants || []).forEach(v => addVariantBuilderRow(v));
                }

                document.getElementById('productFormHeading').textContent = `Editing: ${item.name}`;
                cancelEditProductBtn?.classList.remove('hidden');
                inventoryProductForm.scrollIntoView({ behavior: 'smooth' });
                return;
            }

            const delProdBtn = e.target.closest('.del-prod-btn');
            if (delProdBtn) {
                const idx = Number(delProdBtn.dataset.index);
                const items = getStoredInventory();
                const target = items[idx];
                if (!target) return;
                if (!confirm(`Permanently delete "${target.name}" from store & inventory?`)) return;

                items.splice(idx, 1);
                saveStoredInventory(items);
                renderInventory();
                updateStats(getStoredOrders());
                showToast(`"${target.name}" deleted!`);
            }
        });
    }

    // === 9. RENDER STAFF ACCESS MANAGER ===
    function renderStaff() {
        if (!staffList) return;
        const staff = getStoredStaff();
        if (staff.length === 0) {
            staffList.innerHTML = `<div class="empty-orders-state"><p>No staff accounts created yet. Add a staff access key above.</p></div>`;
            return;
        }
        staffList.innerHTML = staff.map((s) => `
            <article class="order-item-card" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
                <div>
                    <h4 style="font-size:15px; font-weight:700;">${escapeHTML(s.name)}</h4>
                    <span class="payment-tag">${escapeHTML(s.role)}</span>
                    <span style="margin-left:8px; font-size:12.5px; color:#555;">Access Key: <strong>${escapeHTML(s.key)}</strong></span>
                </div>
                <button type="button" class="card-btn delete-btn del-staff-btn" data-id="${escapeHTML(s.id)}">
                    <i class='bx bx-trash'></i> Revoke Access
                </button>
            </article>
        `).join('');
    }

    if (addStaffForm) {
        addStaffForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('staffNameInput').value.trim();
            const role = document.getElementById('staffRoleSelect').value;
            const key = document.getElementById('staffKeyInput').value.trim();
            const ownerCreds = await getOwnerCredentials();
            const keyHash = await sha256Hex(key);

            if (keyHash === ownerCreds.passwordHash || key === DEFAULT_OWNER_PASS) {
                showToast('Cannot use Owner password for staff.');
                return;
            }

            const staff = getStoredStaff();
            staff.unshift({ id: 'staff-' + Date.now(), name, role, key });
            saveStoredStaff(staff);
            addStaffForm.reset();
            renderStaff();
            showToast(`Staff access created for ${name}!`);
        });
    }

    staffList?.addEventListener('click', (e) => {
        const delBtn = e.target.closest('.del-staff-btn');
        if (!delBtn) return;
        saveStoredStaff(getStoredStaff().filter((s) => s.id !== delBtn.dataset.id));
        renderStaff();
        showToast('Staff access revoked.');
    });

    // === 10. RENDER VERIFIED BUYER MESSAGES ===
    function renderMessages() {
        const msgs = getStoredMessages();
        if (msgTabCount) msgTabCount.textContent = msgs.length;
        if (!messagesList || !emptyMessagesState) return;

        if (msgs.length === 0) {
            messagesList.innerHTML = '';
            emptyMessagesState.classList.remove('hidden');
            return;
        }

        emptyMessagesState.classList.add('hidden');
        const ownerMode = isCurrentUserOwner();
        messagesList.innerHTML = msgs.map((m) => `
            <article class="order-item-card">
                <div class="order-card-top">
                    <div class="order-id-group">
                        <span class="order-id-badge">${escapeHTML(m.orderId)}</span>
                        <span class="status-pill status-confirmed">${escapeHTML(m.orderStatus || 'Verified Buyer')}</span>
                        <span class="order-date-text">${escapeHTML(m.date)}</span>
                    </div>
                    ${ownerMode ? `<button type="button" class="card-btn delete-msg-btn" data-msg-id="${escapeHTML(m.id)}"><i class='bx bx-trash'></i> Delete</button>` : ''}
                </div>
                <div style="padding-top:12px;">
                    <p style="font-size:13.5px; margin-bottom:4px;"><strong>${escapeHTML(m.customerName)}</strong> (${escapeHTML(m.customerPhone)}) — <em>${escapeHTML(m.topic)}</em></p>
                    <p style="font-size:14px; color:#222; background:#FAF9F6; padding:12px; border-radius:8px; border:1px solid rgba(0,0,0,0.06);">${escapeHTML(m.message)}</p>
                </div>
            </article>
        `).join('');
    }

    function renderAll() {
        renderCategoriesManager();
        renderChatFaqsManager();
        renderPromosManager();
        renderDashboard();
        renderInventory();
        renderMessages();
        renderStaff();
    }

    window.addEventListener('storage', (e) => {
        if ([STORAGE_KEY, MESSAGES_KEY, INVENTORY_KEY, CATEGORIES_KEY, PROMO_CODES_KEY].includes(e.key)) {
            renderAll();
            showToast('New update synced!');
        }
    });

    // === 11. ORDER EVENTS ===
    orderSearchInput.addEventListener('input', renderDashboard);
    statusFilterSelect.addEventListener('change', renderDashboard);
    refreshOrdersBtn.addEventListener('click', () => {
        renderAll();
        showToast('Refreshed!');
    });

    ordersList.addEventListener('change', (e) => {
        if (e.target.classList.contains('status-select')) {
            const targetId = e.target.getAttribute('data-id');
            const orders = getStoredOrders();
            const idx = orders.findIndex(o => (o.orderId || o.id) === targetId);
            if (idx !== -1) {
                orders[idx].status = e.target.value;
                saveStoredOrders(orders);
                renderDashboard();
                showToast(`Updated to "${e.target.value}"`);
            }
        }
    });

    ordersList.addEventListener('click', (e) => {
        const toggleBtn = e.target.closest('.pay-toggle-btn');
        if (toggleBtn) {
            const id = toggleBtn.dataset.id;
            const method = toggleBtn.dataset.method;
            orderPaymentToggles[id][method] = !orderPaymentToggles[id][method];
            renderDashboard();
            return;
        }

        const saveCourierBtn = e.target.closest('.save-courier-btn');
        if (saveCourierBtn) {
            const id = saveCourierBtn.dataset.id;
            const card = saveCourierBtn.closest('.order-item-card');
            const cName = card.querySelector('.courier-name-input').value.trim();
            const cNum = card.querySelector('.courier-cn-input').value.trim();
            const cUrl = card.querySelector('.courier-url-input').value.trim();

            if (!cName || !cNum) {
                showToast('Please enter Courier Name and Tracking Number.');
                return;
            }

            const orders = getStoredOrders();
            const idx = orders.findIndex(o => (o.orderId || o.id) === id);
            if (idx !== -1) {
                orders[idx].courierName = cName;
                orders[idx].trackingNumber = cNum;
                orders[idx].courierUrl = cUrl;
                orders[idx].status = 'Dispatched';
                saveStoredOrders(orders);
                renderDashboard();
                showToast(`Courier saved & ${id} marked Dispatched!`);
            }
            return;
        }

        const confirmMsgBtn = e.target.closest('.copy-confirm-msg-btn');
        if (confirmMsgBtn) {
            const id = confirmMsgBtn.dataset.id;
            const order = getStoredOrders().find(o => (o.orderId || o.id) === id);
            if (!order) return;

            const acc = getPaymentAccounts();
            const settings = getStoreSettings();
            const codFee = Number(settings.codFee) || 350;
            const deliveryText = settings.deliveryText || '3 se 4 working days';

            const tgl = orderPaymentToggles[id] || { bank: false, ep: true, jc: true };
            const isCod = (order.payment || '').includes('COD');
            const totalAmount = parseNumericPrice(order);

            const payLines = [];
            if (tgl.bank && (acc.bankName || acc.bankAcc)) {
                payLines.push(`🏦 *Bank:* ${acc.bankName} | Title: ${acc.bankTitle} | Acc/IBAN: ${acc.bankAcc}`);
            }
            if (tgl.ep && acc.epNum) {
                payLines.push(`📱 *EasyPaisa:* ${acc.epNum} (${acc.epTitle})`);
            }
            if (tgl.jc && acc.jcNum) {
                payLines.push(`📱 *JazzCash:* ${acc.jcNum} (${acc.jcTitle})`);
            }

            const feeNote = isCod
                ? `COD order confirm karne ke liye *${formatPKR(codFee)}* advance delivery confirmation bhej kar screenshot share kar dein (baqi *${formatPKR(Math.max(0, totalAmount - codFee))}* parcel milne par dena hoga).`
                : `Full Advance order confirm karne ke liye *${formatPKR(totalAmount)}* bhej kar screenshot share kar dein.`;

            const msg = [
                `Assalam-o-Alaikum *${order.customerName}*!`,
                `Aapka *Khareedo.pk* par order receive ho gaya hai:`,
                ``,
                `🆔 *Order ID:* ${id}`,
                `📦 *Items:* ${order.variant} (x${order.quantity || 1})`,
                `💰 *Total:* ${formatPKR(totalAmount)} (${order.payment})`,
                `📍 *Address:* ${order.city} — ${order.address}`,
                `🚚 *Delivery:* ${deliveryText}`,
                ``,
                feeNote,
                payLines.length > 0 ? `\n*Payment Accounts:*\n${payLines.join('\n')}` : ''
            ].filter(Boolean).join('\n');

            copyToClipboard(msg, 'WhatsApp confirmation message copied!');
            return;
        }

        const trackMsgBtn = e.target.closest('.copy-track-msg-btn');
        if (trackMsgBtn) {
            const id = trackMsgBtn.dataset.id;
            const order = getStoredOrders().find(o => (o.orderId || o.id) === id);
            if (!order) return;

            if (!order.courierName || !order.trackingNumber) {
                showToast('Pehle Courier Name aur Tracking Number save karein.');
                return;
            }

            const settings = getStoreSettings();
            const deliveryText = settings.deliveryText || '3 se 4 working days';

            const msg = [
                `Assalam-o-Alaikum *${order.customerName}*!`,
                `Aapka *Khareedo.pk* order (*${id}*) dispatch kar diya gaya hai (Delivery: ${deliveryText}).`,
                ``,
                `🚚 *Courier Service:* ${order.courierName}`,
                `🔢 *Tracking Number (CN):* ${order.trackingNumber}`,
                order.courierUrl ? `🌐 *Track Parcel Online:* ${order.courierUrl}` : ''
            ].filter(Boolean).join('\n');

            copyToClipboard(msg, 'Courier tracking message copied!');
            return;
        }

        const copyPhoneBtn = e.target.closest('.copy-phone-btn');
        if (copyPhoneBtn) {
            const phone = copyPhoneBtn.getAttribute('data-phone');
            copyToClipboard(phone, `Copied: ${phone}`);
            return;
        }

        const deleteBtn = e.target.closest('.delete-btn');
        if (deleteBtn) {
            const targetId = deleteBtn.getAttribute('data-id');
            if (!confirm(`Delete Order ${targetId}?`)) return;
            saveStoredOrders(getStoredOrders().filter(o => (o.orderId || o.id) !== targetId));
            renderDashboard();
            showToast('Order deleted.');
        }
    });

    clearAllOrdersBtn.addEventListener('click', () => {
        if (getStoredOrders().length === 0) return;
        if (!confirm('Delete ALL stored orders?')) return;
        localStorage.removeItem(STORAGE_KEY);
        renderDashboard();
        showToast('All orders cleared.');
    });

    messagesList?.addEventListener('click', (e) => {
        const delBtn = e.target.closest('.delete-msg-btn');
        if (!delBtn) return;
        const msgId = delBtn.dataset.msgId;
        saveStoredMessages(getStoredMessages().filter(m => m.id !== msgId));
        renderMessages();
        showToast('Message deleted.');
    });

    clearAllMessagesBtn?.addEventListener('click', () => {
        if (getStoredMessages().length === 0) return;
        if (!confirm('Delete ALL buyer messages?')) return;
        localStorage.removeItem(MESSAGES_KEY);
        renderMessages();
        showToast('All messages cleared.');
    });

    function copyToClipboard(text, message) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(() => showToast(message));
        } else {
            const temp = document.createElement('textarea');
            temp.value = text;
            document.body.appendChild(temp);
            temp.select();
            document.execCommand('copy');
            document.body.removeChild(temp);
            showToast(message);
        }
    }

    function showToast(message) {
        adminToastText.textContent = message;
        adminToast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => adminToast.classList.remove('show'), 2500);
    }
});