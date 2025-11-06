// ============================================
// Firebase 整合
// ============================================

// Firebase 服務實例 (從 index.html 初始化)
let auth = null;
let db = null;
let currentUser = null;

// 等待 Firebase 初始化
function waitForFirebase() {
  return new Promise((resolve) => {
    const checkFirebase = setInterval(() => {
      if (window.firebaseAuth && window.firebaseDb) {
        auth = window.firebaseAuth;
        db = window.firebaseDb;
        clearInterval(checkFirebase);
        resolve();
      }
    }, 100);
  });
}

// Firebase 認證相關函數
async function loginUser(email, password) {
  try {
    const { signInWithEmailAndPassword } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js');
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    currentUser = userCredential.user;
    await syncUserData();
    return { success: true };
  } catch (error) {
    return { success: false, error: getErrorMessage(error.code) };
  }
}

async function registerUser(email, password, displayName) {
  try {
    const { createUserWithEmailAndPassword, updateProfile } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js');
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    currentUser = userCredential.user;
    
    // 更新用戶顯示名稱
    await updateProfile(currentUser, { displayName });
    
    // 創建用戶資料
    await createUserProfile(currentUser.uid, displayName, email);
    await syncUserData();
    
    return { success: true };
  } catch (error) {
    return { success: false, error: getErrorMessage(error.code) };
  }
}

async function logoutUser() {
  try {
    const { signOut } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js');
    await signOut(auth);
    currentUser = null;
    state.cartItems = [];
    state.wishlistItems = [];
    updateUI();
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Firestore 資料庫操作
async function createUserProfile(uid, displayName, email) {
  try {
    const { doc, setDoc } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js');
    await setDoc(doc(db, 'users', uid), {
      displayName,
      email,
      createdAt: new Date().toISOString(),
      cartItems: [],
      wishlistItems: []
    });
  } catch (error) {
    console.error('創建用戶資料失敗:', error);
  }
}

async function syncUserData() {
  if (!currentUser) return;
  
  try {
    const { doc, getDoc } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js');
    const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
    
    if (userDoc.exists()) {
      const userData = userDoc.data();
      state.cartItems = userData.cartItems || [];
      state.wishlistItems = userData.wishlistItems || [];
      updateUI();
    }
  } catch (error) {
    console.error('同步用戶資料失敗:', error);
  }
}

async function saveUserData() {
  if (!currentUser) {
    // 未登入時使用 localStorage
    saveState();
    return;
  }
  
  try {
    const { doc, updateDoc } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js');
    await updateDoc(doc(db, 'users', currentUser.uid), {
      cartItems: state.cartItems,
      wishlistItems: state.wishlistItems,
      lastUpdated: new Date().toISOString()
    });
    // 同時也保存到 localStorage 作為備份
    saveState();
  } catch (error) {
    console.error('儲存用戶資料失敗:', error);
    // 失敗時使用 localStorage
    saveState();
  }
}

// 錯誤訊息轉換
function getErrorMessage(errorCode) {
  const errorMessages = {
    'auth/email-already-in-use': '此 Email 已被註冊',
    'auth/invalid-email': 'Email 格式不正確',
    'auth/operation-not-allowed': '此操作未被允許',
    'auth/weak-password': '密碼強度不足，請使用至少 6 個字元',
    'auth/user-disabled': '此帳號已被停用',
    'auth/user-not-found': '找不到此用戶',
    'auth/wrong-password': '密碼錯誤',
    'auth/invalid-credential': 'Email 或密碼錯誤',
    'auth/too-many-requests': '登入嘗試次數過多，請稍後再試'
  };
  return errorMessages[errorCode] || '發生錯誤，請稍後再試';
}

// Products Data
const products = [
  {
    id: '1',
    name: '繽紛耐咬寵物玩具組合',
    price: 299,
    originalPrice: 450,
    image: 'https://images.unsplash.com/photo-1549297161-14f79605a74c?w=400',
    category: 'toys',
    badge: '熱賣',
    rating: 4.8,
    reviews: 256,
  },
  {
    id: '2',
    name: '貓咪陶瓷雙碗餐具組',
    price: 680,
    originalPrice: 890,
    image: 'https://images.unsplash.com/photo-1722267432520-24755f9e218d?w=400',
    category: 'accessories',
    badge: '新品',
    rating: 4.9,
    reviews: 189,
  },
  {
    id: '3',
    name: '舒適寵物睡墊床墊',
    price: 1280,
    originalPrice: 1680,
    image: 'https://images.unsplash.com/photo-1581888227599-779811939961?w=400',
    category: 'beds',
    rating: 4.7,
    reviews: 342,
  },
  {
    id: '4',
    name: '時尚寵物外出牽繩',
    price: 450,
    image: 'https://images.unsplash.com/photo-1621101164063-ba88826cb918?w=400',
    category: 'accessories',
    rating: 4.6,
    reviews: 128,
  },
  {
    id: '5',
    name: '貓咪逗貓棒玩具',
    price: 180,
    originalPrice: 250,
    image: 'https://images.unsplash.com/photo-1545249390-6bdfa286032f?w=400',
    category: 'toys',
    badge: '熱賣',
    rating: 4.9,
    reviews: 567,
  },
  {
    id: '6',
    name: '天然寵物零食點心',
    price: 320,
    image: 'https://images.unsplash.com/photo-1690876821657-1fe926211657?w=400',
    category: 'food',
    rating: 4.8,
    reviews: 445,
  },
  {
    id: '7',
    name: '時尚寵物項圈',
    price: 380,
    originalPrice: 520,
    image: 'https://images.unsplash.com/photo-1667716705760-233650f8f3fe?w=400',
    category: 'accessories',
    rating: 4.5,
    reviews: 234,
  },
  {
    id: '8',
    name: '貓咪抓柱玩具',
    price: 890,
    originalPrice: 1200,
    image: 'https://images.unsplash.com/photo-1545249390-6bdfa286032f?w=400',
    category: 'toys',
    badge: '新品',
    rating: 4.7,
    reviews: 156,
  },
  {
    id: '9',
    name: '智慧寵物飲水機',
    price: 1580,
    originalPrice: 1980,
    image: 'https://images.unsplash.com/photo-1643624050871-fcb133e45037?w=400',
    category: 'accessories',
    badge: '新品',
    rating: 4.9,
    reviews: 298,
  },
  {
    id: '10',
    name: '寵物美容梳毛刷',
    price: 280,
    image: 'https://images.unsplash.com/photo-1730403257848-a38a393f1b60?w=400',
    category: 'care',
    rating: 4.6,
    reviews: 412,
  },
  {
    id: '11',
    name: '寵物外出提籠',
    price: 1680,
    originalPrice: 2200,
    image: 'https://images.unsplash.com/photo-1608060375223-c5ab552bc9a9?w=400',
    category: 'accessories',
    rating: 4.8,
    reviews: 187,
  },
  {
    id: '12',
    name: '天然寵物洗毛精',
    price: 420,
    originalPrice: 550,
    image: 'https://images.unsplash.com/photo-1608571899793-a1c0c27a7555?w=400',
    category: 'care',
    badge: '熱賣',
    rating: 4.7,
    reviews: 523,
  },
  {
    id: '13',
    name: '耐咬骨頭玩具',
    price: 199,
    image: 'https://images.unsplash.com/photo-1588829009249-58d2fa22041b?w=400',
    category: 'toys',
    rating: 4.5,
    reviews: 345,
  },
  {
    id: '14',
    name: '貓砂盆全自動',
    price: 2880,
    originalPrice: 3680,
    image: 'https://images.unsplash.com/photo-1727510153658-643787acb16a?w=400',
    category: 'care',
    badge: '新品',
    rating: 4.8,
    reviews: 167,
  },
  {
    id: '15',
    name: '柔軟寵物毯子',
    price: 680,
    originalPrice: 880,
    image: 'https://images.unsplash.com/photo-1646186260227-4dfe6805d4bc?w=400',
    category: 'beds',
    rating: 4.6,
    reviews: 289,
  },
  {
    id: '16',
    name: '狗狗訓練零食',
    price: 280,
    image: 'https://images.unsplash.com/photo-1761660304474-d921d4d3f49d?w=400',
    category: 'food',
    badge: '熱賣',
    rating: 4.9,
    reviews: 612,
  },
];

// State Management
let state = {
  currentView: 'home',
  activeCategory: 'all',
  currentPage: 1,
  itemsPerPage: 8,
  cartItems: [],
  wishlistItems: [],
  selectedProduct: null,
};

// Load state from localStorage
function loadState() {
  const savedCart = localStorage.getItem('cartItems');
  const savedWishlist = localStorage.getItem('wishlistItems');
  
  if (savedCart) {
    state.cartItems = JSON.parse(savedCart);
  }
  if (savedWishlist) {
    state.wishlistItems = JSON.parse(savedWishlist);
  }
  
  updateBadges();
}

// Save state to localStorage
function saveState() {
  localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
  localStorage.setItem('wishlistItems', JSON.stringify(state.wishlistItems));
}

// Update UI
function updateUI() {
  updateBadges();
  renderProducts();
  renderCart();
  renderWishlist();
  updateUserDisplay();
}

// Update user display
function updateUserDisplay() {
  const profileBtn = document.getElementById('profileBtn');
  if (currentUser) {
    profileBtn.querySelector('.icon').textContent = '👤';
    profileBtn.setAttribute('title', currentUser.displayName || currentUser.email);
  } else {
    profileBtn.querySelector('.icon').textContent = '👤';
    profileBtn.setAttribute('title', '登入');
  }
}

// Update badges
function updateBadges() {
  const cartCount = state.cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const wishlistCount = state.wishlistItems.length;
  
  const cartBadge = document.getElementById('cartBadge');
  const wishlistBadge = document.getElementById('wishlistBadge');
  
  if (cartCount > 0) {
    cartBadge.textContent = cartCount;
    cartBadge.classList.add('active');
  } else {
    cartBadge.classList.remove('active');
  }
  
  if (wishlistCount > 0) {
    wishlistBadge.textContent = wishlistCount;
    wishlistBadge.classList.add('active');
  } else {
    wishlistBadge.classList.remove('active');
  }
}

// Filter products by category
function getFilteredProducts() {
  if (state.activeCategory === 'all') {
    return products;
  }
  return products.filter(p => p.category === state.activeCategory);
}

// Get paginated products
function getPaginatedProducts() {
  const filtered = getFilteredProducts();
  const startIndex = (state.currentPage - 1) * state.itemsPerPage;
  const endIndex = startIndex + state.itemsPerPage;
  return filtered.slice(startIndex, endIndex);
}

// Render product card
function renderProductCard(product) {
  const isInWishlist = state.wishlistItems.some(item => item.id === product.id);
  const discount = product.originalPrice 
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;
  
  const stars = '★'.repeat(Math.floor(product.rating)) + '☆'.repeat(5 - Math.floor(product.rating));
  
  return `
    <div class="product-card" data-product-id="${product.id}">
      <div class="product-image-container" onclick="viewProductDetail('${product.id}')">
        <img src="${product.image}" alt="${product.name}" class="product-image">
        ${product.badge ? `<div class="product-badge">${product.badge}</div>` : ''}
        ${discount > 0 ? `<div class="product-discount">-${discount}%</div>` : ''}
        <div class="wishlist-icon ${isInWishlist ? 'active' : ''}" onclick="event.stopPropagation(); toggleWishlist('${product.id}')">
          ${isInWishlist ? '❤️' : '🤍'}
        </div>
      </div>
      <div class="product-info">
        <div class="product-name" onclick="viewProductDetail('${product.id}')">${product.name}</div>
        <div class="product-rating">
          <span class="stars">${stars}</span>
          <span class="review-count">(${product.reviews})</span>
        </div>
        <div class="product-price">
          <span class="current-price">NT$ ${product.price}</span>
          ${product.originalPrice ? `<span class="original-price">NT$ ${product.originalPrice}</span>` : ''}
        </div>
        <button class="btn btn-primary" onclick="event.stopPropagation(); addToCart('${product.id}')">
          🛒 加入購物車
        </button>
      </div>
    </div>
  `;
}

// Render products
function renderProducts() {
  const productsGrid = document.getElementById('productsGrid');
  const emptyState = document.getElementById('emptyState');
  const productsCount = document.getElementById('productsCount');
  const pagination = document.getElementById('pagination');
  
  const filtered = getFilteredProducts();
  const paginated = getPaginatedProducts();
  const totalPages = Math.ceil(filtered.length / state.itemsPerPage);
  
  // Update count
  productsCount.textContent = `共 ${filtered.length} 件商品${totalPages > 1 ? ` · 第 ${state.currentPage} / ${totalPages} 頁` : ''}`;
  
  // Render products or empty state
  if (paginated.length === 0) {
    productsGrid.innerHTML = '';
    emptyState.style.display = 'block';
    pagination.style.display = 'none';
  } else {
    productsGrid.innerHTML = paginated.map(p => renderProductCard(p)).join('');
    emptyState.style.display = 'none';
    
    // Render pagination
    if (totalPages > 1) {
      renderPagination(totalPages);
      pagination.style.display = 'flex';
    } else {
      pagination.style.display = 'none';
    }
  }
}

// Render pagination
function renderPagination(totalPages) {
  const paginationNumbers = document.getElementById('paginationNumbers');
  const prevBtn = document.getElementById('prevPageBtn');
  const nextBtn = document.getElementById('nextPageBtn');
  
  prevBtn.disabled = state.currentPage === 1;
  nextBtn.disabled = state.currentPage === totalPages;
  
  let html = '';
  for (let i = 1; i <= totalPages; i++) {
    html += `
      <button class="page-number ${i === state.currentPage ? 'active' : ''}" onclick="changePage(${i})">
        ${i}
      </button>
    `;
  }
  paginationNumbers.innerHTML = html;
}

// Change page
function changePage(page) {
  state.currentPage = page;
  renderProducts();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Category change
function changeCategory(category) {
  state.activeCategory = category;
  state.currentPage = 1;
  
  // Update active category button
  document.querySelectorAll('.category-item').forEach(btn => {
    btn.classList.remove('active');
    if (btn.dataset.category === category) {
      btn.classList.add('active');
    }
  });
  
  renderProducts();
}

// Add to cart
function addToCart(productId, quantity = 1) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  
  const existingItem = state.cartItems.find(item => item.id === productId);
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    state.cartItems.push({ ...product, quantity });
  }
  
  saveUserData(); // 改用 saveUserData (支援 Firebase)
  updateBadges();
  renderCart();
  openDrawer('cart');
}

// Update cart quantity
function updateCartQuantity(productId, delta) {
  const item = state.cartItems.find(item => item.id === productId);
  if (!item) return;
  
  item.quantity = Math.max(1, item.quantity + delta);
  saveUserData(); // 改用 saveUserData
  updateBadges();
  renderCart();
}

// Remove from cart
function removeFromCart(productId) {
  state.cartItems = state.cartItems.filter(item => item.id !== productId);
  saveUserData(); // 改用 saveUserData
  updateBadges();
  renderCart();
}

// Render cart
function renderCart() {
  const cartItems = document.getElementById('cartItems');
  const cartTotal = document.getElementById('cartTotal');
  
  if (state.cartItems.length === 0) {
    cartItems.innerHTML = `
      <div class="empty-cart">
        <div class="empty-cart-icon">🛒</div>
        <p>購物車是空的</p>
      </div>
    `;
    cartTotal.textContent = 'NT$ 0';
    return;
  }
  
  const total = state.cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  cartItems.innerHTML = state.cartItems.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}" class="cart-item-image">
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">NT$ ${item.price}</div>
        <div class="cart-item-controls">
          <button class="quantity-btn" onclick="updateCartQuantity('${item.id}', -1)">−</button>
          <span class="quantity">${item.quantity}</span>
          <button class="quantity-btn" onclick="updateCartQuantity('${item.id}', 1)">+</button>
          <button class="remove-btn" onclick="removeFromCart('${item.id}')">移除</button>
        </div>
      </div>
    </div>
  `).join('');
  
  cartTotal.textContent = `NT$ ${total}`;
}

// Toggle wishlist
function toggleWishlist(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  
  const index = state.wishlistItems.findIndex(item => item.id === productId);
  
  if (index >= 0) {
    state.wishlistItems.splice(index, 1);
  } else {
    state.wishlistItems.push(product);
  }
  
  saveUserData(); // 改用 saveUserData
  updateBadges();
  renderProducts();
  renderWishlist();
}

// Remove from wishlist
function removeFromWishlist(productId) {
  state.wishlistItems = state.wishlistItems.filter(item => item.id !== productId);
  saveUserData(); // 改用 saveUserData
  updateBadges();
  renderProducts();
  renderWishlist();
}

// Render wishlist
function renderWishlist() {
  const wishlistItems = document.getElementById('wishlistItems');
  
  if (state.wishlistItems.length === 0) {
    wishlistItems.innerHTML = `
      <div class="empty-cart">
        <div class="empty-cart-icon">❤️</div>
        <p>收藏清單是空的</p>
      </div>
    `;
    return;
  }
  
  wishlistItems.innerHTML = state.wishlistItems.map(item => `
    <div class="wishlist-item">
      <img src="${item.image}" alt="${item.name}" class="wishlist-item-image">
      <div class="wishlist-item-info">
        <div class="wishlist-item-name">${item.name}</div>
        <div class="wishlist-item-price">NT$ ${item.price}</div>
        <div class="wishlist-actions">
          <button class="btn btn-secondary" onclick="addToCart('${item.id}'); closeDrawer('wishlist');">加入購物車</button>
          <button class="btn btn-secondary" onclick="removeFromWishlist('${item.id}')">移除</button>
        </div>
      </div>
    </div>
  `).join('');
}

// Open drawer
function openDrawer(type) {
  const drawer = document.getElementById(type + 'Drawer');
  drawer.classList.add('active');
  document.body.style.overflow = 'hidden';
}

// Close drawer
function closeDrawer(type) {
  const drawer = document.getElementById(type + 'Drawer');
  drawer.classList.remove('active');
  document.body.style.overflow = '';
}

// View product detail
function viewProductDetail(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;
  
  state.selectedProduct = product;
  state.currentView = 'product-detail';
  
  // Hide home view, show detail view
  document.getElementById('homeView').classList.remove('active');
  document.getElementById('productDetailView').classList.add('active');
  
  // Render product detail
  renderProductDetail(product);
  
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Render product detail
function renderProductDetail(product) {
  const isInWishlist = state.wishlistItems.some(item => item.id === product.id);
  const discount = product.originalPrice 
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : 0;
  
  const stars = Array(5).fill(0).map((_, i) => 
    i < Math.floor(product.rating) ? '★' : '☆'
  ).join('');
  
  const detailView = document.getElementById('productDetailView');
  detailView.innerHTML = `
    <div class="container" style="padding: 2rem 1rem;">
      <button class="btn btn-secondary" onclick="backToHome()" style="margin-bottom: 2rem; width: auto;">
        ← 返回商品列表
      </button>
      
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; margin-bottom: 3rem;">
        <div style="position: relative;">
          <div style="background: white; border: 1px solid #fed7aa; border-radius: 0.75rem; overflow: hidden;">
            <img src="${product.image}" alt="${product.name}" style="width: 100%; aspect-ratio: 1; object-fit: cover;">
          </div>
          ${product.badge ? `<div style="position: absolute; top: 1rem; left: 1rem; background: #f472b6; color: white; padding: 0.25rem 0.75rem; border-radius: 0.375rem; font-size: 0.875rem;">${product.badge}</div>` : ''}
          ${discount > 0 ? `<div style="position: absolute; top: 1rem; right: 1rem; background: #fb923c; color: white; padding: 0.25rem 0.75rem; border-radius: 0.375rem; font-size: 0.875rem;">-${discount}%</div>` : ''}
        </div>
        
        <div>
          <h1 style="font-size: 2rem; margin-bottom: 1rem;">${product.name}</h1>
          
          <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1rem;">
            <span style="color: #fb923c; font-size: 1.25rem;">${stars}</span>
            <span style="color: #6b7280;">${product.rating.toFixed(1)} (${product.reviews} 則評價)</span>
          </div>
          
          <div style="display: flex; align-items: baseline; gap: 1rem; margin-bottom: 2rem;">
            <span style="font-size: 2rem; color: #ea580c; font-weight: 700;">NT$ ${product.price}</span>
            ${product.originalPrice ? `<span style="font-size: 1.25rem; color: #9ca3af; text-decoration: line-through;">NT$ ${product.originalPrice}</span>` : ''}
          </div>
          
          <div style="border-top: 1px solid #fed7aa; padding-top: 1.5rem; margin-bottom: 1.5rem;">
            <h3>商品描述</h3>
            <p style="color: #6b7280; line-height: 1.8;">精選優質材料製作，為您的愛寵提供最好的照顧。適合各種體型的寵物使用，安全無毒，品質保證。</p>
          </div>
          
          <div style="border-top: 1px solid #fed7aa; padding-top: 1.5rem; margin-bottom: 1.5rem;">
            <h3>數量</h3>
            <div style="display: flex; align-items: center; gap: 1rem; margin-top: 0.5rem;">
              <button class="quantity-btn" onclick="updateDetailQuantity(-1)">−</button>
              <span id="detailQuantity" style="font-size: 1.125rem; min-width: 3rem; text-align: center;">1</span>
              <button class="quantity-btn" onclick="updateDetailQuantity(1)">+</button>
            </div>
          </div>
          
          <div style="display: flex; gap: 1rem;">
            <button class="btn btn-primary" onclick="addToCartFromDetail()" style="flex: 1;">
              🛒 加入購物車
            </button>
            <button class="btn ${isInWishlist ? 'btn-primary' : 'btn-secondary'}" onclick="toggleWishlist('${product.id}')" style="width: 3rem;">
              ${isInWishlist ? '❤️' : '🤍'}
            </button>
          </div>
        </div>
      </div>
      
      <div style="background: white; border: 1px solid #fed7aa; border-radius: 0.75rem; padding: 2rem;">
        <h2>顧客評價</h2>
        <div style="text-align: center; padding: 3rem; color: #9ca3af;">
          <div style="font-size: 3rem; margin-bottom: 1rem;">💭</div>
          <p>目前還沒有評價，成為第一個評價的人吧！</p>
        </div>
      </div>
    </div>
  `;
}

// Update detail quantity
let detailQuantity = 1;
function updateDetailQuantity(delta) {
  detailQuantity = Math.max(1, Math.min(99, detailQuantity + delta));
  document.getElementById('detailQuantity').textContent = detailQuantity;
}

// Add to cart from detail
function addToCartFromDetail() {
  if (state.selectedProduct) {
    addToCart(state.selectedProduct.id, detailQuantity);
    detailQuantity = 1;
  }
}

// Back to home
function backToHome() {
  state.currentView = 'home';
  document.getElementById('productDetailView').classList.remove('active');
  document.getElementById('homeView').classList.add('active');
  detailQuantity = 1;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Initialize
async function init() {
  // 等待 Firebase 初始化
  await waitForFirebase();
  
  // 監聽認證狀態變化
  const { onAuthStateChanged } = await import('https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js');
  onAuthStateChanged(auth, async (user) => {
    currentUser = user;
    if (user) {
      // 用戶已登入，從 Firebase 載入資料
      await syncUserData();
    } else {
      // 用戶未登入，從 localStorage 載入資料
      loadState();
    }
    updateUI();
  });
  
  renderProducts();
  renderCart();
  renderWishlist();
  
  // Category buttons
  document.querySelectorAll('.category-item').forEach(btn => {
    btn.addEventListener('click', () => {
      changeCategory(btn.dataset.category);
    });
  });
  
  // Cart button
  document.getElementById('cartBtn').addEventListener('click', () => {
    openDrawer('cart');
  });
  
  document.getElementById('closeCartBtn').addEventListener('click', () => {
    closeDrawer('cart');
  });
  
  document.querySelector('#cartDrawer .drawer-overlay').addEventListener('click', () => {
    closeDrawer('cart');
  });
  
  // Wishlist button
  document.getElementById('wishlistBtn').addEventListener('click', () => {
    openDrawer('wishlist');
  });
  
  document.getElementById('closeWishlistBtn').addEventListener('click', () => {
    closeDrawer('wishlist');
  });
  
  document.querySelector('#wishlistDrawer .drawer-overlay').addEventListener('click', () => {
    closeDrawer('wishlist');
  });
  
  // Pagination buttons
  document.getElementById('prevPageBtn').addEventListener('click', () => {
    if (state.currentPage > 1) {
      changePage(state.currentPage - 1);
    }
  });
  
  document.getElementById('nextPageBtn').addEventListener('click', () => {
    const totalPages = Math.ceil(getFilteredProducts().length / state.itemsPerPage);
    if (state.currentPage < totalPages) {
      changePage(state.currentPage + 1);
    }
  });
  
  // Checkout button
  document.getElementById('checkoutBtn').addEventListener('click', () => {
    if (state.cartItems.length === 0) {
      alert('購物車是空的！');
      return;
    }
    if (!currentUser) {
      alert('請先登入後再結帳');
      openModal('auth');
      return;
    }
    alert('結帳功能開發中...');
  });
  
  // Profile button
  document.getElementById('profileBtn').addEventListener('click', () => {
    if (currentUser) {
      showUserMenu();
    } else {
      openModal('auth');
    }
  });
  
  // Auth modal
  setupAuthModal();
}

// Setup authentication modal
function setupAuthModal() {
  const authModal = document.getElementById('authModal');
  const closeAuthModal = document.getElementById('closeAuthModal');
  const authTabs = document.querySelectorAll('.auth-tab');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  
  // Close modal
  closeAuthModal.addEventListener('click', () => {
    closeModal('auth');
  });
  
  authModal.querySelector('.modal-overlay').addEventListener('click', () => {
    closeModal('auth');
  });
  
  // Tab switching
  authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const tabType = tab.dataset.tab;
      authTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      
      if (tabType === 'login') {
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
        document.getElementById('authModalTitle').textContent = '登入';
      } else {
        registerForm.classList.add('active');
        loginForm.classList.remove('active');
        document.getElementById('authModalTitle').textContent = '註冊';
      }
    });
  });
  
  // Login form submit
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const errorEl = document.getElementById('loginError');
    
    errorEl.textContent = '';
    const result = await loginUser(email, password);
    
    if (result.success) {
      closeModal('auth');
      loginForm.reset();
      alert('登入成功！');
    } else {
      errorEl.textContent = result.error;
    }
  });
  
  // Register form submit
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const passwordConfirm = document.getElementById('registerPasswordConfirm').value;
    const errorEl = document.getElementById('registerError');
    
    errorEl.textContent = '';
    
    if (password !== passwordConfirm) {
      errorEl.textContent = '兩次輸入的密碼不一致';
      return;
    }
    
    if (password.length < 6) {
      errorEl.textContent = '密碼至少需要 6 個字元';
      return;
    }
    
    const result = await registerUser(email, password, name);
    
    if (result.success) {
      closeModal('auth');
      registerForm.reset();
      alert('註冊成功！歡迎加入虛擬寵物商城！');
    } else {
      errorEl.textContent = result.error;
    }
  });
}

// Open modal
function openModal(type) {
  const modal = document.getElementById(type + 'Modal');
  modal.classList.add('active');
  document.body.style.overflow = 'hidden';
}

// Close modal
function closeModal(type) {
  const modal = document.getElementById(type + 'Modal');
  modal.classList.remove('active');
  document.body.style.overflow = '';
}

// Show user menu
function showUserMenu() {
  const userName = currentUser.displayName || currentUser.email;
  const confirmLogout = confirm(`您好，${userName}！\n\n是否要登出？`);
  
  if (confirmLogout) {
    logoutUser().then(result => {
      if (result.success) {
        alert('已登出');
      }
    });
  }
}

// Run on load
document.addEventListener('DOMContentLoaded', init);
