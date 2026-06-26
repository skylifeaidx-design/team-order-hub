// ============================================================
// app.js - Main App Controller for Team Order Hub
// Handles tab routing, initialization, and toast notifications
// ============================================================

/**
 * Show a toast notification message
 * @param {string} message - Message to display
 * @param {'success'|'error'|'info'} type - Toast type for styling
 */
function showToast(message, type = 'info') {
  // Get or create toast container
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.style.cssText = `
      position: fixed;
      top: 20px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 10000;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      pointer-events: none;
    `;
    document.body.appendChild(container);
  }

  // Icon map for each type
  const icons = {
    success: '✅',
    error: '❌',
    info: 'ℹ️',
  };

  // Background color map
  const bgColors = {
    success: '#10B981',
    error: '#EF4444',
    info: '#3B82F6',
  };

  // Create toast element
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.style.cssText = `
    background: ${bgColors[type] || bgColors.info};
    color: #fff;
    padding: 12px 24px;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    pointer-events: auto;
    opacity: 0;
    transform: translateY(-12px);
    transition: all 0.3s ease;
    max-width: 400px;
    text-align: center;
    line-height: 1.4;
  `;
  toast.textContent = `${icons[type] || icons.info} ${message}`;

  container.appendChild(toast);

  // Trigger enter animation
  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
  });

  // Auto-remove after 3 seconds
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-12px)';
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
      // Clean up empty container
      if (container && container.children.length === 0) {
        container.remove();
      }
    }, 300);
  }, 3000);
}

// ============================================================
// Tab Navigation System
// ============================================================

/** Available tab names */
const TAB_NAMES = ['order', 'board', 'admin'];

/**
 * Switch to the specified tab
 * @param {string} tabName - One of 'order', 'board', 'admin'
 */
function switchTab(tabName) {
  if (!TAB_NAMES.includes(tabName)) {
    tabName = 'order';
  }

  // Update URL hash (without triggering hashchange re-entry)
  if (window.location.hash !== `#${tabName}`) {
    history.replaceState(null, '', `#${tabName}`);
  }

  // Toggle tab content visibility
  TAB_NAMES.forEach(name => {
    const content = document.getElementById(`tab-${name}`);
    const button = document.querySelector(`[data-tab="${name}"]`);

    if (content) {
      content.style.display = name === tabName ? 'block' : 'none';
      content.classList.toggle('active', name === tabName);
    }

    if (button) {
      button.classList.toggle('active', name === tabName);
    }
  });

  console.log(`📑 Tab switched to: ${tabName}`);
}

/**
 * Get the current tab from URL hash
 * @returns {string} tab name
 */
function getTabFromHash() {
  const hash = window.location.hash.replace('#', '');
  return TAB_NAMES.includes(hash) ? hash : 'order';
}

/**
 * Set up tab button click handlers and hash change listener
 */
function setupTabNavigation() {
  // Tab button click handlers
  const tabButtons = document.querySelectorAll('[data-tab]');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const tabName = btn.getAttribute('data-tab');
      switchTab(tabName);
    });
  });

  // Handle browser back/forward (hash change)
  window.addEventListener('hashchange', () => {
    switchTab(getTabFromHash());
  });
}

// ============================================================
// App Initialization
// ============================================================

/**
 * Initialize the entire application
 */
async function initApp() {
  console.log('🚀 Team Order Hub - Initializing...');

  try {
    // 1. Start Firebase connection monitoring
    if (typeof initConnectionMonitor === 'function') {
      initConnectionMonitor();
      console.log('🔗 Connection monitor started');
    }

    // 2. Seed default data (members, restaurants, session)
    await seedDefaultData();
    console.log('📦 Default data ready');

    // 3. Set up tab navigation
    setupTabNavigation();

    // 4. Initialize each tab module
    if (typeof initOrderTab === 'function') {
      await initOrderTab();
      console.log('🛒 Order tab initialized');
    }

    if (typeof initBoardTab === 'function') {
      await initBoardTab();
      console.log('📋 Board tab initialized');
    }

    if (typeof initAdminTab === 'function') {
      await initAdminTab();
      console.log('⚙️ Admin tab initialized');
    }

    // 5. Show the initial tab based on URL hash (default: order)
    switchTab(getTabFromHash());

    console.log('✅ Team Order Hub - Ready!');
  } catch (error) {
    console.error('❌ App initialization error:', error);
    showToast('앱 초기화 중 오류가 발생했습니다.', 'error');
  }
}

// ============================================================
// DOM Ready → Launch App
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  initApp();
});
