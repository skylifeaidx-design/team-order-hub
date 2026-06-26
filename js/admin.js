// ============================================================
// admin.js - Admin Tab Logic for Team Order Hub
// ============================================================

let currentEditRestaurant = null; // Currently editing restaurant

/**
 * Initialize the Admin tab
 */
function initAdminTab() {
  // Load members
  DB_REFS.members().on('value', (snap) => {
    const members = snap.val() || {};
    renderMemberList(members);
  });

  // Load restaurants
  DB_REFS.restaurants().on('value', (snap) => {
    const restaurants = snap.val() || {};
    renderRestaurantList(restaurants);
  });

  // Add member form
  const addMemberBtn = document.getElementById('add-member-btn');
  if (addMemberBtn) {
    addMemberBtn.addEventListener('click', addMember);
  }

  // Add member on Enter key
  const memberNameInput = document.getElementById('member-name-input');
  const memberPositionInput = document.getElementById('member-position-input');
  if (memberNameInput) {
    memberNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addMember();
    });
  }
  if (memberPositionInput) {
    memberPositionInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addMember();
    });
  }

  // Add restaurant form
  const addRestBtn = document.getElementById('add-restaurant-btn');
  if (addRestBtn) {
    addRestBtn.addEventListener('click', addRestaurant);
  }

  const restNameInput = document.getElementById('restaurant-name-input');
  if (restNameInput) {
    restNameInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addRestaurant();
    });
  }

  // Modal close
  const modalOverlay = document.getElementById('menu-modal');
  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) closeMenuModal();
    });
  }

  const modalCloseBtn = document.getElementById('modal-close-btn');
  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', closeMenuModal);
  }

  // Add menu item in modal
  const addMenuBtn = document.getElementById('add-menu-btn');
  if (addMenuBtn) {
    addMenuBtn.addEventListener('click', addMenuItem);
  }
}

// ============================================================
// Member Management
// ============================================================

/**
 * Render the member list in the admin panel
 */
function renderMemberList(members) {
  const container = document.getElementById('member-list');
  if (!container) return;

  const memberArray = Object.values(members);
  if (memberArray.length === 0) {
    container.innerHTML = '<div class="empty-state"><span class="empty-icon">👥</span><p>등록된 팀원이 없습니다</p></div>';
    return;
  }

  container.innerHTML = memberArray.map(member => `
    <div class="admin-list-item" data-id="${member.id}">
      <div class="admin-list-item__info">
        <span class="admin-list-item__name">${member.name}</span>
        <span class="admin-list-item__meta">${member.position || ''}</span>
      </div>
      <div class="admin-list-item__actions">
        <button class="btn-icon" onclick="editMember('${member.id}', '${member.name}', '${member.position || ''}')" title="수정">✏️</button>
        <button class="btn-icon btn-icon--danger" onclick="deleteMember('${member.id}', '${member.name}')" title="삭제">🗑️</button>
      </div>
    </div>
  `).join('');
}

/**
 * Add a new team member
 */
function addMember() {
  const nameInput = document.getElementById('member-name-input');
  const positionInput = document.getElementById('member-position-input');
  const name = nameInput.value.trim();
  const position = positionInput.value.trim();

  if (!name) {
    showToast('이름을 입력해주세요', 'error');
    nameInput.focus();
    return;
  }

  const id = 'm_' + generateId();
  DB_REFS.member(id).set({
    id: id,
    name: name,
    position: position,
    isDefault: false,
  }).then(() => {
    showToast(`${name} ${position} 추가 완료! 👋`, 'success');
    nameInput.value = '';
    positionInput.value = '';
    nameInput.focus();
  }).catch(err => {
    showToast('추가 실패: ' + err.message, 'error');
  });
}

/**
 * Edit an existing member (inline prompt)
 */
function editMember(id, currentName, currentPosition) {
  const newName = prompt('이름 수정:', currentName);
  if (newName === null) return;
  const newPosition = prompt('직급 수정:', currentPosition);
  if (newPosition === null) return;

  if (!newName.trim()) {
    showToast('이름은 비울 수 없습니다', 'error');
    return;
  }

  DB_REFS.member(id).update({
    name: newName.trim(),
    position: newPosition.trim(),
  }).then(() => {
    showToast('팀원 정보 수정 완료! ✏️', 'success');
  }).catch(err => {
    showToast('수정 실패: ' + err.message, 'error');
  });
}

/**
 * Delete a member
 */
function deleteMember(id, name) {
  if (!confirm(`정말 ${name}님을 삭제하시겠습니까?`)) return;

  DB_REFS.member(id).remove().then(() => {
    showToast(`${name}님 삭제 완료`, 'info');
  }).catch(err => {
    showToast('삭제 실패: ' + err.message, 'error');
  });
}

// ============================================================
// Restaurant Management
// ============================================================

/**
 * Render the restaurant list in the admin panel
 */
function renderRestaurantList(restaurants) {
  const container = document.getElementById('restaurant-list-admin');
  if (!container) return;

  const restArray = Object.values(restaurants);
  if (restArray.length === 0) {
    container.innerHTML = '<div class="empty-state"><span class="empty-icon">🏪</span><p>등록된 음식점이 없습니다</p></div>';
    return;
  }

  container.innerHTML = restArray.map(rest => {
    const menuCount = rest.menus ? Object.keys(rest.menus).length : 0;
    return `
      <div class="admin-list-item" data-id="${rest.id}">
        <div class="admin-list-item__info">
          <span class="admin-list-item__name">🏪 ${rest.name}</span>
          <span class="admin-list-item__meta">${rest.nameEn || ''} · 메뉴 ${menuCount}개</span>
        </div>
        <div class="admin-list-item__actions">
          <button class="btn btn--sm btn--primary" onclick="openMenuModal('${rest.id}')">📝 메뉴편집</button>
          <button class="btn-icon btn-icon--danger" onclick="deleteRestaurant('${rest.id}', '${rest.name}')" title="삭제">🗑️</button>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Add a new restaurant
 */
function addRestaurant() {
  const nameInput = document.getElementById('restaurant-name-input');
  const name = nameInput.value.trim();

  if (!name) {
    showToast('음식점 이름을 입력해주세요', 'error');
    nameInput.focus();
    return;
  }

  const id = 'rest_' + generateId();
  DB_REFS.restaurant(id).set({
    id: id,
    name: name,
    nameEn: '',
    menus: {},
  }).then(() => {
    showToast(`${name} 추가 완료! 🏪`, 'success');
    nameInput.value = '';
    nameInput.focus();
  }).catch(err => {
    showToast('추가 실패: ' + err.message, 'error');
  });
}

/**
 * Delete a restaurant
 */
function deleteRestaurant(id, name) {
  if (!confirm(`정말 ${name}을(를) 삭제하시겠습니까?\n등록된 모든 메뉴도 함께 삭제됩니다.`)) return;

  DB_REFS.restaurant(id).remove().then(() => {
    showToast(`${name} 삭제 완료`, 'info');
  }).catch(err => {
    showToast('삭제 실패: ' + err.message, 'error');
  });
}

// ============================================================
// Menu Modal Management
// ============================================================

/**
 * Open the menu editing modal for a restaurant
 */
function openMenuModal(restaurantId) {
  currentEditRestaurant = restaurantId;
  const modal = document.getElementById('menu-modal');
  if (!modal) return;

  // Get restaurant data
  DB_REFS.restaurant(restaurantId).once('value').then(snap => {
    const restaurant = snap.val();
    if (!restaurant) return;

    document.getElementById('modal-title').textContent = `📝 ${restaurant.name} 메뉴 편집`;
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    // Load existing categories for dropdown
    loadCategoryDropdown(restaurant.menus || {});

    // Listen for menu changes
    DB_REFS.menus(restaurantId).on('value', (menuSnap) => {
      renderMenuEditList(menuSnap.val() || {});
      loadCategoryDropdown(menuSnap.val() || {});
    });
  });
}

/**
 * Close the menu modal
 */
function closeMenuModal() {
  const modal = document.getElementById('menu-modal');
  if (!modal) return;

  modal.classList.remove('active');
  document.body.style.overflow = '';

  // Remove listener
  if (currentEditRestaurant) {
    DB_REFS.menus(currentEditRestaurant).off('value');
    currentEditRestaurant = null;
  }
}

/**
 * Load existing categories into the category dropdown
 */
function loadCategoryDropdown(menus) {
  const select = document.getElementById('menu-category-select');
  if (!select) return;

  const categories = new Set();
  Object.values(menus).forEach(item => {
    if (item.category) categories.add(item.category);
  });

  const currentVal = select.value;
  select.innerHTML = '<option value="">카테고리 선택</option>';
  categories.forEach(cat => {
    select.innerHTML += `<option value="${cat}">${cat}</option>`;
  });
  select.innerHTML += '<option value="__new__">+ 새 카테고리</option>';

  if (currentVal) select.value = currentVal;
}

/**
 * Render the editable menu list inside the modal
 */
function renderMenuEditList(menus) {
  const container = document.getElementById('menu-edit-list');
  if (!container) return;

  const menuArray = Object.values(menus);
  if (menuArray.length === 0) {
    container.innerHTML = '<div class="empty-state"><span class="empty-icon">📋</span><p>등록된 메뉴가 없습니다</p></div>';
    return;
  }

  // Group by category
  const grouped = {};
  menuArray.forEach(item => {
    const cat = item.category || '기타';
    if (!grouped[cat]) grouped[cat] = [];
    grouped[cat].push(item);
  });

  let html = '';
  Object.keys(grouped).forEach(cat => {
    const emoji = grouped[cat][0]?.categoryEmoji || '📋';
    html += `<div class="menu-category-group">`;
    html += `<h4 class="menu-category-title">${emoji} ${cat}</h4>`;
    grouped[cat].forEach(item => {
      html += `
        <div class="admin-list-item menu-edit-item" style="gap: var(--space-3);">
          <div class="admin-list-item__info" style="flex: 2;">
            <span class="admin-list-item__name">${item.name}</span>
            <span class="admin-list-item__meta">${item.desc || ''}</span>
          </div>
          <div class="admin-list-item__meta" style="font-weight: var(--font-weight-semibold); color: var(--color-primary-dark); white-space: nowrap; margin-right: var(--space-2);">₩${formatPrice(item.price)}</div>
          <div class="admin-list-item__actions">
            <button class="btn-icon" onclick="editMenuItem('${item.id}')" title="수정">✏️</button>
            <button class="btn-icon btn-icon--danger" onclick="deleteMenuItem('${item.id}')" title="삭제">🗑️</button>
          </div>
        </div>
      `;
    });
    html += `</div>`;
  });

  container.innerHTML = html;
}

/**
 * Add a new menu item to the current restaurant
 */
function addMenuItem() {
  if (!currentEditRestaurant) return;

  const categorySelect = document.getElementById('menu-category-select');
  const newCategoryInput = document.getElementById('new-category-input');
  const nameInput = document.getElementById('menu-name-input');
  const priceInput = document.getElementById('menu-price-input');
  const descInput = document.getElementById('menu-desc-input');

  let category = categorySelect.value;
  if (category === '__new__') {
    category = newCategoryInput.value.trim();
    if (!category) {
      showToast('새 카테고리 이름을 입력해주세요', 'error');
      newCategoryInput.focus();
      return;
    }
  }

  const name = nameInput.value.trim();
  const priceStr = priceInput.value.trim();
  const desc = descInput ? descInput.value.trim() : '';

  if (!category) {
    showToast('카테고리를 선택해주세요', 'error');
    return;
  }
  if (!name) {
    showToast('메뉴 이름을 입력해주세요', 'error');
    nameInput.focus();
    return;
  }
  if (!priceStr || isNaN(parseFloat(priceStr))) {
    showToast('가격을 올바르게 입력해주세요 (예: 3.8)', 'error');
    priceInput.focus();
    return;
  }

  const menuId = generateId();
  DB_REFS.menu(currentEditRestaurant, menuId).set({
    id: menuId,
    name: name,
    desc: desc,
    price: parseFloat(priceStr),
    category: category,
    categoryEmoji: getCategoryEmoji(category),
  }).then(() => {
    showToast(`${name} 추가 완료! 🍽️`, 'success');
    nameInput.value = '';
    priceInput.value = '';
    if (descInput) descInput.value = '';
    nameInput.focus();
  }).catch(err => {
    showToast('메뉴 추가 실패: ' + err.message, 'error');
  });
}

/**
 * Edit an existing menu item
 */
function editMenuItem(menuId) {
  if (!currentEditRestaurant) return;

  DB_REFS.menu(currentEditRestaurant, menuId).once('value').then(snap => {
    const item = snap.val();
    if (!item) return;

    const newName = prompt('메뉴 이름:', item.name);
    if (newName === null) return;
    const newPrice = prompt('가격 (천원 단위, 예: 3.8):', item.price);
    if (newPrice === null) return;

    if (!newName.trim()) {
      showToast('메뉴 이름은 비울 수 없습니다', 'error');
      return;
    }
    if (isNaN(parseFloat(newPrice))) {
      showToast('올바른 가격을 입력해주세요', 'error');
      return;
    }

    DB_REFS.menu(currentEditRestaurant, menuId).update({
      name: newName.trim(),
      price: parseFloat(newPrice),
    }).then(() => {
      showToast('메뉴 수정 완료! ✏️', 'success');
    }).catch(err => {
      showToast('수정 실패: ' + err.message, 'error');
    });
  });
}

/**
 * Delete a menu item
 */
function deleteMenuItem(menuId) {
  if (!currentEditRestaurant) return;
  if (!confirm('이 메뉴를 삭제하시겠습니까?')) return;

  DB_REFS.menu(currentEditRestaurant, menuId).remove().then(() => {
    showToast('메뉴 삭제 완료', 'info');
  }).catch(err => {
    showToast('삭제 실패: ' + err.message, 'error');
  });
}

/**
 * Get emoji for a category name
 */
function getCategoryEmoji(category) {
  const emojiMap = {
    'AMERICANO': '☕',
    'LATTE': '🥛',
    'NONCOFFEE': '🍫',
    'CREAM': '🍦',
    'SIGNATURE': '⭐',
    'TEA': '🍵',
    'ADE': '🍋',
    '100% SQUEEZED JUICE': '🍊',
    'FRESH JUICE': '🧃',
    'SMOOTHIE AND SHAKE': '🥤',
    'ICECREAM': '🍨',
    'YOGURT ICECREAM': '🍧',
    'ADD': '➕',
  };
  return emojiMap[category] || '🍽️';
}

// Handle category select change to show/hide new category input
document.addEventListener('change', (e) => {
  if (e.target.id === 'menu-category-select') {
    const newCatInput = document.getElementById('new-category-input');
    if (newCatInput) {
      newCatInput.style.display = e.target.value === '__new__' ? 'block' : 'none';
    }
  }
});
