/* ====================================================================
   KHAREEDO.PK — GLOBAL STOREFRONT ENGINE & Z++ SECURITY CORE (store-core.js)
==================================================================== */
(function () {
    const INVENTORY_KEY = 'khareedo_inventory';
    const CATEGORIES_KEY = 'khareedo_categories';
    const STORE_SETTINGS_KEY = 'khareedo_store_settings';
    const CHAT_FAQ_KEY = 'khareedo_chat_faqs';
    const CART_KEY = 'khareedo_cart';
    const ORDERS_KEY = 'khareedo_orders';

    const isInsideSubfolder = window.location.pathname.toLowerCase().includes('/orders/');
    const rootPrefix = isInsideSubfolder ? '../' : '';

    const DEFAULT_SETTINGS = {
        bannerText: 'Free Nationwide Delivery Across Pakistan • 100% Original Sealed Gear',
        codFee: 350,
        deliveryText: '3 se 4 working days',
        warrantyText: '7-Day Check & Replacement Warranty',
        heroTitle: 'Next-Gen Tech & Pro Gaming Gear.',
        heroSubtitle: '100% authentic hardware, verified nationwide delivery across Pakistan, and instant order-verified support.',
        supportEmail: 'support@khareedo.pk'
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
            a: 'Menu ya Footer mein "Track Order" par click karke apna Order ID (KPK-XXXXXX) aur Phone Number daalein—live status aur courier tracking link mil jayega.'
        },
        {
            q: 'Support team se kaise baat karun?',
            a: 'Aap Contact page par apna Order ID aur Phone Number verify karke seedha hamari support team ko message bhej sakte hain.'
        }
    ];

    function escapeHTML(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function getStoreSettings() {
        try {
            const raw = JSON.parse(localStorage.getItem(STORE_SETTINGS_KEY));
            if (raw && typeof raw === 'object') {
                return { ...DEFAULT_SETTINGS, ...raw };
            }
        } catch {}
        return DEFAULT_SETTINGS;
    }

    function getChatFaqs() {
        try {
            const raw = JSON.parse(localStorage.getItem(CHAT_FAQ_KEY));
            if (Array.isArray(raw) && raw.length > 0) return raw;
        } catch {}
        return DEFAULT_CHAT_FAQS;
    }

    function getInventory() {
        try {
            const raw = JSON.parse(localStorage.getItem(INVENTORY_KEY));
            return Array.isArray(raw) ? raw : [];
        } catch {
            return [];
        }
    }

    function getProductTotalStock(item) {
        if (Array.isArray(item.variants) && item.variants.length > 0) {
            return item.variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
        }
        return Number(item.stock) || 0;
    }

    function getAvailableInventory() {
        return getInventory().filter(item => getProductTotalStock(item) > 0);
    }

    function getCategories() {
        try {
            const raw = JSON.parse(localStorage.getItem(CATEGORIES_KEY));
            return Array.isArray(raw) ? raw : [];
        } catch {
            return [];
        }
    }

    function normalizeImgPath(img) {
        if (!img) return `${rootPrefix}Assets/bloodyA70.jpg`;
        if (img.startsWith('data:') || img.startsWith('http')) return img;
        const clean = img.replace(/^\.\.\//, '').replace(/^\.?\//, '');
        return rootPrefix + clean;
    }

    function highlightActiveNavLink() {
        const path = window.location.pathname.toLowerCase();
        const currentFile = path.split('/').pop() || 'index.html';

        document.querySelectorAll('.nav-center .nav-item').forEach(li => {
            const link = li.querySelector('a');
            if (!link) return;
            const href = (link.getAttribute('href') || '').toLowerCase().split('/').pop();
            const isMatch =
                href === currentFile ||
                ((currentFile === '' || currentFile === 'index.html') && href === 'index.html');
            li.classList.toggle('active-page', isMatch);
        });
    }

    // === MOBILE HAMBURGER MENU & SLIDE-DOWN NAVIGATION DRAWER ===
    function initMobileNavigation() {
        const navRightList = document.querySelector('.navbar .nav-right .nav-list');
        if (!navRightList || document.getElementById('mobileMenuBtn')) return;

        const path = window.location.pathname.toLowerCase();
        const currentFile = path.split('/').pop() || 'index.html';

        const menuLi = document.createElement('li');
        menuLi.className = 'nav-item mobile-menu-item';
        menuLi.innerHTML = `
            <a href="javascript:void(0)" id="mobileMenuBtn" aria-label="Open Navigation Menu" aria-expanded="false">
                <span class="nav-top-bar"></span>
                <i class='bx bx-menu'></i>
                <span class="nav-beam"></span>
                <span class="nav-text">Menu</span>
            </a>
        `;
        navRightList.appendChild(menuLi);

        const drawer = document.createElement('nav');
        drawer.id = 'mobileNavDrawer';
        drawer.className = 'mobile-nav-drawer hidden';
        drawer.setAttribute('aria-label', 'Mobile Navigation');

        const links = [
            { href: `${rootPrefix}index.html`, file: 'index.html', icon: 'bx-home-alt', label: 'Home' },
            { href: `${rootPrefix}products.html`, file: 'products.html', icon: 'bx-store-alt', label: 'Products' },
            { href: `${rootPrefix}offers.html`, file: 'offers.html', icon: 'bxs-hot', label: 'Offers & Coupons' },
            { href: `${rootPrefix}about.html`, file: 'about.html', icon: 'bx-info-circle', label: 'About Us' },
            { href: `${rootPrefix}contact.html`, file: 'contact.html', icon: 'bx-support', label: 'Order Support' }
        ];

        drawer.innerHTML = `
            <ul class="mobile-drawer-list">
                ${links.map(l => {
                    const isActive = currentFile === l.file || ((currentFile === '' || currentFile === 'index.html') && l.file === 'index.html');
                    return `
                        <li>
                            <a href="${l.href}" class="mobile-drawer-link ${isActive ? 'active' : ''}">
                                <i class='bx ${l.icon}'></i>
                                <span>${l.label}</span>
                            </a>
                        </li>
                    `;
                }).join('')}
                <li>
                    <button type="button" class="mobile-drawer-link" id="mobileTrackOrderTrigger">
                        <i class='bx bxs-truck'></i>
                        <span>Track My Order</span>
                    </button>
                </li>
            </ul>
        `;

        const navbar = document.querySelector('.navbar');
        if (navbar) {
            navbar.insertAdjacentElement('afterend', drawer);
        } else {
            document.body.prepend(drawer);
        }

        const menuBtn = document.getElementById('mobileMenuBtn');
        const toggleDrawer = (forceClose = false) => {
            const shouldOpen = forceClose ? false : drawer.classList.contains('hidden');
            drawer.classList.toggle('hidden', !shouldOpen);
            menuBtn.setAttribute('aria-expanded', String(shouldOpen));
            menuBtn.innerHTML = shouldOpen
                ? `<span class="nav-top-bar"></span><i class='bx bx-x'></i><span class="nav-beam"></span><span class="nav-text">Close</span>`
                : `<span class="nav-top-bar"></span><i class='bx bx-menu'></i><span class="nav-beam"></span><span class="nav-text">Menu</span>`;
        };

        menuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            document.getElementById('search-dropdown')?.classList.remove('active');
            document.getElementById('cart-drawer')?.classList.remove('active');
            toggleDrawer();
        });

        drawer.querySelector('#mobileTrackOrderTrigger')?.addEventListener('click', () => {
            toggleDrawer(true);
            openTrackOrderModal();
        });

        document.addEventListener('click', (e) => {
            if (!drawer.classList.contains('hidden') && !drawer.contains(e.target) && !menuBtn.contains(e.target)) {
                toggleDrawer(true);
            }
        });
    }

    function applyLiveStorefrontConfig() {
        const s = getStoreSettings();
        const bar = document.getElementById('storeAnnouncementBar');
        if (bar) {
            if (s.bannerText && s.bannerText.trim() !== '') {
                bar.textContent = s.bannerText;
                bar.classList.remove('hidden');
            } else {
                bar.classList.add('hidden');
            }
        }

        const heroTitleEl = document.getElementById('dynamicHeroTitle');
        const heroSubEl = document.getElementById('dynamicHeroSubtitle');
        const trustDeliveryEl = document.getElementById('trustDeliveryText');
        const trustWarrantyEl = document.getElementById('trustWarrantyText');
        const cartNoteEl = document.getElementById('cartDeliveryNote');

        if (heroTitleEl && s.heroTitle) heroTitleEl.textContent = s.heroTitle;
        if (heroSubEl && s.heroSubtitle) heroSubEl.textContent = s.heroSubtitle;
        if (trustDeliveryEl) trustDeliveryEl.textContent = `${s.deliveryText} Nationwide`;
        if (trustWarrantyEl) trustWarrantyEl.textContent = s.warrantyText || '7-Day Check Warranty';
        if (cartNoteEl) cartNoteEl.textContent = `${s.deliveryText} Delivery Included`;
    }

    function getCart() {
        try {
            return JSON.parse(localStorage.getItem(CART_KEY)) || [];
        } catch {
            return [];
        }
    }

    function saveCart(cart) {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
        renderCartDrawer();
    }

    function addToCart(product) {
        const cart = getCart();
        const key = `${product.id}::${product.variant || 'Standard'}`;
        const existing = cart.find(i => `${i.id}::${i.variant || 'Standard'}` === key);
        if (existing) {
            existing.qty = (Number(existing.qty) || 1) + (Number(product.qty) || 1);
        } else {
            cart.push({ ...product, qty: Number(product.qty) || 1 });
        }
        saveCart(cart);
        const drawer = document.getElementById('cart-drawer');
        if (drawer) drawer.classList.add('active');
    }

    function renderCartDrawer() {
        const cart = getCart();
        const countEl = document.getElementById('cart-count');
        const bodyEl = document.getElementById('cart-body');
        const footerEl = document.getElementById('cart-footer');
        const subtotalEl = document.getElementById('cart-subtotal');

        const totalQty = cart.reduce((sum, i) => sum + (Number(i.qty) || 0), 0);
        if (countEl) countEl.textContent = totalQty;
        if (!bodyEl || !footerEl || !subtotalEl) return;

        if (cart.length === 0) {
            bodyEl.innerHTML = '<p class="empty-cart-msg">Your cart is currently empty.</p>';
            footerEl.classList.add('hidden');
            return;
        }

        let subtotal = 0;
        bodyEl.innerHTML = cart.map((item, idx) => {
            const lineTotal = (Number(item.price) || 0) * (Number(item.qty) || 1);
            subtotal += lineTotal;
            return `
                <div class="cart-item-row">
                    <img src="${escapeHTML(normalizeImgPath(item.img))}" alt="${escapeHTML(item.title)}" onerror="this.src='${rootPrefix}Assets/bloodyA70.jpg'">
                    <div class="cart-item-meta">
                        <h4>${escapeHTML(item.title)}</h4>
                        <p>${escapeHTML(item.variant || 'Standard')} • PKR ${Number(item.price).toLocaleString()}/-</p>
                        <div class="cart-qty-bar">
                            <button type="button" class="cart-qty-btn" data-action="dec" data-idx="${idx}">-</button>
                            <span style="color:#fff; font-weight:600; font-size:13px;">${item.qty}</span>
                            <button type="button" class="cart-qty-btn" data-action="inc" data-idx="${idx}">+</button>
                        </div>
                    </div>
                    <button type="button" class="cart-remove-btn" data-idx="${idx}" aria-label="Remove"><i class='bx bx-trash'></i></button>
                </div>
            `;
        }).join('');

        subtotalEl.textContent = `PKR ${subtotal.toLocaleString()}/-`;
        footerEl.classList.remove('hidden');
    }

    // === SELF-SERVICE "TRACK MY ORDER" MODAL ===
    function openTrackOrderModal(prefillOrderId = '', prefillPhone = '') {
        let modal = document.getElementById('kpkTrackOrderModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'kpkTrackOrderModal';
            modal.className = 'kpk-modal-backdrop hidden';
            document.body.appendChild(modal);
        }

        modal.innerHTML = `
            <div class="kpk-policy-card" role="dialog" aria-modal="true" aria-labelledby="trackModalHeading">
                <button type="button" class="kpk-modal-close" id="closeTrackModalBtn" aria-label="Close"><i class='bx bx-x'></i></button>
                <span class="section-kicker" style="margin-bottom:4px;">Z++ LIVE ORDER TRACKING</span>
                <h3 id="trackModalHeading">Track Your Khareedo.pk Order</h3>
                <p style="font-size:13.5px; color:#555; margin-bottom:6px;">Enter your <strong>Order ID (KPK-XXXXXX)</strong> and the <strong>Phone Number</strong> used at checkout to check live status and courier details.</p>

                <form id="kpkTrackOrderForm">
                    <div class="track-form-row">
                        <input type="text" id="trackOrderIdInput" class="track-input" placeholder="Order ID (e.g. KPK-123456)" value="${escapeHTML(prefillOrderId)}" required style="text-transform:uppercase;">
                        <input type="tel" id="trackOrderPhoneInput" class="track-input" placeholder="Phone (03XX-XXXXXXX)" value="${escapeHTML(prefillPhone)}" required>
                    </div>
                    <button type="submit" class="track-submit-btn">
                        <i class='bx bx-search-alt'></i>
                        <span>Check Live Order Status</span>
                    </button>
                </form>

                <div id="trackOrderResultContainer"></div>
            </div>
        `;

        modal.classList.remove('hidden');

        modal.querySelector('#closeTrackModalBtn')?.addEventListener('click', () => modal.classList.add('hidden'));
        modal.onclick = (e) => {
            if (e.target === modal) modal.classList.add('hidden');
        };

        const form = modal.querySelector('#kpkTrackOrderForm');
        const resultContainer = modal.querySelector('#trackOrderResultContainer');

        function lookupOrder(rawId, rawPhone) {
            const cleanId = String(rawId || '').trim().toUpperCase();
            const cleanDigits = String(rawPhone || '').replace(/[^0-9]/g, '');

            if (!cleanId || cleanDigits.length < 10) {
                resultContainer.innerHTML = `
                    <div class="track-result-box" style="border-color:#fecdca; background:#fef3f2; color:#b42318;">
                        <strong>Invalid Details:</strong> Please enter a valid Order ID and 10–11 digit Pakistani mobile number.
                    </div>
                `;
                return;
            }

            let orders = [];
            try {
                orders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
            } catch {}

            const last10 = cleanDigits.slice(-10);
            const match = orders.find(o => {
                const oId = String(o.id || o.orderId || '').toUpperCase();
                const oPhone = String(o.customerPhone || o.phone || '').replace(/[^0-9]/g, '');
                return oId === cleanId && oPhone.endsWith(last10);
            });

            if (!match) {
                resultContainer.innerHTML = `
                    <div class="track-result-box" style="border-color:#fecdca; background:#fef3f2; color:#b42318;">
                        <strong>No Matching Order Found:</strong> Order ID <b>${escapeHTML(cleanId)}</b> and that phone number did not match our records. Please double-check your Order ID.
                    </div>
                `;
                return;
            }

            const status = match.status || 'Pending Contact';
            const statusClass = status === 'Delivered'
                ? 'delivered'
                : status === 'Dispatched'
                    ? 'dispatched'
                    : status === 'Cancelled'
                        ? 'cancelled'
                        : '';

            const hasCourier = Boolean(match.courierName || match.trackingNumber);
            const safeUrl = match.courierUrl && /^https?:\/\//i.test(match.courierUrl.trim())
                ? match.courierUrl.trim()
                : '';

            resultContainer.innerHTML = `
                <div class="track-result-box">
                    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
                        <strong style="font-size:16px; color:#000;">Order ${escapeHTML(match.id || cleanId)}</strong>
                        <span class="track-status-badge ${statusClass}">${escapeHTML(status)}</span>
                    </div>

                    <p style="font-size:13px; color:#333; margin-bottom:4px;"><strong>Items:</strong> ${escapeHTML(match.variant || match.product || 'Order Items')} (&times;${escapeHTML(match.quantity || 1)})</p>
                    <p style="font-size:13px; color:#333; margin-bottom:4px;"><strong>Total Payable:</strong> PKR ${Number(match.total || 0).toLocaleString('en-PK')}/- (${escapeHTML(match.payment || 'COD')})</p>
                    <p style="font-size:13px; color:#333; margin-bottom:4px;"><strong>Delivery City:</strong> ${escapeHTML(match.city || '')}</p>
                    <p style="font-size:12px; color:#666;"><strong>Placed On:</strong> ${escapeHTML(match.date || '')}</p>

                    <div class="track-courier-box">
                        ${hasCourier ? `
                            <span style="display:block; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.6px; color:#027a48; margin-bottom:4px;">
                                <i class='bx bxs-truck'></i> Courier Dispatch Details
                            </span>
                            <p style="font-size:13.5px; color:#111; margin-bottom:3px;"><strong>Courier Service:</strong> ${escapeHTML(match.courierName || 'Assigned Courier')}</p>
                            <p style="font-size:13.5px; color:#111; margin-bottom:0;"><strong>Tracking Number (CN):</strong> ${escapeHTML(match.trackingNumber || 'Pending')}</p>
                            ${safeUrl ? `
                                <a href="${escapeHTML(safeUrl)}" target="_blank" rel="noopener noreferrer" class="track-courier-link">
                                    <i class='bx bx-link-external'></i>
                                    <span>Track Parcel on ${escapeHTML(match.courierName || 'Courier')} Website</span>
                                </a>
                            ` : ''}
                        ` : `
                            <p style="font-size:13px; color:#444; margin:0;">
                                <i class='bx bx-time-five'></i> Your order is currently <strong>${escapeHTML(status)}</strong>. Courier Name &amp; Tracking Number (CN) will appear here as soon as your parcel is dispatched.
                            </p>
                        `}
                    </div>
                </div>
            `;
        }

        form?.addEventListener('submit', (e) => {
            e.preventDefault();
            lookupOrder(
                modal.querySelector('#trackOrderIdInput')?.value,
                modal.querySelector('#trackOrderPhoneInput')?.value
            );
        });

        if (prefillOrderId && prefillPhone) {
            lookupOrder(prefillOrderId, prefillPhone);
        }
    }

    // === PRODUCT QUICK-VIEW DETAIL MODAL (WITH INTERACTIVE EDITION/COLOR SWITCHER) ===
    function openProductQuickView(item) {
        if (!item) return;
        let backdrop = document.getElementById('kpkQuickViewModal');
        if (!backdrop) {
            backdrop = document.createElement('div');
            backdrop.id = 'kpkQuickViewModal';
            backdrop.className = 'kpk-modal-backdrop hidden';
            document.body.appendChild(backdrop);
        }

        const settings = getStoreSettings();
        const variants = Array.isArray(item.variants) && item.variants.length > 0 ? item.variants : null;
        let activeVarIdx = variants ? Math.max(0, variants.findIndex(v => (Number(v.stock) || 0) > 0)) : -1;

        function renderModalBody() {
            const activeVar = variants ? variants[activeVarIdx] : null;
            const stock = activeVar ? (Number(activeVar.stock) || 0) : (Number(item.stock) || 0);
            const inStock = stock > 0;
            const price = activeVar ? (Number(activeVar.price) || Number(item.price) || 0) : (Number(item.price) || 0);
            const brand = String(item.brand || 'KHAREEDO OFFICIAL').toUpperCase();
            const sku = item.sku || item.id || 'KPK-ITEM';
            const imgSrc = normalizeImgPath(activeVar?.img || item.img);
            const specs = item.specs || item.description || '100% Original Brand-Sealed Unit • Verified Quality Check Before Dispatch • Nationwide Express Shipping.';
            const buyUrl = activeVar
                ? `${rootPrefix}Orders/orders.html?sku=${encodeURIComponent(sku)}&variant=${encodeURIComponent(activeVar.name)}`
                : `${rootPrefix}Orders/orders.html?sku=${encodeURIComponent(sku)}`;

            backdrop.innerHTML = `
                <div class="kpk-quickview-card" role="dialog" aria-modal="true">
                    <button type="button" class="kpk-modal-close" id="closeQuickViewBtn" aria-label="Close"><i class='bx bx-x'></i></button>
                    <div class="qv-media-pane">
                        <img src="${escapeHTML(imgSrc)}" alt="${escapeHTML(item.name)}" onerror="this.src='${rootPrefix}Assets/bloodyA70.jpg'">
                    </div>
                    <div class="qv-details-pane">
                        <div>
                            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-bottom:8px;">
                                <span style="background:#000; color:#fff; font-size:11px; font-weight:700; padding:3px 9px; border-radius:5px; letter-spacing:0.8px;">${escapeHTML(brand)}</span>
                                <span style="font-size:12px; color:#666; font-weight:600;">SKU: ${escapeHTML(sku)}</span>
                            </div>
                            <h2 style="font-size:22px; font-weight:800; line-height:1.25; color:#000;">${escapeHTML(item.name)}</h2>
                            <div style="display:flex; align-items:center; gap:12px; margin-top:10px; flex-wrap:wrap;">
                                <strong style="font-size:24px; color:#000;">PKR ${price.toLocaleString()}/-</strong>
                                <span style="font-size:12px; font-weight:700; padding:4px 10px; border-radius:999px; background:${inStock ? '#ecfdf3' : '#fef3f2'}; color:${inStock ? '#027a48' : '#b42318'};">
                                    ${inStock ? `In Stock (${stock} units)` : 'Out of Stock'}
                                </span>
                            </div>

                            ${variants ? `
                                <div style="margin-top:14px;">
                                    <span style="display:block; font-size:11.5px; font-weight:700; text-transform:uppercase; letter-spacing:0.5px; color:#555; margin-bottom:6px;">Select Edition / Color:</span>
                                    <div style="display:flex; flex-wrap:wrap; gap:7px;">
                                        ${variants.map((v, idx) => `
                                            <button type="button" class="qv-var-pill" data-vidx="${idx}" style="padding:7px 12px; border-radius:9px; font-size:12.5px; font-weight:600; cursor:pointer; border:1.5px solid ${idx === activeVarIdx ? '#000' : 'rgba(0,0,0,0.16)'}; background:${idx === activeVarIdx ? '#000' : '#FAF9F6'}; color:${idx === activeVarIdx ? '#fff' : '#111'};">
                                                ${escapeHTML(v.name)}
                                            </button>
                                        `).join('')}
                                    </div>
                                </div>
                            ` : ''}

                            <div class="qv-specs-box">
                                <strong style="display:block; font-size:11.5px; text-transform:uppercase; letter-spacing:0.6px; color:#666; margin-bottom:4px;">Specifications &amp; Box Details</strong>
                                ${escapeHTML(specs)}
                            </div>

                            <div class="qv-warranty-row">
                                <span class="qv-warranty-pill"><i class='bx bx-shield-check'></i> ${escapeHTML(settings.warrantyText)}</span>
                                <span class="qv-warranty-pill"><i class='bx bxs-truck'></i> ${escapeHTML(settings.deliveryText)}</span>
                            </div>
                        </div>

                        ${inStock ? `
                            <div style="display:flex; gap:10px; align-items:center; margin-top:8px; flex-wrap:wrap;">
                                <a href="${buyUrl}" class="p-buy-btn" style="padding:13px 18px; font-size:14px;">Order Now</a>
                                <button type="button" id="qvAddCartBtn" class="p-cart-btn" style="width:auto; padding:0 18px; height:45px; font-size:13.5px; font-weight:600; gap:6px;">
                                    <i class='bx bx-cart-add'></i> Add to Cart
                                </button>
                            </div>
                        ` : `
                            <a href="${rootPrefix}contact.html" class="p-buy-btn disabled-btn" style="padding:13px 18px;">Out of Stock</a>
                        `}
                    </div>
                </div>
            `;

            backdrop.querySelector('#closeQuickViewBtn')?.addEventListener('click', () => backdrop.classList.add('hidden'));
            backdrop.querySelectorAll('.qv-var-pill').forEach(btn => {
                btn.addEventListener('click', () => {
                    activeVarIdx = Number(btn.dataset.vidx);
                    renderModalBody();
                });
            });
            backdrop.querySelector('#qvAddCartBtn')?.addEventListener('click', () => {
                addToCart({
                    id: item.id || sku,
                    sku: sku,
                    title: item.name,
                    variant: activeVar ? activeVar.name : 'Standard',
                    price: price,
                    img: imgSrc,
                    qty: 1
                });
                backdrop.classList.add('hidden');
            });
        }

        renderModalBody();
        backdrop.classList.remove('hidden');
        backdrop.onclick = (e) => {
            if (e.target === backdrop) backdrop.classList.add('hidden');
        };
    }

    function openPolicyModal(policyType) {
        const s = getStoreSettings();
        const policies = {
            shipping: {
                title: 'Shipping & Delivery Policy',
                html: `
                    <p><strong>Nationwide Coverage:</strong> Khareedo.pk delivers across all major cities and towns in Pakistan via trusted courier partners (TCS, Leopards Courier, and PostEx).</p>
                    <ul>
                        <li><strong>Standard Delivery Time:</strong> ${escapeHTML(s.deliveryText)} after order confirmation.</li>
                        <li><strong>Cash on Delivery (COD):</strong> Requires PKR ${escapeHTML(s.codFee)}/- advance delivery fee confirmation prior to dispatch. Remaining balance is paid to the rider upon parcel arrival.</li>
                        <li><strong>Full Advance Orders:</strong> Priority same-day dispatch after payment verification.</li>
                        <li><strong>Courier Tracking:</strong> Official Courier Name, Tracking Number (CN), and Courier Website link are shared immediately upon dispatch.</li>
                    </ul>
                `
            },
            returns: {
                title: 'Return, Exchange & Warranty Policy',
                html: `
                    <p>Every item shipped by Khareedo.pk undergoes a physical inspection before sealing and includes our <strong>${escapeHTML(s.warrantyText)}</strong>.</p>
                    <ul>
                        <li><strong>Unboxing Video Requirement:</strong> Customers must record a clear, unedited unboxing video from seal-break to first test in case of transit damage or missing accessories.</li>
                        <li><strong>Defective / Wrong Item:</strong> Report within 48 hours of delivery with your Order ID and unboxing video for a free replacement.</li>
                        <li><strong>Non-Returnable Cases:</strong> Physical damage caused by misuse, liquid spills, burnt ports, or opened/tampered warranty seals are not covered.</li>
                    </ul>
                `
            },
            privacy: {
                title: 'Privacy & Z++ Security Guarantee',
                html: `
                    <p>Your personal information is strictly used to process and ship your Khareedo.pk orders.</p>
                    <ul>
                        <li><strong>Zero Data Sharing:</strong> Customer phone numbers and addresses are shared only with the assigned courier partner for parcel delivery.</li>
                        <li><strong>Order-Verified Support:</strong> Our support system verifies your Order ID and registered phone number before accepting inquiries to prevent spam and unauthorized access.</li>
                    </ul>
                `
            }
        };

        const chosen = policies[policyType] || policies.shipping;
        let modal = document.getElementById('kpkPolicyModal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'kpkPolicyModal';
            modal.className = 'kpk-modal-backdrop hidden';
            document.body.appendChild(modal);
        }

        modal.innerHTML = `
            <div class="kpk-policy-card" role="dialog" aria-modal="true">
                <button type="button" class="kpk-modal-close" id="closePolicyModalBtn" aria-label="Close"><i class='bx bx-x'></i></button>
                <h3>${chosen.title}</h3>
                <div>${chosen.html}</div>
            </div>
        `;
        modal.classList.remove('hidden');
        modal.querySelector('#closePolicyModalBtn')?.addEventListener('click', () => modal.classList.add('hidden'));
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.classList.add('hidden');
        });
    }

    function initSmartSupportChatBox() {
        if (document.getElementById('kpkChatLauncher')) return;

        const launcher = document.createElement('button');
        launcher.id = 'kpkChatLauncher';
        launcher.className = 'kpk-chat-launcher';
        launcher.type = 'button';
        launcher.innerHTML = `<i class='bx bx-bot'></i><span>Ask Store Assistant</span>`;

        const win = document.createElement('div');
        win.id = 'kpkChatWindow';
        win.className = 'kpk-chat-window hidden';

        const faqs = getChatFaqs();

        win.innerHTML = `
            <div class="kpk-chat-head">
                <div class="kpk-chat-head-info">
                    <div class="kpk-chat-avatar"><i class='bx bx-bot'></i></div>
                    <div>
                        <strong style="display:block; font-size:13.5px;">Khareedo.pk Assistant</strong>
                        <span style="font-size:11px; color:#A1A1A6;">Instant Automated Support</span>
                    </div>
                </div>
                <button type="button" id="closeChatWinBtn" class="close-btn" style="color:#fff;"><i class='bx bx-x'></i></button>
            </div>
            <div class="kpk-chat-messages" id="kpkChatMessages">
                <div class="chat-bubble bot">Assalam-o-Alaikum! Main Khareedo.pk Automated Assistant hoon. Neeche diye gaye sawal chunein ya apna sawal type karein:</div>
            </div>
            <div class="kpk-chat-chips" id="kpkChatChips">
                ${faqs.map((f, idx) => `<button type="button" class="chat-chip-btn" data-faq-idx="${idx}">${escapeHTML(f.q)}</button>`).join('')}
            </div>
            <form class="kpk-chat-input-form" id="kpkChatForm">
                <input type="text" id="kpkChatInput" placeholder="Type your question (e.g. delivery, COD, track)..." maxlength="160" autocomplete="off">
                <button type="submit" aria-label="Send"><i class='bx bxs-send'></i></button>
            </form>
        `;

        document.body.appendChild(launcher);
        document.body.appendChild(win);

        const msgsContainer = win.querySelector('#kpkChatMessages');
        const chatInput = win.querySelector('#kpkChatInput');

        function formatBotAnswer(rawAnswer) {
            const s = getStoreSettings();
            return String(rawAnswer || '')
                .replace(/\{DELIVERY\}/gi, s.deliveryText || '3 se 4 working days')
                .replace(/\{COD_FEE\}/gi, String(s.codFee || 350))
                .replace(/\{WARRANTY\}/gi, s.warrantyText || '7-Day Check Warranty');
        }

        function appendBubble(text, sender) {
            const div = document.createElement('div');
            div.className = `chat-bubble ${sender}`;
            div.textContent = text;
            msgsContainer.appendChild(div);
            msgsContainer.scrollTop = msgsContainer.scrollHeight;
        }

        function generateSmartReply(userQuery) {
            const q = userQuery.toLowerCase();
            const currentFaqs = getChatFaqs();
            const s = getStoreSettings();

            for (const item of currentFaqs) {
                const keywords = item.q.toLowerCase().split(/\s+/).filter(w => w.length > 3);
                if (keywords.some(kw => q.includes(kw))) {
                    return formatBotAnswer(item.a);
                }
            }

            if (q.includes('delivery') || q.includes('days') || q.includes('time') || q.includes('kab')) {
                return `Pakistan bhar mein delivery ${s.deliveryText} mein hoti hai.`;
            }
            if (q.includes('cod') || q.includes('advance') || q.includes('350') || q.includes('payment')) {
                return `COD order confirm karne ke liye PKR ${s.codFee}/- advance delivery fee bhejni hoti hai; baqi raqam parcel milne par deni hoti hai.`;
            }
            if (q.includes('warranty') || q.includes('return') || q.includes('replace') || q.includes('original')) {
                return `Tamam products 100% original sealed hain aur ${s.warrantyText} ke sath aate hain.`;
            }
            if (q.includes('track') || q.includes('courier') || q.includes('tcs') || q.includes('leopard')) {
                return `Menu ya Footer mein "Track My Order" par click karke apna Order ID (KPK-XXXXXX) aur Phone Number daalein—live status aur tracking number mil jayega.`;
            }
            if (q.includes('price') || q.includes('stock') || q.includes('available')) {
                const inv = getAvailableInventory();
                const matchedProd = inv.find(p => q.includes(String(p.name || '').toLowerCase().split(' ')[0]));
                if (matchedProd) {
                    return `${matchedProd.name} starting price PKR ${Number(matchedProd.price).toLocaleString()}/- hai (Total In Stock: ${getProductTotalStock(matchedProd)} units).`;
                }
                return `Aap Products page par tamam available stock aur live prices dekh sakte hain.`;
            }

            return `Is sawal ke liye aap Contact page par apna Order ID verify karke hamari support team ko direct message bhej sakte hain.`;
        }

        launcher.addEventListener('click', () => {
            win.classList.toggle('hidden');
            if (!win.classList.contains('hidden')) chatInput.focus();
        });

        win.querySelector('#closeChatWinBtn')?.addEventListener('click', () => {
            win.classList.add('hidden');
        });

        win.querySelector('#kpkChatChips')?.addEventListener('click', (e) => {
            const chip = e.target.closest('.chat-chip-btn');
            if (!chip) return;
            const faq = getChatFaqs()[Number(chip.dataset.faqIdx)];
            if (!faq) return;
            appendBubble(faq.q, 'user');
            setTimeout(() => appendBubble(formatBotAnswer(faq.a), 'bot'), 220);
        });

        win.querySelector('#kpkChatForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = chatInput.value.trim();
            if (!text) return;
            appendBubble(text, 'user');
            chatInput.value = '';
            setTimeout(() => appendBubble(generateSmartReply(text), 'bot'), 260);
        });
    }

    function renderEnterpriseFooter() {
        const footer = document.querySelector('.store-footer');
        if (!footer) return;

        const s = getStoreSettings();
        const cats = getCategories().slice(0, 5);

        footer.innerHTML = `
            <div class="enterprise-footer-grid">
                <div class="footer-brand">
                    <h3>Khareedo<span>.pk</span></h3>
                    <p>Pakistan's trusted destination for 100% original smart technology, pro gaming hardware, and verified accessories.</p>
                    <div class="footer-trust-badges">
                        <span class="f-badge"><i class='bx bx-check-shield'></i> 100% Original</span>
                        <span class="f-badge"><i class='bx bxs-truck'></i> ${escapeHTML(s.deliveryText)}</span>
                        <span class="f-badge"><i class='bx bx-lock-alt'></i> Z++ Verified Checkout</span>
                    </div>
                </div>

                <div class="footer-col">
                    <h4>Quick Links</h4>
                    <ul class="footer-col-list">
                        <li><a href="${rootPrefix}index.html">Home</a></li>
                        <li><a href="${rootPrefix}products.html">All Products</a></li>
                        <li><a href="${rootPrefix}offers.html">Active Coupons &amp; Offers</a></li>
                        <li><button type="button" id="footerTrackOrderBtn">Track My Order</button></li>
                        <li><a href="${rootPrefix}about.html">About Khareedo.pk</a></li>
                        <li><a href="${rootPrefix}contact.html">Order-Verified Support</a></li>
                    </ul>
                </div>

                <div class="footer-col">
                    <h4>Top Categories</h4>
                    <ul class="footer-col-list">
                        ${cats.length > 0
                            ? cats.map(c => `<li><a href="${rootPrefix}products.html?category=${encodeURIComponent(c.id)}">${escapeHTML(c.name)}</a></li>`).join('')
                            : `<li><a href="${rootPrefix}products.html">Smartphones &amp; Tech</a></li><li><a href="${rootPrefix}products.html">Gaming Accessories</a></li>`
                        }
                    </ul>
                </div>

                <div class="footer-col">
                    <h4>Policies &amp; Buyer Protection</h4>
                    <ul class="footer-col-list">
                        <li><button type="button" data-policy="shipping">Shipping &amp; COD Policy</button></li>
                        <li><button type="button" data-policy="returns">Return &amp; 7-Day Warranty</button></li>
                        <li><button type="button" data-policy="privacy">Privacy &amp; Security Policy</button></li>
                        <li><a href="${rootPrefix}contact.html">Submit Order Inquiry</a></li>
                    </ul>
                </div>
            </div>

            <div class="footer-bottom-bar">
                <p class="footer-copy">&copy; 2026 Khareedo.pk. All rights reserved. Nationwide Delivery Across Pakistan.</p>
                <div class="footer-pay-tags">
                    <span>CASH ON DELIVERY</span>
                    <span>EASYPAISA</span>
                    <span>JAZZCASH</span>
                    <span>BANK TRANSFER</span>
                </div>
            </div>
        `;

        footer.querySelector('#footerTrackOrderBtn')?.addEventListener('click', () => openTrackOrderModal());
        footer.querySelectorAll('button[data-policy]').forEach(btn => {
            btn.addEventListener('click', () => openPolicyModal(btn.dataset.policy));
        });
    }

    function initGlobalNavbar() {
        highlightActiveNavLink();
        initMobileNavigation();

        const searchBtn = document.getElementById('search-btn');
        const closeSearchBtn = document.getElementById('close-search');
        const searchDropdown = document.getElementById('search-dropdown');
        const cartBtn = document.getElementById('cart-btn');
        const closeCartBtn = document.getElementById('close-cart');
        const cartDrawer = document.getElementById('cart-drawer');
        const cartBody = document.getElementById('cart-body');

        searchBtn?.addEventListener('click', () => {
            document.getElementById('mobileNavDrawer')?.classList.add('hidden');
            searchDropdown?.classList.toggle('active');
            document.getElementById('search-input')?.focus();
        });
        closeSearchBtn?.addEventListener('click', () => searchDropdown?.classList.remove('active'));

        cartBtn?.addEventListener('click', () => {
            document.getElementById('mobileNavDrawer')?.classList.add('hidden');
            cartDrawer?.classList.add('active');
        });
        closeCartBtn?.addEventListener('click', () => cartDrawer?.classList.remove('active'));

        cartBody?.addEventListener('click', (e) => {
            const qtyBtn = e.target.closest('.cart-qty-btn');
            if (qtyBtn) {
                const idx = Number(qtyBtn.dataset.idx);
                const cart = getCart();
                if (!cart[idx]) return;
                if (qtyBtn.dataset.action === 'inc') cart[idx].qty += 1;
                if (qtyBtn.dataset.action === 'dec') {
                    cart[idx].qty -= 1;
                    if (cart[idx].qty <= 0) cart.splice(idx, 1);
                }
                saveCart(cart);
                return;
            }
            const remBtn = e.target.closest('.cart-remove-btn');
            if (remBtn) {
                const idx = Number(remBtn.dataset.idx);
                const cart = getCart();
                cart.splice(idx, 1);
                saveCart(cart);
            }
        });
    }

    window.KhareedoStore = {
        escapeHTML,
        getStoreSettings,
        getInventory,
        getProductTotalStock,
        getAvailableInventory,
        getCategories,
        normalizeImgPath,
        addToCart,
        openProductQuickView,
        openTrackOrderModal,
        openPolicyModal,
        renderEnterpriseFooter
    };

    document.addEventListener('DOMContentLoaded', () => {
        applyLiveStorefrontConfig();
        initGlobalNavbar();
        renderCartDrawer();
        renderEnterpriseFooter();
        initSmartSupportChatBox();
    });

    window.addEventListener('storage', (e) => {
        if ([STORE_SETTINGS_KEY, CATEGORIES_KEY].includes(e.key)) {
            applyLiveStorefrontConfig();
            renderEnterpriseFooter();
        }
        if (e.key === CART_KEY) renderCartDrawer();
    });
})();