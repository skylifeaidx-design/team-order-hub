// Firebase Configuration for Team Order Hub
// NOTE: Replace the config values below with your actual Firebase project config
// Go to Firebase Console > Project Settings > Your apps > Web app > Config

const firebaseConfig = {
  apiKey: "AIzaSyCThK1qJuOm6cwCZEfTUxbkxuJKHRPi3rA",
  authDomain: "team-order-hub.firebaseapp.com",
  databaseURL: "https://team-order-hub-default-rtdb.firebaseio.com",
  projectId: "team-order-hub",
  storageBucket: "team-order-hub.firebasestorage.app",
  messagingSenderId: "1017943384669",
  appId: "1:1017943384669:web:e5161846d0b8a6786163b4"
};

// Check if we should use Mock Mode (LocalStorage fallback)
const isMockMode = !firebaseConfig.apiKey || firebaseConfig.apiKey === "YOUR_API_KEY";

let db;
let connectedRef;

if (isMockMode) {
  console.warn("⚠️ Firebase API Key가 설정되지 않았습니다. 로컬 테스트용 Mock 데이터베이스(LocalStorage) 모드로 동작합니다. 실시간 동기화를 원하시면 firebase-config.js에 실제 Firebase 키를 입력해주세요.");

  // Simple Mock Database implementation using LocalStorage
  class MockDatabase {
    constructor() {
      this.listeners = {};
      if (!localStorage.getItem('team_order_mock_db')) {
        localStorage.setItem('team_order_mock_db', JSON.stringify({}));
      }

      // Sync across tabs/windows (for testing multiple devices or screens locally)
      window.addEventListener('storage', (e) => {
        if (e.key === 'team_order_mock_db') {
          this._triggerAll();
        }
      });
    }

    _getData() {
      try {
        return JSON.parse(localStorage.getItem('team_order_mock_db')) || {};
      } catch (e) {
        return {};
      }
    }

    _setData(data) {
      localStorage.setItem('team_order_mock_db', JSON.stringify(data));
      this._triggerAll();
    }

    _triggerAll() {
      Object.keys(this.listeners).forEach(path => {
        const val = this._getValueByPath(path);
        const callbacks = this.listeners[path] || [];
        callbacks.forEach(cb => {
          try {
            cb(new MockSnapshot(val));
          } catch (e) {
            console.error('Error in mock DB listener callback:', e);
          }
        });
      });
    }

    _getValueByPath(path) {
      const data = this._getData();
      if (!path || path === '/') return data;

      const parts = path.split('/').filter(Boolean);
      let current = data;
      for (const part of parts) {
        if (current && typeof current === 'object') {
          current = current[part];
        } else {
          return undefined;
        }
      }
      return current;
    }

    _setValueByPath(path, value) {
      const data = this._getData();
      if (!path || path === '/') {
        this._setData(value);
        return;
      }

      const parts = path.split('/').filter(Boolean);
      let current = data;
      for (let i = 0; i < parts.length - 1; i++) {
        const part = parts[i];
        if (!current[part] || typeof current[part] !== 'object') {
          current[part] = {};
        }
        current = current[part];
      }

      const lastPart = parts[parts.length - 1];
      if (value === null) {
        delete current[lastPart];
      } else {
        current[lastPart] = value;
      }
      this._setData(data);
    }

    ref(path = '') {
      const dbInstance = this;
      return {
        once: function(eventType) {
          return new Promise((resolve) => {
            const val = dbInstance._getValueByPath(path);
            resolve(new MockSnapshot(val));
          });
        },
        set: function(value) {
          return new Promise((resolve) => {
            dbInstance._setValueByPath(path, value);
            resolve();
          });
        },
        push: function(value) {
          const newId = 'mock_id_' + Math.random().toString(36).substr(2, 9);
          const itemPath = path ? `${path}/${newId}` : newId;
          
          let resolvedValue = value;
          if (value && typeof value === 'object') {
            resolvedValue = { ...value, id: newId };
          }
          
          return new Promise((resolve) => {
            dbInstance._setValueByPath(itemPath, resolvedValue);
            resolve({
              key: newId,
              ref: dbInstance.ref(itemPath)
            });
          });
        },
        remove: function() {
          return new Promise((resolve) => {
            dbInstance._setValueByPath(path, null);
            resolve();
          });
        },
        on: function(eventType, callback) {
          if (!dbInstance.listeners[path]) {
            dbInstance.listeners[path] = [];
          }
          dbInstance.listeners[path].push(callback);
          
          // Initial callback invocation
          const val = dbInstance._getValueByPath(path);
          setTimeout(() => {
            callback(new MockSnapshot(val));
          }, 0);
          
          return callback;
        },
        off: function(eventType, callback) {
          if (!dbInstance.listeners[path]) return;
          if (!callback) {
            delete dbInstance.listeners[path];
          } else {
            dbInstance.listeners[path] = dbInstance.listeners[path].filter(cb => cb !== callback);
          }
        }
      };
    }
  }

  class MockSnapshot {
    constructor(val) {
      this._val = val;
    }
    val() {
      return this._val;
    }
    exists() {
      if (this._val === null || this._val === undefined) return false;
      if (typeof this._val === 'object') {
        return Object.keys(this._val).length > 0;
      }
      return true;
    }
    forEach(callback) {
      if (this._val && typeof this._val === 'object') {
        Object.keys(this._val).forEach(key => {
          callback(new MockSnapshot(this._val[key]));
        });
      }
    }
  }

  db = new MockDatabase();

  // Connection monitoring for Mock Mode
  connectedRef = {
    on: function(eventType, callback) {
      // Always online in local mock mode
      setTimeout(() => callback({ val: () => true }), 100);
      return callback;
    },
    off: function() {}
  };

} else {
  // Initialize Firebase (Actual Mode)
  firebase.initializeApp(firebaseConfig);
  db = firebase.database();
  connectedRef = db.ref(".info/connected");
}

/**
 * Monitor Firebase connection status and update the UI indicator.
 * Shows a green dot when connected, red dot when disconnected.
 */
function initConnectionMonitor() {
  const statusEl = document.getElementById('connection-status');
  if (!statusEl) return;

  connectedRef.on("value", (snap) => {
    if (snap.val() === true) {
      statusEl.innerHTML = '<span class="status-dot online"></span> 실시간 연결됨';
      statusEl.className = 'connection-status online';
    } else {
      statusEl.innerHTML = '<span class="status-dot offline"></span> 연결 끊김';
      statusEl.className = 'connection-status offline';
    }
  });
}

// Database reference helpers
const DB_REFS = {
  restaurants: () => db.ref('restaurants'),
  restaurant: (id) => db.ref(`restaurants/${id}`),
  menus: (restaurantId) => db.ref(`restaurants/${restaurantId}/menus`),
  menu: (restaurantId, menuId) => db.ref(`restaurants/${restaurantId}/menus/${menuId}`),
  members: () => db.ref('members'),
  member: (id) => db.ref(`members/${id}`),
  orders: () => db.ref('orders'),
  order: (id) => db.ref(`orders/${id}`),
  session: () => db.ref('session'),
};
