// ============================================================
// board.js - Order Board Tab Logic for Team Order Hub
// Real-time order display, summary, and session management
// ============================================================

/** Firebase listener unsubscribe references */
let ordersUnsubscribe = null;
let sessionUnsubscribe = null;

// ============================================================
// Initialization
// ============================================================

/**
 * Initialize the Board Tab
 * - Attach real-time Firebase listeners for orders and session
 * - Set up session management buttons
 */
async function initBoardTab() {
  try {
    // Real-time listener for orders
    setupOrdersListener();

    // Real-time listener for session info
    setupSessionListener();

    // Session management button events
    const newSessionBtn = document.getElementById('new-session-btn');
    if (newSessionBtn) {
      newSessionBtn.addEventListener('click', startNewSession);
    }

    const resetAllBtn = document.getElementById('reset-all-btn');
    if (resetAllBtn) {
      resetAllBtn.addEventListener('click', resetAllOrders);
    }

    console.log('📋 Board tab fully initialized');
  } catch (error) {
    console.error('❌ Board tab init error:', error);
    showToast('주문현황 탭 초기화 중 오류가 발생했습니다.', 'error');
  }
}

// ============================================================
// Firebase Real-time Listeners
// ============================================================

/**
 * Set up real-time listener on Firebase orders node
 * Triggers re-render whenever orders change
 */
function setupOrdersListener() {
  const ordersRef = DB_REFS.orders();

  ordersRef.on('value', (snapshot) => {
    const data = snapshot.val();
    renderOrderBoard(data);
    renderOrderSummary(data);
  }, (error) => {
    console.error('❌ Orders listener error:', error);
  });
}

/**
 * Set up real-time listener on Firebase session node
 * Updates session label whenever session changes
 */
function setupSessionListener() {
  const sessionRef = DB_REFS.session();

  sessionRef.on('value', (snapshot) => {
    const data = snapshot.val();
    updateSessionLabel(data);
  }, (error) => {
    console.error('❌ Session listener error:', error);
  });
}

/**
 * Update the session label display
 * @param {Object} sessionData - Session data { createdAt, label }
 */
function updateSessionLabel(sessionData) {
  const labelEl = document.getElementById('session-label');
  if (!labelEl) return;

  if (sessionData && sessionData.label) {
    labelEl.textContent = `📅 ${sessionData.label}`;
  } else {
    labelEl.textContent = '세션 정보 없음';
  }
}

// ============================================================
// Order Board Rendering
// ============================================================

/**
 * Render the main order board with orders grouped by person
 * @param {Object|null} ordersData - Raw orders data from Firebase { orderId: orderObj, ... }
 */
function renderOrderBoard(ordersData) {
  const container = document.getElementById('order-board');
  if (!container) return;

  // Empty state
  if (!ordersData || Object.keys(ordersData).length === 0) {
    container.innerHTML = `
      <div class="empty-state board-empty">
        <div class="empty-emoji">🍽️</div>
        <p>아직 주문이 없습니다</p>
        <p class="empty-sub">주문하기 탭에서 주문을 시작해보세요!</p>
      </div>
    `;
    return;
  }

  const orders = Object.values(ordersData);

  // Group orders by the person who the order is FOR (orderedFor if proxy, else orderedBy)
  const grouped = {};
  orders.forEach(order => {
    const person = order.orderedFor || order.orderedBy;
    if (!person) return;

    const key = person.id || person.name;
    if (!grouped[key]) {
      grouped[key] = {
        person: person,
        orders: [],
      };
    }
    grouped[key].orders.push(order);
  });

  // Render each person's order card
  const cards = Object.values(grouped).map(group => {
    return buildPersonOrderCard(group.person, group.orders);
  });

  container.innerHTML = cards.join('');
}

/**
 * Build HTML for a person's order card
 * @param {Object} person - { id, name, position }
 * @param {Array} orders - Array of order objects for this person
 * @returns {string} HTML string
 */
function buildPersonOrderCard(person, orders) {
  // Calculate subtotal for this person
  let subtotal = 0;

  // Build order items list
  const itemsHtml = orders.map(order => {
    const isProxy = order.isProxy && order.orderedBy;
    const proxyBadge = isProxy
      ? `<span class="badge badge--proxy">대리주문: ${order.orderedBy.name}</span>`
      : '';
    const guestBadge = order.isGuest
      ? '<span class="badge badge--guest">게스트</span>'
      : '';

    const orderItems = (order.items || []).map(item => {
      const itemTotal = item.price * item.quantity;
      subtotal += itemTotal;
      return `
        <div class="order-card__item">
          <span class="order-card__item-name">${item.name} <span class="order-card__item-qty">×${item.quantity}</span></span>
          <span class="order-card__item-price">${formatPrice(itemTotal)}원</span>
        </div>
      `;
    }).join('');

    return `
      <div class="order-card__entry" data-order-id="${order.id}" style="margin-bottom: var(--space-4);">
        <div class="order-card__meta" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-2); padding-bottom: var(--space-2); border-bottom: 1px dashed var(--color-border-light);">
          <div style="display: flex; gap: 4px; align-items: center;">
            ${proxyBadge}${guestBadge}
            <span class="order-card__restaurant" style="font-size: var(--font-size-xs); font-weight: var(--font-weight-medium); color: var(--color-text-light);">${order.restaurant || ''}</span>
          </div>
          <button class="btn-icon btn-icon--sm" onclick="deleteOrder('${order.id}')" title="이 주문 삭제" style="color: var(--color-danger); opacity: 0.7; border: none; background: none; cursor: pointer;">🗑️</button>
        </div>
        <div class="order-card__items">
          ${orderItems}
        </div>
      </div>
    `;
  }).join('');

  // Get initial char for avatar
  const avatarChar = person.name ? person.name.charAt(0) : '?';

  return `
    <div class="order-card">
      <div class="order-card__header">
        <div class="order-card__user">
          <div class="order-card__avatar">${avatarChar}</div>
          <div class="order-card__info">
            <div class="order-card__name">${person.name}</div>
            <div class="order-card__title">${person.position}</div>
          </div>
        </div>
        <span class="order-card__subtotal">${formatPrice(subtotal)}원</span>
      </div>
      <div class="order-card__body">
        ${itemsHtml}
      </div>
    </div>
  `;
}

// ============================================================
// Order Summary
// ============================================================

/**
 * Render the order summary section (totals, per-menu aggregation)
 * @param {Object|null} ordersData - Raw orders data from Firebase
 */
function renderOrderSummary(ordersData) {
  const container = document.getElementById('order-summary');
  if (!container) return;

  if (!ordersData || Object.keys(ordersData).length === 0) {
    container.innerHTML = `
      <h4 class="order-summary__title">📊 주문 요약</h4>
      <div class="order-summary__row">
        <span>주문 인원</span>
        <strong>0명</strong>
      </div>
      <div class="order-summary__row">
        <span>총 수량</span>
        <strong>0개</strong>
      </div>
      <div class="order-summary__row order-summary__row--total">
        <span>총 합계금액</span>
        <span>0원</span>
      </div>
    `;
    return;
  }

  const orders = Object.values(ordersData);

  // Count unique people (by orderedFor or orderedBy)
  const uniquePeople = new Set();
  let totalQty = 0;
  let totalAmount = 0;
  const menuAgg = {}; // { menuName: { quantity, totalPrice } }

  orders.forEach(order => {
    const person = order.orderedFor || order.orderedBy;
    if (person) {
      uniquePeople.add(person.id || person.name);
    }

    (order.items || []).forEach(item => {
      totalQty += item.quantity;
      totalAmount += item.price * item.quantity;

      const key = item.name;
      if (!menuAgg[key]) {
        menuAgg[key] = { name: item.name, quantity: 0, totalPrice: 0 };
      }
      menuAgg[key].quantity += item.quantity;
      menuAgg[key].totalPrice += item.price * item.quantity;
    });
  });

  // Sort menu aggregation by quantity descending
  const sortedMenus = Object.values(menuAgg).sort((a, b) => b.quantity - a.quantity);

  // Build menu breakdown rows
  const menuBreakdownHtml = sortedMenus.map(m => `
    <div class="order-summary__menu-tally-item">
      <span>${m.name}</span>
      <strong>${m.quantity}개 (${formatPrice(m.totalPrice)}원)</strong>
    </div>
  `).join('');

  container.innerHTML = `
    <h4 class="order-summary__title">📊 주문 요약</h4>
    <div class="order-summary__row">
      <span>주문 인원</span>
      <strong>${uniquePeople.size}명</strong>
    </div>
    <div class="order-summary__row">
      <span>총 수량</span>
      <strong>${totalQty}개</strong>
    </div>
    <div class="order-summary__row order-summary__row--total">
      <span>총 합계금액</span>
      <span>${formatPrice(totalAmount)}원</span>
    </div>

    <div class="order-summary__menu-tally">
      <div class="order-summary__menu-tally-title">메뉴별 집계</div>
      ${menuBreakdownHtml}
    </div>
  `;
}

// ============================================================
// Session Management
// ============================================================

/**
 * Start a new session: clear all orders, create new session timestamp
 */
async function startNewSession() {
  const confirmed = confirm('새 세션을 시작하면 모든 주문이 초기화됩니다.\n계속하시겠습니까?');
  if (!confirmed) return;

  try {
    // Delete all orders
    await DB_REFS.orders().remove();

    // Create new session
    const newSession = {
      createdAt: new Date().toISOString(),
      label: formatSessionLabel(),
    };
    await DB_REFS.session().set(newSession);

    showToast('새 세션이 시작되었습니다! 🆕', 'success');
    console.log('🆕 New session started:', newSession.label);
  } catch (error) {
    console.error('❌ Error starting new session:', error);
    showToast('세션 시작 중 오류가 발생했습니다.', 'error');
  }
}

/**
 * Reset all orders (without changing the session)
 */
async function resetAllOrders() {
  const confirmed = confirm('모든 주문을 삭제하시겠습니까?\n이 작업은 되돌릴 수 없습니다.');
  if (!confirmed) return;

  try {
    await DB_REFS.orders().remove();
    showToast('모든 주문이 초기화되었습니다.', 'info');
    console.log('🗑️ All orders cleared');
  } catch (error) {
    console.error('❌ Error resetting orders:', error);
    showToast('주문 초기화 중 오류가 발생했습니다.', 'error');
  }
}

// ============================================================
// Individual Order Deletion
// ============================================================

/**
 * Delete a single order from Firebase
 * @param {string} orderId - The order ID to delete
 */
async function deleteOrder(orderId) {
  const confirmed = confirm('이 주문을 삭제하시겠습니까?');
  if (!confirmed) return;

  try {
    await DB_REFS.order(orderId).remove();
    showToast('주문이 삭제되었습니다.', 'info');
    console.log(`🗑️ Order deleted: ${orderId}`);
    // No need to manually re-render — the real-time listener will update automatically
  } catch (error) {
    console.error('❌ Error deleting order:', error);
    showToast('주문 삭제 중 오류가 발생했습니다.', 'error');
  }
}
