// ============================================================
// order.js - Order Tab Logic for Team Order Hub
// Handles menu browsing, cart management, and order submission
// ============================================================

/** Local cart array (not persisted until submit) */
let cart = [];

/** Currently selected restaurant data */
let selectedRestaurant = null;

/** All menus for the selected restaurant (flat array) */
let currentMenus = [];

/** Currently active category filter */
let activeCategoryFilter = '전체';

/** Cached members list */
let cachedMembers = [];

// ============================================================
// Initialization
// ============================================================

/**
 * Initialize the Order Tab
 * - Load members into dropdown
 * - Load restaurants and render cards
 * - Set up all event listeners
 */
async function initOrderTab() {
  try {
    // Load members for the orderer dropdown
    await loadMembersDropdown();

    // Load restaurants and render cards
    await loadRestaurants();

    // Set up event listeners
    setupOrderEventListeners();

    console.log('🛒 Order tab fully initialized');
  } catch (error) {
    console.error('❌ Order tab init error:', error);
    showToast('주문 탭 초기화 중 오류가 발생했습니다.', 'error');
  }
}

// ============================================================
// Members Dropdown
// ============================================================

/**
 * Load team members from Firebase and populate the orderer dropdown
 */
async function loadMembersDropdown() {
  const snap = await DB_REFS.members().once('value');
  const data = snap.val();
  if (!data) return;

  cachedMembers = Object.values(data);

  // Populate main orderer dropdown
  const ordererSelect = document.getElementById('orderer-select');
  if (!ordererSelect) return;

  ordererSelect.innerHTML = '<option value="">-- 주문자 선택 --</option>';
  cachedMembers.forEach(member => {
    const option = document.createElement('option');
    option.value = member.id;
    option.textContent = `${member.name} ${member.position}`;
    ordererSelect.appendChild(option);
  });

  // Also populate proxy target dropdown
  populateProxyDropdown();
}

/**
 * Populate the proxy (대리주문) target dropdown with members
 */
function populateProxyDropdown() {
  const proxySelect = document.getElementById('proxy-target-select');
  if (!proxySelect) return;

  proxySelect.innerHTML = '<option value="">-- 대리 대상 선택 --</option>';
  cachedMembers.forEach(member => {
    const option = document.createElement('option');
    option.value = member.id;
    option.textContent = `${member.name} ${member.position}`;
    proxySelect.appendChild(option);
  });
}

// ============================================================
// Event Listeners Setup
// ============================================================

/**
 * Register all event listeners for the order tab
 */
function setupOrderEventListeners() {
  // Proxy order checkbox
  const proxyCheckbox = document.getElementById('proxy-order-checkbox');
  const proxySection = document.getElementById('proxy-section');
  const guestCheckbox = document.getElementById('guest-order-checkbox');
  const guestSection = document.getElementById('guest-section');

  if (proxyCheckbox) {
    proxyCheckbox.addEventListener('change', () => {
      if (proxyCheckbox.checked) {
        // Proxy and guest are mutually exclusive
        if (guestCheckbox) guestCheckbox.checked = false;
        if (guestSection) guestSection.style.display = 'none';
        if (proxySection) proxySection.style.display = 'block';
      } else {
        if (proxySection) proxySection.style.display = 'none';
      }
    });
  }

  // Guest order checkbox
  if (guestCheckbox) {
    guestCheckbox.addEventListener('change', () => {
      if (guestCheckbox.checked) {
        // Guest and proxy are mutually exclusive
        if (proxyCheckbox) proxyCheckbox.checked = false;
        if (proxySection) proxySection.style.display = 'none';
        if (guestSection) guestSection.style.display = 'block';
      } else {
        if (guestSection) guestSection.style.display = 'none';
      }
    });
  }

  // Restaurant search input
  const searchInput = document.getElementById('restaurant-search');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      filterRestaurants(e.target.value.trim());
    });
  }

  // Manual order form (Direct submit manual order)
  const manualOrderBtn = document.getElementById('manual-order-btn');
  if (manualOrderBtn) {
    manualOrderBtn.addEventListener('click', directSubmitManualOrder);
  }
}

// ============================================================
// Restaurant Loading & Selection
// ============================================================

/**
 * Load all restaurants from Firebase and render cards
 */
async function loadRestaurants() {
  const snap = await DB_REFS.restaurants().once('value');
  const data = snap.val();
  if (!data) {
    renderRestaurantCards([]);
    return;
  }

  const restaurants = Object.values(data);
  renderRestaurantCards(restaurants);
}

/**
 * Render restaurant selection cards
 * @param {Array} restaurants - Array of restaurant objects
 */
function renderRestaurantCards(restaurants) {
  const container = document.getElementById('restaurant-list');
  if (!container) return;

  if (restaurants.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-emoji">🏪</div>
        <p>등록된 음식점이 없습니다.</p>
      </div>
    `;
    return;
  }

  // Get brand logo HTML dynamically
  const getLogoHTML = (id) => {
    switch (id) {
      case 'blu-shaak':
        return `
          <div class="restaurant-card__logo-wrapper" style="background-color: #E8F4FD;">
            <svg viewBox="0 0 100 100" class="restaurant-card__logo-svg" style="width: 24px; height: 24px;">
              <path d="M15 80 C 25 75, 38 52, 42 32 C 45 20, 50 12, 65 7 C 57 22, 57 40, 68 60 C 74 70, 82 76, 85 78 L 15 78 Z" fill="#0072BC" />
              <path d="M10 78 C 30 81, 50 75, 70 81 C 80 83, 90 78, 90 78" stroke="#0072BC" stroke-width="2.5" stroke-linecap="round" fill="none"/>
            </svg>
          </div>
        `;
      case 'dope-coffee':
        return `
          <div class="restaurant-card__logo-wrapper" style="background-color: #FFFFFF;">
            <img src="img/media__1782463100092.png" alt="도프커피 로고" class="restaurant-card__logo-img">
          </div>
        `;
      case 'onepermil':
        return `
          <div class="restaurant-card__logo-wrapper" style="background-color: #FFFFFF;">
            <img src="img/media__1782463177992.png" alt="원퍼밀 로고" class="restaurant-card__logo-img">
          </div>
        `;
      case 'i-got-everything':
      default:
        return `
          <div class="restaurant-card__logo-wrapper" style="background-color: #FEF6F0;">
            <span class="restaurant-card__emoji">☕</span>
          </div>
        `;
    }
  };

  container.innerHTML = restaurants.map(rest => `
    <div class="restaurant-card ${selectedRestaurant && selectedRestaurant.id === rest.id ? 'selected' : ''}"
         data-restaurant-id="${rest.id}"
         onclick="selectRestaurant('${rest.id}')">
      ${getLogoHTML(rest.id)}
      <div class="restaurant-card__name">${rest.name}</div>
      <div class="restaurant-card__category">${rest.nameEn || ''}</div>
    </div>
  `).join('');
}

/**
 * Filter restaurants by search keyword
 * @param {string} keyword - Search keyword
 */
function filterRestaurants(keyword) {
  const cards = document.querySelectorAll('.restaurant-card');
  const lowerKeyword = keyword.toLowerCase();

  cards.forEach(card => {
    const name = card.querySelector('.restaurant-card__name')?.textContent || '';
    const nameEn = card.querySelector('.restaurant-card__category')?.textContent || '';
    const matches = name.toLowerCase().includes(lowerKeyword) ||
                    nameEn.toLowerCase().includes(lowerKeyword);
    card.style.display = matches ? '' : 'none';
  });
}

/**
 * Select a restaurant and load its menus
 * @param {string} restaurantId - Restaurant ID to select
 */
async function selectRestaurant(restaurantId) {
  try {
    const snap = await DB_REFS.restaurant(restaurantId).once('value');
    const data = snap.val();
    if (!data) return;

    selectedRestaurant = data;

    // Highlight selected card
    document.querySelectorAll('.restaurant-card').forEach(card => {
      card.classList.toggle('selected', card.dataset.restaurantId === restaurantId);
    });

    // Build flat menus array from the nested menu data
    const menusObj = data.menus || {};
    currentMenus = Object.values(menusObj);

    // Extract unique categories
    const categories = [...new Set(currentMenus.map(m => m.category))];

    // Render category chips
    renderCategoryChips(categories);

    // Render menu cards (all)
    activeCategoryFilter = '전체';
    renderMenuCards(currentMenus, '전체');

    // Show the menu section
    const menuSection = document.getElementById('menu-section');
    if (menuSection) menuSection.style.display = 'block';

    console.log(`🏪 Selected restaurant: ${data.name} (${currentMenus.length} menus)`);
  } catch (error) {
    console.error('❌ Error selecting restaurant:', error);
    showToast('음식점 정보를 불러오는 중 오류가 발생했습니다.', 'error');
  }
}

// ============================================================
// Category Chips
// ============================================================

/**
 * Render category filter chips
 * @param {Array<string>} categories - Array of category names
 */
function renderCategoryChips(categories) {
  const container = document.getElementById('category-chips');
  if (!container) return;

  // Separate ADD category from regular ones
  const regularCategories = categories.filter(c => c !== 'ADD');
  const hasAdd = categories.includes('ADD');

  let html = `
    <button class="category-chip active" data-category="전체" onclick="filterByCategory('전체')">
      <span class="category-chip__icon">☕</span> 전체
    </button>
  `;

  regularCategories.forEach(cat => {
    // Find emoji for this category
    const menu = currentMenus.find(m => m.category === cat);
    const emoji = menu ? menu.categoryEmoji : '📋';
    html += `
      <button class="category-chip" data-category="${cat}" onclick="filterByCategory('${cat}')">
        <span class="category-chip__icon">${emoji}</span> ${cat}
      </button>
    `;
  });

  if (hasAdd) {
    html += `
      <button class="category-chip" data-category="ADD" onclick="filterByCategory('ADD')">
        <span class="category-chip__icon">➕</span> ADD
      </button>
    `;
  }

  container.innerHTML = html;
}

/**
 * Filter menus by category chip click
 * @param {string} category - Category name or '전체'
 */
function filterByCategory(category) {
  activeCategoryFilter = category;

  // Update chip active states
  document.querySelectorAll('.category-chip').forEach(chip => {
    chip.classList.toggle('active', chip.dataset.category === category);
  });

  // Render filtered menus
  renderMenuCards(currentMenus, category);
}

// ============================================================
// Menu Cards Rendering
// ============================================================

/**
 * Render menu cards with optional category filter
 * @param {Array} menus - Array of menu items
 * @param {string} categoryFilter - Category to filter by, or '전체' for all
 */
function renderMenuCards(menus, categoryFilter = '전체') {
  const container = document.getElementById('menu-list');
  if (!container) return;

  // Filter menus
  let filtered = menus;
  if (categoryFilter !== '전체') {
    filtered = menus.filter(m => m.category === categoryFilter);
  }

  // Separate ADD items from regular menu items
  const regularItems = filtered.filter(m => m.category !== 'ADD');
  const addItems = filtered.filter(m => m.category === 'ADD');

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <p>📋 해당 카테고리에 메뉴가 없습니다.</p>
      </div>
    `;
    return;
  }

  let html = '';

  // Regular menu items
  if (regularItems.length > 0) {
    html += regularItems.map(menu => buildMenuCardHTML(menu)).join('');
  }

  // ADD category section (separate)
  if (addItems.length > 0 && categoryFilter === '전체') {
    html += `
      <div class="add-section-divider">
        <span>➕ 추가 옵션 (ADD)</span>
      </div>
    `;
    html += addItems.map(menu => buildMenuCardHTML(menu)).join('');
  } else if (addItems.length > 0 && categoryFilter === 'ADD') {
    html += addItems.map(menu => buildMenuCardHTML(menu)).join('');
  }

  container.innerHTML = html;
}

/**
 * Build HTML string for a single menu card
 * @param {Object} menu - Menu item object
 * @returns {string} HTML string
 */
function buildMenuCardHTML(menu) {
  const priceFormatted = formatPrice(menu.price);
  const emoji = menu.categoryEmoji || '🍽️';
  const desc = menu.desc ? `<p class="menu-card__description">${menu.desc}</p>` : '';

  return `
    <div class="menu-card" data-menu-id="${menu.id}">
      <span class="menu-card__emoji">${emoji}</span>
      <div class="menu-card__body">
        <h4 class="menu-card__name">${menu.name}</h4>
        ${desc}
        <div class="menu-card__price">${priceFormatted}원</div>
      </div>
      <div class="menu-card__footer">
        <div class="qty-control">
          <button class="qty-control__btn" onclick="changeMenuQty('${menu.id}', -1)">−</button>
          <span class="qty-control__value" id="qty-${menu.id}">1</span>
          <button class="qty-control__btn" onclick="changeMenuQty('${menu.id}', 1)">+</button>
        </div>
        <button class="btn btn--primary btn--sm menu-card__add-btn" onclick="directSubmitOrder('${menu.id}')">주문하기</button>
      </div>
    </div>
  `;
}

/**
 * Change quantity display for a menu item
 * @param {string} menuId - Menu ID
 * @param {number} delta - +1 or -1
 */
function changeMenuQty(menuId, delta) {
  const qtyEl = document.getElementById(`qty-${menuId}`);
  if (!qtyEl) return;

  let qty = parseInt(qtyEl.textContent, 10) || 1;
  qty = Math.max(1, qty + delta);
  qtyEl.textContent = qty;
}

/**
 * Add a menu item to the cart from the menu card
 * @param {string} menuId - Menu ID
 */
function addMenuToCart(menuId) {
  const menu = currentMenus.find(m => m.id === menuId);
  if (!menu) return;

  const qtyEl = document.getElementById(`qty-${menuId}`);
  const quantity = qtyEl ? parseInt(qtyEl.textContent, 10) || 1 : 1;

  const item = {
    menuId: menu.id,
    name: menu.name,
    price: menu.price,
    quantity: quantity,
    category: menu.category,
    isManual: false,
  };

  addToCart(item);

  // Reset quantity display back to 1
  if (qtyEl) qtyEl.textContent = '1';

  showToast(`${menu.name} ${quantity}개 담김`, 'success');
}

// ============================================================
// Cart Management (local array)
// ============================================================

/**
 * Add an item to the cart. If same menu already exists, increase quantity.
 * @param {Object} item - Cart item { menuId, name, price, quantity, category, isManual }
 */
function addToCart(item) {
  // Check if same item already in cart (by name + price, to handle manual items too)
  const existing = cart.find(c =>
    c.name === item.name && c.price === item.price && c.isManual === item.isManual
  );

  if (existing) {
    existing.quantity += item.quantity;
  } else {
    cart.push({ ...item });
  }

  updateCartUI();
}

/**
 * Remove an item from the cart by index
 * @param {number} index - Cart array index
 */
function removeFromCart(index) {
  if (index >= 0 && index < cart.length) {
    cart.splice(index, 1);
    updateCartUI();
  }
}

/**
 * Update the cart UI section
 */
function updateCartUI() {
  const container = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  const summaryTotalEl = document.getElementById('cart-summary-total');
  const cartCount = document.getElementById('cart-count');
  const cartSection = document.getElementById('cart-section');
  const submitBtn = document.getElementById('submit-order-btn');

  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <p>🛒 장바구니가 비어있습니다</p>
      </div>
    `;
    if (totalEl) totalEl.textContent = '₩0';
    if (summaryTotalEl) summaryTotalEl.textContent = '₩0';
    if (cartCount) cartCount.textContent = '0';
    if (cartSection) {
      cartSection.classList.add('empty');
      cartSection.classList.remove('expanded');
    }
    if (submitBtn) {
      submitBtn.disabled = true;
    }
    return;
  }

  // Calculate total
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const formattedTotal = `₩${formatPrice(total)}`;

  // Render cart items
  container.innerHTML = cart.map((item, index) => {
    const itemTotal = formatPrice(item.price * item.quantity);
    const unitPrice = formatPrice(item.price);
    const manualBadge = item.isManual ? '<span class="badge badge--manual">수동</span>' : '';

    return `
      <div class="cart-item">
        <div class="cart-item__info">
          <div class="cart-item__name">${item.name} ${manualBadge}</div>
          <div class="cart-item__meta">₩${unitPrice} × ${item.quantity}</div>
        </div>
        <div class="cart-item__price">₩${itemTotal}</div>
        <button class="cart-item__remove" onclick="removeFromCart(${index})" title="삭제">✕</button>
      </div>
    `;
  }).join('');

  if (totalEl) totalEl.textContent = formattedTotal;
  if (summaryTotalEl) summaryTotalEl.textContent = formattedTotal;
  if (cartCount) cartCount.textContent = cart.length.toString();

  if (cartSection) {
    cartSection.classList.remove('empty');
  }
  if (submitBtn) {
    submitBtn.disabled = false;
  }
}

// ============================================================
// Manual Order Entry
// ============================================================

/**
 * Handle manual order add button click
 */
function handleManualAdd() {
  const shopInput = document.getElementById('manual-shop');
  const menuInput = document.getElementById('manual-menu');
  const priceInput = document.getElementById('manual-price');

  const shopName = shopInput ? shopInput.value.trim() : '';
  const menuName = menuInput ? menuInput.value.trim() : '';
  const priceStr = priceInput ? priceInput.value.trim() : '';

  if (!menuName) {
    showToast('메뉴명을 입력해주세요.', 'error');
    return;
  }

  if (!priceStr || isNaN(parseFloat(priceStr))) {
    showToast('가격을 올바르게 입력해주세요.', 'error');
    return;
  }

  // Price is entered in full KRW (e.g., 3800), convert to thousands for consistency
  const priceInWon = parseFloat(priceStr);
  const priceInThousands = priceInWon >= 100 ? priceInWon / 1000 : priceInWon;

  const item = {
    menuId: `manual-${generateId()}`,
    name: shopName ? `[${shopName}] ${menuName}` : menuName,
    price: priceInThousands,
    quantity: 1,
    category: 'MANUAL',
    isManual: true,
  };

  addToCart(item);
  showToast(`${item.name} 담김`, 'success');

  // Clear inputs
  if (shopInput) shopInput.value = '';
  if (menuInput) menuInput.value = '';
  if (priceInput) priceInput.value = '';
}

// ============================================================
// Order Submission
// ============================================================

/**
 * Get the currently selected orderer info
 * @returns {Object|null} { id, name, position } or null
 */
function getOrdererInfo() {
  const guestCheckbox = document.getElementById('guest-order-checkbox');
  const isGuest = guestCheckbox && guestCheckbox.checked;

  if (isGuest) {
    const guestNameInput = document.getElementById('guest-name-input');
    const guestName = guestNameInput ? guestNameInput.value.trim() : '';
    if (!guestName) return null;
    return { id: `guest-${generateId()}`, name: guestName, position: '게스트' };
  }

  const ordererSelect = document.getElementById('orderer-select');
  if (!ordererSelect || !ordererSelect.value) return null;

  const member = cachedMembers.find(m => m.id === ordererSelect.value);
  return member ? { id: member.id, name: member.name, position: member.position } : null;
}

/**
 * Get proxy target info (if proxy order is checked)
 * @returns {Object|null} { id, name, position } or null
 */
function getProxyTargetInfo() {
  const proxyCheckbox = document.getElementById('proxy-order-checkbox');
  if (!proxyCheckbox || !proxyCheckbox.checked) return null;

  const proxySelect = document.getElementById('proxy-target-select');
  if (!proxySelect || !proxySelect.value) return null;

  const member = cachedMembers.find(m => m.id === proxySelect.value);
  return member ? { id: member.id, name: member.name, position: member.position } : null;
}

/**
 * Submit the current order to Firebase
 */
async function submitOrder() {
  // Validate orderer
  const orderer = getOrdererInfo();
  const guestCheckbox = document.getElementById('guest-order-checkbox');
  const isGuest = guestCheckbox && guestCheckbox.checked;
  const proxyCheckbox = document.getElementById('proxy-order-checkbox');
  const isProxy = proxyCheckbox && proxyCheckbox.checked;

  if (!orderer) {
    if (isGuest) {
      showToast('게스트 이름을 입력해주세요.', 'error');
    } else {
      showToast('주문자를 선택해주세요.', 'error');
    }
    return;
  }

  // Validate proxy target if proxy order
  let proxyTarget = null;
  if (isProxy) {
    proxyTarget = getProxyTargetInfo();
    if (!proxyTarget) {
      showToast('대리주문 대상을 선택해주세요.', 'error');
      return;
    }
  }

  // Validate cart
  if (cart.length === 0) {
    showToast('장바구니가 비어있습니다.', 'error');
    return;
  }

  // Determine restaurant name
  const restaurantName = selectedRestaurant ? selectedRestaurant.name : '기타';

  // Calculate total
  const totalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  // Build order data
  const orderId = generateId();
  const orderData = {
    id: orderId,
    orderedBy: {
      id: orderer.id,
      name: orderer.name,
      position: orderer.position,
    },
    orderedFor: proxyTarget ? {
      id: proxyTarget.id,
      name: proxyTarget.name,
      position: proxyTarget.position,
    } : null,
    isProxy: isProxy,
    isGuest: isGuest,
    restaurant: restaurantName,
    items: cart.map(item => ({
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      category: item.category || '',
      isManual: item.isManual || false,
    })),
    totalAmount: totalAmount,
    timestamp: new Date().toISOString(),
  };

  try {
    // Push order to Firebase
    await DB_REFS.order(orderId).set(orderData);

    // Success: clear cart and form
    cart = [];
    updateCartUI();

    // Reset form fields
    const ordererSelect = document.getElementById('orderer-select');
    if (ordererSelect) ordererSelect.value = '';
    if (proxyCheckbox) proxyCheckbox.checked = false;
    if (guestCheckbox) guestCheckbox.checked = false;
    const proxySection = document.getElementById('proxy-section');
    if (proxySection) proxySection.style.display = 'none';
    const guestSection = document.getElementById('guest-section');
    if (guestSection) guestSection.style.display = 'none';

    const displayName = proxyTarget ? proxyTarget.name : orderer.name;
    showToast(`${displayName}님의 주문이 전송되었습니다! 🎉`, 'success');

    // Auto-switch to the board tab
    switchTab('board');

    console.log('✅ Order submitted:', orderId);
  } catch (error) {
    console.error('❌ Order submission error:', error);
    showToast('주문 전송 중 오류가 발생했습니다.', 'error');
  }
}

// ============================================================
// Direct Order Submission (Without Cart)
// ============================================================

/**
 * Direct submit order for a menu item without cart
 * @param {string} menuId - Menu ID to order
 */
async function directSubmitOrder(menuId) {
  // Validate orderer
  const orderer = getOrdererInfo();
  const guestCheckbox = document.getElementById('guest-order-checkbox');
  const isGuest = guestCheckbox && guestCheckbox.checked;
  const proxyCheckbox = document.getElementById('proxy-order-checkbox');
  const isProxy = proxyCheckbox && proxyCheckbox.checked;

  if (!orderer) {
    if (isGuest) {
      showToast('게스트 이름을 입력해주세요.', 'error');
    } else {
      showToast('주문자를 선택해주세요.', 'error');
    }
    return;
  }

  // Validate proxy target if proxy order
  let proxyTarget = null;
  if (isProxy) {
    proxyTarget = getProxyTargetInfo();
    if (!proxyTarget) {
      showToast('대리주문 대상을 선택해주세요.', 'error');
      return;
    }
  }

  const menu = currentMenus.find(m => m.id === menuId);
  if (!menu) {
    showToast('메뉴를 찾을 수 없습니다.', 'error');
    return;
  }

  const qtyEl = document.getElementById(`qty-${menuId}`);
  const quantity = qtyEl ? parseInt(qtyEl.textContent, 10) || 1 : 1;

  // Determine restaurant name
  const restaurantName = selectedRestaurant ? selectedRestaurant.name : '기타';
  const totalAmount = menu.price * quantity;

  // Build order data
  const orderId = generateId();
  const orderData = {
    id: orderId,
    orderedBy: {
      id: orderer.id,
      name: orderer.name,
      position: orderer.position,
    },
    orderedFor: proxyTarget ? {
      id: proxyTarget.id,
      name: proxyTarget.name,
      position: proxyTarget.position,
    } : null,
    isProxy: isProxy,
    isGuest: isGuest,
    restaurant: restaurantName,
    items: [{
      name: menu.name,
      price: menu.price,
      quantity: quantity,
      category: menu.category || '',
      isManual: false,
    }],
    totalAmount: totalAmount,
    timestamp: new Date().toISOString(),
  };

  try {
    // Push order to Firebase
    await DB_REFS.order(orderId).set(orderData);

    // Reset quantity display back to 1
    if (qtyEl) qtyEl.textContent = '1';

    // Reset checkboxes and sub-sections
    if (guestCheckbox) guestCheckbox.checked = false;
    if (proxyCheckbox) proxyCheckbox.checked = false;
    const proxySection = document.getElementById('proxy-section');
    if (proxySection) proxySection.style.display = 'none';
    const guestSection = document.getElementById('guest-section');
    if (guestSection) guestSection.style.display = 'none';

    const displayName = proxyTarget ? proxyTarget.name : orderer.name;
    showToast(`${displayName}님의 주문이 즉시 전송되었습니다! 🎉`, 'success');

    // Auto-switch to the board tab
    switchTab('board');

    console.log('✅ Order submitted:', orderId);
  } catch (error) {
    console.error('❌ Order submission error:', error);
    showToast('주문 전송 중 오류가 발생했습니다.', 'error');
  }
}

/**
 * Direct submit manual order without cart
 */
async function directSubmitManualOrder() {
  // Validate orderer
  const orderer = getOrdererInfo();
  const guestCheckbox = document.getElementById('guest-order-checkbox');
  const isGuest = guestCheckbox && guestCheckbox.checked;
  const proxyCheckbox = document.getElementById('proxy-order-checkbox');
  const isProxy = proxyCheckbox && proxyCheckbox.checked;

  if (!orderer) {
    if (isGuest) {
      showToast('게스트 이름을 입력해주세요.', 'error');
    } else {
      showToast('주문자를 선택해주세요.', 'error');
    }
    return;
  }

  // Validate proxy target if proxy order
  let proxyTarget = null;
  if (isProxy) {
    proxyTarget = getProxyTargetInfo();
    if (!proxyTarget) {
      showToast('대리주문 대상을 선택해주세요.', 'error');
      return;
    }
  }

  const shopInput = document.getElementById('manual-shop');
  const menuInput = document.getElementById('manual-menu');
  const priceInput = document.getElementById('manual-price');

  const shopName = shopInput ? shopInput.value.trim() : '';
  const menuName = menuInput ? menuInput.value.trim() : '';
  const priceStr = priceInput ? priceInput.value.trim() : '';

  if (!menuName) {
    showToast('메뉴명을 입력해주세요.', 'error');
    return;
  }

  if (!priceStr || isNaN(parseFloat(priceStr))) {
    showToast('가격을 올바르게 입력해주세요.', 'error');
    return;
  }

  // Price is entered in full KRW or thousands.
  // Convert to thousands (3.8) for database consistency.
  const priceInWon = parseFloat(priceStr);
  const priceInThousands = priceInWon >= 100 ? priceInWon / 1000 : priceInWon;

  // Build manual order
  const orderId = generateId();
  const orderData = {
    id: orderId,
    orderedBy: {
      id: orderer.id,
      name: orderer.name,
      position: orderer.position,
    },
    orderedFor: proxyTarget ? {
      id: proxyTarget.id,
      name: proxyTarget.name,
      position: proxyTarget.position,
    } : null,
    isProxy: isProxy,
    isGuest: isGuest,
    restaurant: shopName || '기타 수동주문',
    items: [{
      name: menuName,
      price: priceInThousands,
      quantity: 1,
      category: 'MANUAL',
      isManual: true,
    }],
    totalAmount: priceInThousands,
    timestamp: new Date().toISOString(),
  };

  try {
    // Push order to Firebase
    await DB_REFS.order(orderId).set(orderData);

    // Clear inputs
    if (shopInput) shopInput.value = '';
    if (menuInput) menuInput.value = '';
    if (priceInput) priceInput.value = '';

    // Reset checkboxes and sub-sections
    if (guestCheckbox) guestCheckbox.checked = false;
    if (proxyCheckbox) proxyCheckbox.checked = false;
    const proxySection = document.getElementById('proxy-section');
    if (proxySection) proxySection.style.display = 'none';
    const guestSection = document.getElementById('guest-section');
    if (guestSection) guestSection.style.display = 'none';

    const displayName = proxyTarget ? proxyTarget.name : orderer.name;
    showToast(`${displayName}님의 수동 주문이 전송되었습니다! 🎉`, 'success');

    // Auto-switch to the board tab
    switchTab('board');

    console.log('✅ Manual order submitted:', orderId);
  } catch (error) {
    console.error('❌ Manual order submission error:', error);
    showToast('주문 전송 중 오류가 발생했습니다.', 'error');
  }
}

