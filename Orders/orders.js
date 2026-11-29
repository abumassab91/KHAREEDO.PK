document.addEventListener('DOMContentLoaded', () => {
    const CART_KEY = 'khareedo_cart';
    const INVENTORY_KEY = 'khareedo_inventory';
    const STORE_SETTINGS_KEY = 'khareedo_store_settings';
    const PROMO_CODES_KEY = 'khareedo_promo_codes';
    const ORDERS_KEY = 'khareedo_orders';

    let checkoutMode = 'sku'; // 'sku' | 'cart'
    let dynamicProduct = null;
    let dynamicQty = 1;
    let variantQuantities = [];
    let cartItems = [];
    let appliedPromo = null;

    const mediaStage = document.getElementById('order-media-stage');
    const productImg = document.getElementById('order-product-img');
    const explodedVideo = document.getElementById('order-exploded-video');
    const hoverHint = document.getElementById('order-hover-hint');
    const dotsWrap = document.getElementById('order-dots');

    const totalQtyDisplayEl = document.getElementById('total-qty-display');
    const totalPriceEl = document.getElementById('total-price');

    const payRadios = document.querySelectorAll('input[name="payment"]');
    const payCodLabel = document.getElementById('pay-cod-label');
    const payAdvLabel = document.getElementById('pay-adv-label');
    const codNoticeBox = document.getElementById('cod-notice-box');

    const urlParams = new URLSearchParams(window.location.search);
    const checkoutSource = urlParams.get('checkout');
    const requestedSku = (urlParams.get('sku') || '').trim().toUpperCase();
    const requestedVariant = (urlParams.get('variant') || '').trim();

    function escapeHTML(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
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
        return getInventory().filter(i => getProductTotalStock(i) > 0);
    }

    function saveInventory(arr) {
        localStorage.setItem(INVENTORY_KEY, JSON.stringify(arr));
    }

    function getStoreSettings() {
        try {
            const raw = JSON.parse(localStorage.getItem(STORE_SETTINGS_KEY));
            return {
                codFee: Number(raw?.codFee) || 350,
                deliveryText: raw?.deliveryText || '3 se 4 working days',
                warrantyText: raw?.warrantyText || '7-Day Check Warranty'
            };
        } catch {
            return { codFee: 350, deliveryText: '3 se 4 working days', warrantyText: '7-Day Check Warranty' };
        }
    }

    function getPromoCodes() {
        try {
            const raw = JSON.parse(localStorage.getItem(PROMO_CODES_KEY));
            return Array.isArray(raw) ? raw : [];
        } catch {
            return [];
        }
    }

    function savePromoCodes(arr) {
        localStorage.setItem(PROMO_CODES_KEY, JSON.stringify(arr));
    }

    function getCartItems() {
        try {
            const parsed = JSON.parse(localStorage.getItem(CART_KEY));
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    }

    function resolveOrderImgPath(img) {
        if (!img) return '../Assets/bloodyA70.jpg';
        if (img.startsWith('data:') || img.startsWith('http') || img.startsWith('../')) return img;
        return '../' + img.replace(/^\.?\//, '');
    }

    function applyLiveCheckoutPolicies() {
        const s = getStoreSettings();
        const codText = document.getElementById('codNoticeText');
        const shipBadge = document.getElementById('orderShipBadge');
        const delPill = document.getElementById('orderDeliveryPill');
        const warPill = document.getElementById('orderWarrantyPill');

        if (codText) {
            codText.innerHTML = `Cash on Delivery orders require <strong>PKR ${s.codFee.toLocaleString('en-PK')}/- advance delivery fee</strong> confirmation when our team contacts you before dispatch (${escapeHTML(s.deliveryText)} delivery).`;
        }
        if (shipBadge) shipBadge.textContent = `Free Delivery • ${s.deliveryText}`;
        if (delPill) delPill.textContent = s.deliveryText;
        if (warPill) warPill.textContent = s.warrantyText;
    }

    if (explodedVideo) explodedVideo.style.display = 'none';
    if (hoverHint) hoverHint.style.display = 'none';
    mediaStage?.classList.remove('has-video');
    dotsWrap?.classList.add('hidden');
    document.getElementById('order-prev')?.classList.add('hidden');
    document.getElementById('order-next')?.classList.add('hidden');
    document.getElementById('single-product-controls')?.classList.add('hidden');

    if (checkoutSource === 'cart') {
        const rawCart = getCartItems();
        const inv = getAvailableInventory();
        cartItems = rawCart
            .map(cItem => {
                const invMatch = inv.find(i =>
                    String(i.id || '') === String(cItem.id || '') ||
                    String(i.sku || '').toUpperCase() === String(cItem.sku || '').toUpperCase()
                );
                if (!invMatch) return null;

                const matchedVar = Array.isArray(invMatch.variants)
                    ? invMatch.variants.find(v => v.name.toLowerCase() === String(cItem.variant || '').toLowerCase())
                    : null;

                const availableStock = matchedVar ? (Number(matchedVar.stock) || 0) : (Number(invMatch.stock) || 0);
                if (availableStock <= 0) return null;

                const unitPrice = matchedVar ? (Number(matchedVar.price) || Number(invMatch.price) || 0) : (Number(invMatch.price) || 0);
                const safeQty = Math.min(Number(cItem.qty) || 1, availableStock);

                return {
                    ...cItem,
                    title: invMatch.name,
                    variant: matchedVar ? matchedVar.name : 'Standard',
                    price: unitPrice,
                    sku: invMatch.sku,
                    qty: safeQty,
                    img: matchedVar?.img || invMatch.img
                };
            })
            .filter(Boolean);

        if (cartItems.length > 0) {
            checkoutMode = 'cart';
            document.getElementById('cart-checkout-summary')?.classList.remove('hidden');

            const brandTag = document.getElementById('order-brand-tag');
            const mainTitle = document.getElementById('order-main-title');
            const unitPriceEl = document.getElementById('order-unit-price');
            const cartBreakdown = document.getElementById('cart-items-breakdown');

            if (brandTag) brandTag.textContent = 'Verified Cart Checkout';
            if (mainTitle) mainTitle.textContent = `Multi-Item Order (${cartItems.length} ${cartItems.length === 1 ? 'Item' : 'Items'})`;
            if (unitPriceEl) unitPriceEl.textContent = 'Z++ Verified Prices';

            if (cartItems[0]?.img && productImg) {
                productImg.src = resolveOrderImgPath(cartItems[0].img);
                productImg.style.objectFit = 'contain';
            }

            if (cartBreakdown) {
                cartBreakdown.innerHTML = cartItems.map((item) => {
                    const itemTotal = item.price * item.qty;
                    return `
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; font-size:13.5px; color:#111; border-bottom:1px solid #eceae4; padding-bottom:6px;">
                            <div>
                                <strong>${escapeHTML(item.title)}</strong>
                                <span style="display:block; font-size:12px; color:#666;">Edition/Color: ${escapeHTML(item.variant)} &times; ${item.qty}</span>
                            </div>
                            <strong style="white-space:nowrap;">PKR ${itemTotal.toLocaleString('en-PK')}/-</strong>
                        </div>
                    `;
                }).join('');
            }
        }
    }

    function renderDynamicMultiVariantControls() {
        const container = document.getElementById('dynamic-sku-controls');
        if (!container || !dynamicProduct) return;

        const variants = Array.isArray(dynamicProduct.variants) && dynamicProduct.variants.length > 0
            ? dynamicProduct.variants
            : null;

        if (!variants) {
            container.innerHTML = `
                <label>Select Quantity</label>
                <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:#FAF9F6; border:1px solid #e5e5e5; border-radius:12px; padding:12px 16px;">
                    <div>
                        <strong style="display:block; font-size:14.5px;">${escapeHTML(dynamicProduct.name)}</strong>
                        <span style="font-size:12px; color:#666;">SKU: ${escapeHTML(dynamicProduct.sku)} • In Stock: ${dynamicProduct.stock} units</span>
                    </div>
                    <div class="qty-box" style="margin:0; min-width:115px;">
                        <button type="button" id="dynQtyDec">-</button>
                        <span id="dynQtyVal">${dynamicQty}</span>
                        <button type="button" id="dynQtyInc">+</button>
                    </div>
                </div>
            `;
            container.querySelector('#dynQtyDec')?.addEventListener('click', () => {
                if (dynamicQty > 1) {
                    dynamicQty--;
                    renderDynamicMultiVariantControls();
                    refreshTotalsUI();
                }
            });
            container.querySelector('#dynQtyInc')?.addEventListener('click', () => {
                const maxStock = Math.max(1, Number(dynamicProduct.stock) || 1);
                if (dynamicQty < maxStock) {
                    dynamicQty++;
                    renderDynamicMultiVariantControls();
                    refreshTotalsUI();
                }
            });
            return;
        }

        container.innerHTML = `
            <label>Select Edition / Color &amp; Quantity (Order 1 or multiple together)</label>
            <div style="display:flex; flex-direction:column; gap:8px;">
                ${variants.map((v, idx) => {
                    const vStock = Number(v.stock) || 0;
                    const vQty = variantQuantities[idx] || 0;
                    const isOut = vStock <= 0;
                    return `
                        <div class="dyn-var-row" data-vidx="${idx}" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:${vQty > 0 ? '#FFFFFF' : '#FAF9F6'}; border:1.5px solid ${vQty > 0 ? '#000' : '#e5e5e5'}; border-radius:12px; padding:12px 14px; opacity:${isOut ? '0.55' : '1'}; cursor:pointer;">
                            <div>
                                <strong style="display:block; font-size:14px; color:#111;">${escapeHTML(v.name)}</strong>
                                <span style="font-size:12px; color:#666;">PKR ${Number(v.price).toLocaleString('en-PK')}/- • ${isOut ? 'Out of Stock' : `${vStock} available`}</span>
                            </div>
                            ${isOut ? `<span style="font-size:11.5px; font-weight:700; color:#b42318;">SOLD OUT</span>` : `
                                <div class="qty-box" style="margin:0; min-width:110px;">
                                    <button type="button" class="mv-dec-btn" data-vidx="${idx}">-</button>
                                    <span>${vQty}</span>
                                    <button type="button" class="mv-inc-btn" data-vidx="${idx}">+</button>
                                </div>
                            `}
                        </div>
                    `;
                }).join('')}
            </div>
        `;

        container.querySelectorAll('.dyn-var-row').forEach(row => {
            row.addEventListener('click', (e) => {
                if (e.target.closest('button')) return;
                const idx = Number(row.dataset.vidx);
                const v = variants[idx];
                if (!v || (Number(v.stock) || 0) <= 0) return;
                if (productImg && v.img) {
                    productImg.src = resolveOrderImgPath(v.img);
                }
                if ((variantQuantities[idx] || 0) === 0) {
                    variantQuantities[idx] = 1;
                    renderDynamicMultiVariantControls();
                    refreshTotalsUI();
                }
            });
        });

        container.querySelectorAll('.mv-inc-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = Number(btn.dataset.vidx);
                const v = variants[idx];
                const maxS = Number(v?.stock) || 0;
                if ((variantQuantities[idx] || 0) < maxS) {
                    variantQuantities[idx] = (variantQuantities[idx] || 0) + 1;
                    if (productImg && v.img) productImg.src = resolveOrderImgPath(v.img);
                    renderDynamicMultiVariantControls();
                    refreshTotalsUI();
                }
            });
        });

        container.querySelectorAll('.mv-dec-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const idx = Number(btn.dataset.vidx);
                const totalSelected = variantQuantities.reduce((s, q) => s + q, 0);
                if ((variantQuantities[idx] || 0) > 0 && totalSelected > 1) {
                    variantQuantities[idx] -= 1;
                    renderDynamicMultiVariantControls();
                    refreshTotalsUI();
                }
            });
        });
    }

    if (checkoutMode !== 'cart') {
        const available = getAvailableInventory();
        const foundProd = requestedSku
            ? available.find(i => String(i.sku || '').toUpperCase() === requestedSku)
            : available[0];

        if (foundProd) {
            checkoutMode = 'sku';
            dynamicProduct = foundProd;
            dynamicQty = 1;

            const hasVars = Array.isArray(foundProd.variants) && foundProd.variants.length > 0;
            let initialImg = foundProd.img;

            if (hasVars) {
                variantQuantities = foundProd.variants.map(() => 0);
                let chosenIdx = foundProd.variants.findIndex(v =>
                    v.name.toLowerCase() === requestedVariant.toLowerCase() && (Number(v.stock) || 0) > 0
                );
                if (chosenIdx === -1) {
                    chosenIdx = foundProd.variants.findIndex(v => (Number(v.stock) || 0) > 0);
                }
                if (chosenIdx !== -1) {
                    variantQuantities[chosenIdx] = 1;
                    initialImg = foundProd.variants[chosenIdx].img || foundProd.img;
                }
            }

            document.getElementById('dynamic-sku-controls')?.classList.remove('hidden');
            renderDynamicMultiVariantControls();

            const brandTag = document.getElementById('order-brand-tag');
            const mainTitle = document.getElementById('order-main-title');
            const unitPriceEl = document.getElementById('order-unit-price');

            if (brandTag) brandTag.textContent = String(foundProd.brand || 'KHAREEDO OFFICIAL').toUpperCase();
            if (mainTitle) mainTitle.textContent = foundProd.name;
            if (unitPriceEl) {
                unitPriceEl.textContent = hasVars
                    ? `Starting from PKR ${Number(foundProd.price).toLocaleString('en-PK')}/-`
                    : `PKR ${Number(foundProd.price).toLocaleString('en-PK')}/- each`;
            }

            if (productImg) {
                productImg.src = resolveOrderImgPath(initialImg);
                productImg.style.objectFit = 'contain';
            }
        } else {
            const mainTitle = document.getElementById('order-main-title');
            const unitPriceEl = document.getElementById('order-unit-price');
            if (mainTitle) mainTitle.textContent = 'Item Out of Stock';
            if (unitPriceEl) unitPriceEl.textContent = 'Currently Unavailable';
        }
    }

    function calculateRawSubtotalAndQty() {
        if (checkoutMode === 'cart') {
            const qty = cartItems.reduce((s, i) => s + (Number(i.qty) || 1), 0);
            const sub = cartItems.reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.qty) || 1), 0);
            return { qty, subtotal: sub };
        }
        if (checkoutMode === 'sku' && dynamicProduct) {
            if (Array.isArray(dynamicProduct.variants) && dynamicProduct.variants.length > 0) {
                let qty = 0;
                let sub = 0;
                dynamicProduct.variants.forEach((v, idx) => {
                    const q = variantQuantities[idx] || 0;
                    qty += q;
                    sub += q * (Number(v.price) || Number(dynamicProduct.price) || 0);
                });
                return { qty, subtotal: sub };
            }
            const unit = Number(dynamicProduct.price) || 0;
            return { qty: dynamicQty, subtotal: dynamicQty * unit };
        }
        return { qty: 0, subtotal: 0 };
    }

    function validatePromoForCurrentOrder(promoObj, subtotal, phoneDigits = '') {
        if (!promoObj || promoObj.active === false) {
            return { valid: false, reason: 'Invalid or expired promo code.' };
        }
        const maxUses = Number(promoObj.maxUses) || 0;
        const usedCount = Number(promoObj.usedCount) || 0;
        if (maxUses > 0 && usedCount >= maxUses) {
            return { valid: false, reason: 'This promo code has reached its maximum usage limit.' };
        }
        const minOrder = Number(promoObj.minOrder) || 0;
        if (minOrder > 0 && subtotal < minOrder) {
            return { valid: false, reason: `Minimum order of PKR ${minOrder.toLocaleString()}/- required for this code.` };
        }
        if (promoObj.onePerPhone !== false && phoneDigits.length >= 10) {
            const last10 = phoneDigits.slice(-10);
            const usedPhones = Array.isArray(promoObj.usedPhones) ? promoObj.usedPhones : [];
            if (usedPhones.includes(last10)) {
                return { valid: false, reason: 'You have already redeemed this promo code on this phone number.' };
            }
        }
        return { valid: true };
    }

    function calculateFinalPayable() {
        const { qty, subtotal } = calculateRawSubtotalAndQty();
        let discount = 0;

        if (appliedPromo && appliedPromo.active !== false) {
            const check = validatePromoForCurrentOrder(appliedPromo, subtotal);
            if (check.valid) {
                if (appliedPromo.type === 'percent') {
                    const safePct = Math.min(95, Math.max(0, Number(appliedPromo.value) || 0));
                    discount = Math.round((subtotal * safePct) / 100);
                } else {
                    discount = Number(appliedPromo.value) || 0;
                }
                const maxCap = Number(appliedPromo.maxDiscount) || 0;
                if (maxCap > 0) {
                    discount = Math.min(discount, maxCap);
                }
                const maxAllowedDiscount = Math.max(0, subtotal - 100);
                discount = Math.min(maxAllowedDiscount, Math.max(0, discount));
            }
        }

        return {
            qty,
            subtotal,
            discount,
            finalTotal: Math.max(0, subtotal - discount)
        };
    }

    function refreshTotalsUI() {
        const { qty, discount, finalTotal } = calculateFinalPayable();
        if (totalQtyDisplayEl) {
            totalQtyDisplayEl.textContent = `${qty} ${qty === 1 ? 'Item' : 'Items'}`;
        }
        if (totalPriceEl) {
            totalPriceEl.textContent = discount > 0
                ? `PKR ${finalTotal.toLocaleString('en-PK')}/- (-PKR ${discount.toLocaleString()})`
                : `PKR ${finalTotal.toLocaleString('en-PK')}/-`;
        }
    }

    document.getElementById('applyPromoBtn')?.addEventListener('click', () => {
        const input = document.getElementById('promoCodeInput');
        const msg = document.getElementById('promoFeedbackMsg');
        const code = (input?.value || '').trim().toUpperCase();
        if (!code) return;

        if (appliedPromo && appliedPromo.code !== code) {
            if (msg) {
                msg.style.color = '#d92d20';
                msg.textContent = `Only 1 promo code is allowed per order ("${appliedPromo.code}" is already active).`;
            }
            return;
        }

        const promos = getPromoCodes();
        const found = promos.find(p => String(p.code || '').toUpperCase() === code && p.active !== false);
        const { subtotal } = calculateRawSubtotalAndQty();
        const phoneDigits = (document.getElementById('cust-phone')?.value || '').replace(/[^0-9]/g, '');

        const check = validatePromoForCurrentOrder(found, subtotal, phoneDigits);
        if (!check.valid) {
            appliedPromo = null;
            if (msg) {
                msg.style.color = '#d92d20';
                msg.textContent = check.reason;
            }
            refreshTotalsUI();
            return;
        }

        appliedPromo = found;
        const { discount } = calculateFinalPayable();
        if (msg) {
            msg.style.color = '#027a48';
            msg.textContent = `Promo "${found.code}" applied! You saved PKR ${discount.toLocaleString()}/- (1 code limit per order).`;
        }
        refreshTotalsUI();
    });

    payRadios.forEach((radio) => {
        radio.addEventListener('change', () => {
            const isCod = radio.value.includes('COD');
            payCodLabel?.classList.toggle('active', isCod);
            payAdvLabel?.classList.toggle('active', !isCod);
            codNoticeBox?.classList.toggle('hidden', !isCod);
        });
    });

    function deductOrderedStockFromInventory(deductions) {
        const inv = getInventory();
        if (inv.length === 0) return;

        let changed = false;
        deductions.forEach(({ sku, variantName, qty }) => {
            const idx = inv.findIndex(i => String(i.sku || '').toUpperCase() === String(sku || '').toUpperCase());
            if (idx !== -1) {
                if (Array.isArray(inv[idx].variants) && inv[idx].variants.length > 0 && variantName) {
                    const vIdx = inv[idx].variants.findIndex(v => v.name.toLowerCase() === String(variantName).toLowerCase());
                    if (vIdx !== -1) {
                        inv[idx].variants[vIdx].stock = Math.max(0, (Number(inv[idx].variants[vIdx].stock) || 0) - (Number(qty) || 0));
                    }
                    inv[idx].stock = getProductTotalStock(inv[idx]);
                } else {
                    inv[idx].stock = Math.max(0, (Number(inv[idx].stock) || 0) - (Number(qty) || 0));
                }
                changed = true;
            }
        });

        if (changed) saveInventory(inv);
    }

    function recordPromoUsage(code, phoneDigits) {
        if (!code) return;
        const promos = getPromoCodes();
        const idx = promos.findIndex(p => String(p.code || '').toUpperCase() === String(code).toUpperCase());
        if (idx === -1) return;

        promos[idx].usedCount = (Number(promos[idx].usedCount) || 0) + 1;
        if (phoneDigits.length >= 10) {
            const last10 = phoneDigits.slice(-10);
            const list = Array.isArray(promos[idx].usedPhones) ? promos[idx].usedPhones : [];
            if (!list.includes(last10)) list.push(last10);
            promos[idx].usedPhones = list;
        }
        savePromoCodes(promos);
    }

    // === SLEEK POST-ORDER CONFIRMATION RECEIPT MODAL ===
    function showOrderReceiptModal(orderObj, settings) {
        let backdrop = document.getElementById('kpkOrderReceiptModal');
        if (!backdrop) {
            backdrop = document.createElement('div');
            backdrop.id = 'kpkOrderReceiptModal';
            backdrop.className = 'receipt-modal-backdrop';
            document.body.appendChild(backdrop);
        }

        const isCod = (orderObj.payment || '').includes('COD');
        const noteText = isCod
            ? `Save your Order ID (${orderObj.id}) and Phone Number (${orderObj.customerPhone}) to track your parcel anytime. Our team will message you shortly for PKR ${settings.codFee.toLocaleString('en-PK')}/- COD delivery confirmation.`
            : `Save your Order ID (${orderObj.id}) and Phone Number (${orderObj.customerPhone}) to track your parcel anytime. Estimated delivery: ${settings.deliveryText}.`;

        backdrop.innerHTML = `
            <div class="receipt-card" role="dialog" aria-modal="true" aria-labelledby="receiptHeading">
                <div class="receipt-header">
                    <div class="receipt-check-badge"><i class='bx bx-check'></i></div>
                    <h2 id="receiptHeading">Order Confirmed!</h2>
                    <p>Thank you, ${escapeHTML(orderObj.customerName)}. Your Khareedo.pk order has been logged.</p>
                </div>

                <div class="receipt-id-box">
                    <div>
                        <span>Your Tracking Order ID</span>
                        <strong>${escapeHTML(orderObj.id)}</strong>
                    </div>
                    <button type="button" class="receipt-copy-btn" id="copyReceiptOrderIdBtn">
                        <i class='bx bx-copy'></i> Copy ID
                    </button>
                </div>

                <div class="receipt-details-list">
                    <div class="receipt-row">
                        <span>Product</span>
                        <strong>${escapeHTML(orderObj.product)}</strong>
                    </div>
                    <div class="receipt-row">
                        <span>Items / Variant</span>
                        <strong>${escapeHTML(orderObj.variant)} (&times;${escapeHTML(orderObj.quantity)})</strong>
                    </div>
                    <div class="receipt-row">
                        <span>Total Payable</span>
                        <strong>PKR ${Number(orderObj.total).toLocaleString('en-PK')}/-</strong>
                    </div>
                    <div class="receipt-row">
                        <span>Payment</span>
                        <strong>${escapeHTML(orderObj.payment)}</strong>
                    </div>
                    <div class="receipt-row">
                        <span>Phone</span>
                        <strong>${escapeHTML(orderObj.customerPhone)}</strong>
                    </div>
                    <div class="receipt-row">
                        <span>Delivery City</span>
                        <strong>${escapeHTML(orderObj.city)}</strong>
                    </div>
                    <div class="receipt-row">
                        <span>Date</span>
                        <strong>${escapeHTML(orderObj.date)}</strong>
                    </div>
                </div>

                <div class="receipt-note">
                    <i class='bx bx-info-circle'></i> ${escapeHTML(noteText)}
                </div>

                <div class="receipt-actions">
                    <button type="button" class="receipt-btn-secondary" id="printReceiptBtn">
                        <i class='bx bx-printer'></i> Print / Save Receipt
                    </button>
                    <a href="../products.html" class="receipt-btn-primary">
                        <span>Continue Shopping</span>
                        <i class='bx bx-right-arrow-alt'></i>
                    </a>
                </div>
            </div>
        `;

        backdrop.querySelector('#copyReceiptOrderIdBtn')?.addEventListener('click', (e) => {
            const btn = e.currentTarget;
            navigator.clipboard?.writeText(orderObj.id);
            btn.innerHTML = `<i class='bx bx-check'></i> Copied!`;
            setTimeout(() => {
                btn.innerHTML = `<i class='bx bx-copy'></i> Copy ID`;
            }, 2000);
        });

        backdrop.querySelector('#printReceiptBtn')?.addEventListener('click', () => {
            window.print();
        });
    }

    const orderForm = document.getElementById('whatsapp-order-form');

    if (orderForm) {
        orderForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const custName = document.getElementById('cust-name').value.trim();
            const custPhone = document.getElementById('cust-phone').value.trim();
            const custCity = document.getElementById('cust-city').value.trim();
            const custAddress = document.getElementById('cust-address').value.trim();

            const cleanDigits = custPhone.replace(/[^0-9]/g, '');
            if (cleanDigits.length < 10 || cleanDigits.length > 13) {
                alert('Please enter a valid Pakistani WhatsApp / Mobile Number (e.g. 0300-1234567).');
                document.getElementById('cust-phone').focus();
                return;
            }

            if (appliedPromo) {
                const { subtotal } = calculateRawSubtotalAndQty();
                const finalCheck = validatePromoForCurrentOrder(appliedPromo, subtotal, cleanDigits);
                if (!finalCheck.valid) {
                    alert(finalCheck.reason);
                    appliedPromo = null;
                    refreshTotalsUI();
                    return;
                }
            }

            const { qty, discount, finalTotal } = calculateFinalPayable();
            if (qty <= 0 || finalTotal <= 0) {
                alert('Sorry, this item is currently out of stock and cannot be ordered.');
                window.location.href = '../products.html';
                return;
            }

            const orderId = 'KPK-' + Math.floor(100000 + Math.random() * 900000);
            const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
            const settings = getStoreSettings();

            let productLabel = '';
            let variantSummary = '';
            const stockDeductions = [];

            if (checkoutMode === 'cart' && cartItems.length > 0) {
                productLabel = cartItems.map(i => `${i.title} (x${i.qty})`).join(' + ');
                variantSummary = cartItems.map(i => `${i.variant} x${i.qty}`).join(', ');
                cartItems.forEach(i => stockDeductions.push({ sku: i.sku, variantName: i.variant, qty: i.qty }));
            } else if (checkoutMode === 'sku' && dynamicProduct) {
                productLabel = dynamicProduct.name;
                if (Array.isArray(dynamicProduct.variants) && dynamicProduct.variants.length > 0) {
                    const chosenParts = [];
                    dynamicProduct.variants.forEach((v, idx) => {
                        const q = variantQuantities[idx] || 0;
                        if (q > 0) {
                            chosenParts.push(`${v.name} x${q}`);
                            stockDeductions.push({ sku: dynamicProduct.sku, variantName: v.name, qty: q });
                        }
                    });
                    variantSummary = chosenParts.join(' + ');
                } else {
                    variantSummary = `${dynamicProduct.sku} x${dynamicQty}`;
                    stockDeductions.push({ sku: dynamicProduct.sku, variantName: '', qty: dynamicQty });
                }
            }

            if (appliedPromo && discount > 0) {
                variantSummary += ` [Promo: ${appliedPromo.code} -PKR ${discount}]`;
            }

            const newOrder = {
                id: orderId,
                product: productLabel,
                variant: variantSummary,
                quantity: qty,
                total: finalTotal,
                promoCode: appliedPromo ? appliedPromo.code : '',
                discountAmount: discount,
                payment: paymentMethod,
                customerName: custName,
                customerPhone: custPhone,
                city: custCity,
                address: custAddress,
                status: 'Pending Contact',
                date: new Date().toLocaleString('en-PK', {
                    dateStyle: 'medium',
                    timeStyle: 'short'
                })
            };

            const existingOrders = JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
            existingOrders.unshift(newOrder);
            localStorage.setItem(ORDERS_KEY, JSON.stringify(existingOrders));

            deductOrderedStockFromInventory(stockDeductions);
            if (appliedPromo && discount > 0) {
                recordPromoUsage(appliedPromo.code, cleanDigits);
            }

            if (checkoutMode === 'cart') {
                localStorage.removeItem(CART_KEY);
            }

            showOrderReceiptModal(newOrder, settings);
        });
    }

    applyLiveCheckoutPolicies();
    refreshTotalsUI();
});