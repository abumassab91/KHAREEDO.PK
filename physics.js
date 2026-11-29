document.addEventListener('DOMContentLoaded', () => {
    // === NAVBAR SEARCH & CART ===
    const searchBtn = document.getElementById('search-btn');
    const searchDropdown = document.getElementById('search-dropdown');
    const searchInput = document.getElementById('search-input');
    const closeSearch = document.getElementById('close-search');
    const navSearchForm = document.getElementById('nav-search-form');

    const cartBtn = document.getElementById('cart-btn');
    const cartDrawer = document.getElementById('cart-drawer');
    const closeCart = document.getElementById('close-cart');

    if (searchBtn && searchDropdown) {
        searchBtn.addEventListener('click', () => {
            if (cartDrawer) cartDrawer.classList.remove('active');
            searchDropdown.classList.toggle('active');
            if (searchDropdown.classList.contains('active') && searchInput) {
                searchInput.focus();
            }
        });
    }

    if (closeSearch && searchDropdown) {
        closeSearch.addEventListener('click', () => {
            searchDropdown.classList.remove('active');
        });
    }

    if (cartBtn && cartDrawer) {
        cartBtn.addEventListener('click', () => {
            if (searchDropdown) searchDropdown.classList.remove('active');
            cartDrawer.classList.toggle('active');
        });
    }

    if (closeCart && cartDrawer) {
        closeCart.addEventListener('click', () => {
            cartDrawer.classList.remove('active');
        });
    }

    // === UNIFIED INTERACTIVE CONSTELLATION PARTICLE ENGINE ===
    function createParticleNetwork(canvasEl, options) {
        if (!canvasEl) return;

        const ctx = canvasEl.getContext('2d');
        const container = options.container || window;
        const isWindow = container === window;
        let particles = [];
        const mouse = { x: null, y: null, active: false };

        function resize() {
            canvasEl.width = isWindow ? window.innerWidth : container.offsetWidth;
            canvasEl.height = isWindow ? window.innerHeight : container.offsetHeight;

            const area = canvasEl.width * canvasEl.height;
            const count = Math.min(options.maxParticles, Math.max(28, Math.floor(area / options.density)));
            particles = [];

            for (let i = 0; i < count; i++) {
                particles.push({
                    x: Math.random() * canvasEl.width,
                    y: Math.random() * canvasEl.height,
                    vx: (Math.random() - 0.5) * 0.55,
                    vy: (Math.random() - 0.5) * 0.55,
                    size: Math.random() * 1.8 + 1.2
                });
            }
        }

        resize();
        window.addEventListener('resize', resize);

        document.addEventListener('mousemove', (e) => {
            if (isWindow) {
                mouse.x = e.clientX;
                mouse.y = e.clientY;
                mouse.active = true;
            } else {
                const rect = container.getBoundingClientRect();
                const relX = e.clientX - rect.left;
                const relY = e.clientY - rect.top;

                if (relX >= 0 && relX <= rect.width && relY >= 0 && relY <= rect.height) {
                    mouse.x = relX;
                    mouse.y = relY;
                    mouse.active = true;
                } else {
                    mouse.active = false;
                }
            }
        });

        document.addEventListener('mouseleave', () => {
            mouse.active = false;
        });

        function animate() {
            ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);

            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.x += p.vx;
                p.y += p.vy;

                if (p.x < 0 || p.x > canvasEl.width) p.vx *= -1;
                if (p.y < 0 || p.y > canvasEl.height) p.vy *= -1;

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(${options.rgb}, ${options.dotAlpha})`;
                ctx.fill();

                for (let j = i + 1; j < particles.length; j++) {
                    const p2 = particles[j];
                    const d = Math.hypot(p.x - p2.x, p.y - p2.y);
                    if (d < 105) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(p2.x, p2.y);
                        ctx.strokeStyle = `rgba(${options.rgb}, ${(1 - d / 105) * options.webAlpha})`;
                        ctx.lineWidth = 0.75;
                        ctx.stroke();
                    }
                }

                if (mouse.active) {
                    const dx = mouse.x - p.x;
                    const dy = mouse.y - p.y;
                    const dist = Math.hypot(dx, dy);

                    if (dist < 175) {
                        ctx.beginPath();
                        ctx.moveTo(p.x, p.y);
                        ctx.lineTo(mouse.x, mouse.y);
                        ctx.strokeStyle = `rgba(${options.rgb}, ${(1 - dist / 175) * options.cursorAlpha})`;
                        ctx.lineWidth = 1.1;
                        ctx.stroke();

                        p.x += dx * 0.022;
                        p.y += dy * 0.022;
                    }
                }
            }

            requestAnimationFrame(animate);
        }

        animate();
    }

    // 1. Website Background Dark Particles (Runs on EVERY page)
    const bgCanvas = document.getElementById('bg-particles');
    if (bgCanvas) {
        createParticleNetwork(bgCanvas, {
            container: window,
            rgb: '18, 18, 22',
            dotAlpha: 0.45,
            webAlpha: 0.14,
            cursorAlpha: 0.48,
            maxParticles: 85,
            density: 15000
        });
    }

    // 2. Hero Card Glowing White Particles (Only on Home Page)
    const heroCard = document.getElementById('hero-card');
    const heroCanvas = document.getElementById('hero-particles');
    const cursorGlow = document.getElementById('hero-cursor-glow');

    if (heroCard && heroCanvas) {
        createParticleNetwork(heroCanvas, {
            container: heroCard,
            rgb: '255, 255, 255',
            dotAlpha: 0.48,
            webAlpha: 0.16,
            cursorAlpha: 0.55,
            maxParticles: 48,
            density: 11000
        });

        if (cursorGlow) {
            heroCard.addEventListener('mousemove', (e) => {
                const rect = heroCard.getBoundingClientRect();
                cursorGlow.style.left = `${e.clientX - rect.left}px`;
                cursorGlow.style.top = `${e.clientY - rect.top}px`;
            });
        }
    }

    // === HERO VARIANT SWITCHER & EXPLODED VIDEO ===
    const heroVariants = [
        {
            name: "Plain Matte Texture",
            img: "Assets/bloodyA70.jpg",
            hasVideo: true
        },
        {
            name: "Lighting Texture",
            img: "Assets/bloodyA70-light.jpg",
            hasVideo: false
        }
    ];

    let currentSlide = 0;

    const mediaStage = document.getElementById('hero-media-stage');
    const productImg = document.getElementById('hero-product-img');
    const explodedVideo = document.getElementById('hero-exploded-video');
    const hoverHint = document.getElementById('hero-hover-hint');
    const variantLabel = document.getElementById('hero-variant-label');
    const buyBtn = document.getElementById('hero-buy-btn');
    const dots = document.querySelectorAll('.stage-dot');

    function resetVideo() {
        if (!explodedVideo) return;
        explodedVideo.pause();
        explodedVideo.currentTime = 0;
    }

    function updateHeroSlide(index) {
        currentSlide = (index + heroVariants.length) % heroVariants.length;
        const item = heroVariants[currentSlide];

        resetVideo();
        if (productImg) productImg.src = item.img;
        if (variantLabel) variantLabel.textContent = `Edition: ${item.name}`;
        if (buyBtn) buyBtn.href = `Orders/orders.html?variant=${encodeURIComponent(item.name)}`;

        if (mediaStage && hoverHint) {
            if (item.hasVideo) {
                mediaStage.classList.add('has-video');
                hoverHint.style.display = 'block';
            } else {
                mediaStage.classList.remove('has-video');
                hoverHint.style.display = 'none';
            }
        }

        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === currentSlide);
        });
    }

    if (mediaStage) {
        mediaStage.addEventListener('mouseenter', () => {
            if (heroVariants[currentSlide].hasVideo && explodedVideo) {
                explodedVideo.currentTime = 0;
                explodedVideo.play();
            }
        });

        mediaStage.addEventListener('mouseleave', () => {
            resetVideo();
        });
    }

    const heroPrev = document.getElementById('hero-prev');
    const heroNext = document.getElementById('hero-next');

    if (heroPrev) {
        heroPrev.addEventListener('click', (e) => {
            e.stopPropagation();
            updateHeroSlide(currentSlide - 1);
        });
    }

    if (heroNext) {
        heroNext.addEventListener('click', (e) => {
            e.stopPropagation();
            updateHeroSlide(currentSlide + 1);
        });
    }

    dots.forEach((dot) => {
        dot.addEventListener('click', () => {
            updateHeroSlide(Number(dot.dataset.slide));
        });
    });

    // === CATEGORY & LIVE SEARCH FILTERING ===
    const categoryButtons = document.querySelectorAll('.category-card');
    const productCards = document.querySelectorAll('.product-card');
    let activeCategory = 'all';

    function filterStoreProducts() {
        const query = searchInput ? searchInput.value.trim().toLowerCase() : '';

        productCards.forEach((card) => {
            const cardCat = card.dataset.category || 'all';
            const cardName = (card.dataset.name || '').toLowerCase();

            const matchesCategory = activeCategory === 'all' || cardCat === activeCategory;
            const matchesQuery = !query || cardName.includes(query);

            card.classList.toggle('hidden', !(matchesCategory && matchesQuery));
        });
    }

    const pageParams = new URLSearchParams(window.location.search);
    const urlSearchQuery = pageParams.get('search');
    if (urlSearchQuery && searchInput) {
        searchInput.value = urlSearchQuery;
        if (searchDropdown) searchDropdown.classList.add('active');
        filterStoreProducts();
    }

    categoryButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            categoryButtons.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');
            activeCategory = btn.dataset.category || 'all';
            filterStoreProducts();
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', filterStoreProducts);
    }

    if (navSearchForm && productCards.length > 0) {
        navSearchForm.addEventListener('submit', (e) => {
            e.preventDefault();
            filterStoreProducts();
        });
    }

    // === INTERACTIVE SHOPPING CART ===
    const CART_KEY = 'khareedo_cart';
    const cartCountEl = document.getElementById('cart-count');
    const cartBodyEl = document.getElementById('cart-body');
    const cartFooterEl = document.getElementById('cart-footer');
    const cartSubtotalEl = document.getElementById('cart-subtotal');
    const cartCheckoutBtn = document.getElementById('cart-checkout-btn');
    const addToCartBtns = document.querySelectorAll('.add-to-cart-btn');

    function getCart() {
        try {
            return JSON.parse(localStorage.getItem(CART_KEY)) || [];
        } catch {
            return [];
        }
    }

    function saveCart(cart) {
        localStorage.setItem(CART_KEY, JSON.stringify(cart));
    }

    function renderCart() {
        const cart = getCart();
        const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
        const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

        if (cartCountEl) cartCountEl.textContent = totalQty;
        if (!cartBodyEl) return;

        if (cart.length === 0) {
            cartBodyEl.innerHTML = `<p class="empty-cart-msg">Your cart is currently empty.</p>`;
            if (cartFooterEl) cartFooterEl.classList.add('hidden');
            return;
        }

        if (cartFooterEl) cartFooterEl.classList.remove('hidden');
        if (cartSubtotalEl) cartSubtotalEl.textContent = `PKR ${subtotal.toLocaleString('en-PK')}/-`;

        if (cartCheckoutBtn) {
            cartCheckoutBtn.href = `Orders/orders.html?checkout=cart`;
        }

        cartBodyEl.innerHTML = cart.map((item, idx) => `
            <div class="cart-item-row">
                <img src="${item.img}" alt="${item.title}">
                <div class="cart-item-meta">
                    <h4>${item.title}</h4>
                    <p>PKR ${item.price.toLocaleString('en-PK')}/- each</p>
                    <div class="cart-qty-bar">
                        <button type="button" class="cart-qty-btn" data-action="dec" data-idx="${idx}">-</button>
                        <span>${item.qty}</span>
                        <button type="button" class="cart-qty-btn" data-action="inc" data-idx="${idx}">+</button>
                    </div>
                </div>
                <button type="button" class="cart-remove-btn" data-action="remove" data-idx="${idx}" aria-label="Remove item">
                    <i class='bx bx-trash'></i>
                </button>
            </div>
        `).join('');
    }

    addToCartBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.id;
            const title = btn.dataset.title;
            const variant = btn.dataset.variant;
            const price = Number(btn.dataset.price) || 4899;
            const img = btn.dataset.img;

            const cart = getCart();
            const existing = cart.find((item) => item.id === id);
            if (existing) {
                existing.qty += 1;
            } else {
                cart.push({ id, title, variant, price, img, qty: 1 });
            }

            saveCart(cart);
            renderCart();
            if (cartDrawer) cartDrawer.classList.add('active');
        });
    });

    if (cartBodyEl) {
        cartBodyEl.addEventListener('click', (e) => {
            const btn = e.target.closest('button');
            if (!btn) return;
            const idx = Number(btn.dataset.idx);
            const action = btn.dataset.action;
            const cart = getCart();
            if (!cart[idx]) return;

            if (action === 'inc') cart[idx].qty += 1;
            if (action === 'dec') {
                cart[idx].qty -= 1;
                if (cart[idx].qty <= 0) cart.splice(idx, 1);
            }
            if (action === 'remove') cart.splice(idx, 1);

            saveCart(cart);
            renderCart();
        });
    }

    renderCart();

    // === VERIFIED BUYER CONTACT GATE (Modular for Future Backend Sync) ===
    const verifyStep = document.getElementById('buyer-verify-step');
    const verifyBtn = document.getElementById('verify-buyer-btn');
    const verifyOrderInput = document.getElementById('verify-order-id');
    const verifyPhoneInput = document.getElementById('verify-phone');
    const verifyErrorMsg = document.getElementById('verify-error-msg');
    const verifiedBadge = document.getElementById('verified-buyer-badge');

    const contactForm = document.getElementById('store-contact-form');
    const contactFeedback = document.getElementById('contact-feedback');
    let verifiedOrderRecord = null;

    function normalizePhone(phone) {
        return String(phone || '').replace(/\D/g, '').slice(-10);
    }

    // Modular lookup (Can be swapped to Firebase/Supabase query when going live)
    function findVerifiedOrder(orderId, phone) {
        const orders = JSON.parse(localStorage.getItem('khareedo_orders')) || [];
        const cleanId = String(orderId || '').trim().toUpperCase();
        const cleanPhone = normalizePhone(phone);
        if (!cleanId || cleanPhone.length < 10) return null;

        return orders.find(
            (o) => String(o.id || '').toUpperCase() === cleanId && normalizePhone(o.customerPhone) === cleanPhone
        ) || null;
    }

    if (verifyBtn && verifyOrderInput && verifyPhoneInput) {
        verifyBtn.addEventListener('click', () => {
            const match = findVerifiedOrder(verifyOrderInput.value, verifyPhoneInput.value);

            if (!match) {
                if (verifyErrorMsg) {
                    verifyErrorMsg.textContent = 'Order ID aur Phone Number match nahi hua. Sirf verified orders hi support unlock kar sakte hain.';
                    verifyErrorMsg.classList.remove('hidden');
                }
                return;
            }

            verifiedOrderRecord = match;
            if (verifyErrorMsg) verifyErrorMsg.classList.add('hidden');
            if (verifyStep) verifyStep.classList.add('hidden');
            if (verifiedBadge) {
                verifiedBadge.textContent = `Verified Buyer: ${match.customerName} (${match.id} • ${match.status})`;
            }
            if (contactForm) contactForm.classList.remove('hidden');
        });
    }

    if (contactForm && contactFeedback) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!verifiedOrderRecord) return;

            // Anti-Spam Rate Limit (1 message per 2 minutes)
            const lastSent = Number(localStorage.getItem('khareedo_last_msg_ts')) || 0;
            if (Date.now() - lastSent < 120000) {
                alert('Please wait 2 minutes before sending another message.');
                return;
            }

            const topicEl = document.getElementById('contact-topic');
            const messageEl = document.getElementById('contact-message');

            const newMessage = {
                id: 'MSG-' + Math.floor(100000 + Math.random() * 900000),
                orderId: verifiedOrderRecord.id,
                customerName: verifiedOrderRecord.customerName,
                customerPhone: verifiedOrderRecord.customerPhone,
                orderStatus: verifiedOrderRecord.status,
                topic: topicEl ? topicEl.value.trim() : 'Order Support',
                message: messageEl ? messageEl.value.trim() : '',
                date: new Date().toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' }),
                replied: false
            };

            const existingMessages = JSON.parse(localStorage.getItem('khareedo_messages')) || [];
            existingMessages.unshift(newMessage);
            localStorage.setItem('khareedo_messages', JSON.stringify(existingMessages));
            localStorage.setItem('khareedo_last_msg_ts', String(Date.now()));

            contactFeedback.classList.remove('hidden');
            contactForm.reset();
            setTimeout(() => contactFeedback.classList.add('hidden'), 5000);
        });
    }
});