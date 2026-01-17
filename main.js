// Cek integritas data cart saat load
try {
    let cartCheck = JSON.parse(localStorage.getItem('cart'));
    if (cartCheck && cartCheck.length > 0) {
        // Jika item pertama tidak punya 'quantity' atau harganya NaN, reset cart
        if (cartCheck[0].quantity === undefined || isNaN(cartCheck[0].price)) {
            console.warn("Format data keranjang usang. Mereset keranjang...");
            localStorage.removeItem('cart');
        }
    }
} catch (e) {
    localStorage.removeItem('cart');
}

import { 
    auth, 
    db, 
    provider, 
    signInWithPopup, 
    signOut, 
    onAuthStateChanged, 
    collection, 
    getDocs, 
    doc, 
    getDoc,
    setDoc, 
    addDoc,
    query,
    orderBy,
    limit,
    startAfter,
    onSnapshot
} from './firebase-config.js';


// ==========================================
// STATE MANAGEMENT
// ==========================================
let allProducts = [];
let lastVisibleProduct = null;
let isProductsLoading = false;
let allProductsLoaded = false;
let fetchAllPromise = null;
const PRODUCTS_PER_PAGE = 12;

// PERBAIKAN 1: Gunakan key 'cart' agar terbaca di halaman cart.html
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentUser = null;

// ==========================================
// 1. AUTHENTICATION SYSTEM
// ==========================================
const loginBtn = document.getElementById('loginBtn');
const mobileLoginBtn = document.getElementById('mobileLoginBtn');

// Shared Auth Action (Login/Logout)
async function handleAuthAction(btnElement) {
    if (currentUser) {
        // Logout
        if (confirm("Apakah Anda ingin logout?")) {
            await signOut(auth);
            window.location.reload();
        }
    } else {
        // Login
        try {
            const originalContent = btnElement.innerHTML;
            btnElement.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Loading...';

            const result = await signInWithPopup(auth, provider);
            const user = result.user;

            // Simpan data user ke Firestore
            const userRef = doc(db, "users", user.uid);
            const userSnap = await getDoc(userRef);

            if (!userSnap.exists()) {
                await setDoc(userRef, {
                    name: user.displayName,
                    email: user.email,
                    photo: user.photoURL,
                    role: "customer",
                    createdAt: new Date()
                });
            } else {
                const userData = userSnap.data();
                if (userData.role === 'admin') {
                    if(confirm("Anda login sebagai Admin. Ke Dashboard?")) {
                        window.location.href = 'admin/dashboard.html';
                        return;
                    }
                }
            }
            alert(`Berhasil login sebagai ${user.displayName}`);
        } catch (error) {
            console.error("Login Error:", error);
            alert("Gagal login: " + error.message);
            // Revert content handled by onAuthStateChanged or manual revert if needed
            // But usually onAuthStateChanged will fire if login successful, or not if failed.
            // If failed, we should probably revert the button text.
            if(btnElement.id === 'loginBtn') {
                 btnElement.innerHTML = '<i class="fab fa-google mr-2"></i>Login';
            } else {
                 btnElement.innerHTML = '<i class="fab fa-google mr-2"></i>Login';
            }
        }
    }
}

if (loginBtn) {
    loginBtn.addEventListener('click', () => handleAuthAction(loginBtn));
}
if (mobileLoginBtn) {
    mobileLoginBtn.addEventListener('click', (e) => {
        e.preventDefault(); // Prevent hash navigation
        handleAuthAction(mobileLoginBtn);
    });
}

// Monitor Auth State
onAuthStateChanged(auth, async (user) => {
    currentUser = user;
    if (user) {
        // User Login UI Update
        if(loginBtn) {
            loginBtn.innerHTML = `<img src="${user.photoURL}" class="w-6 h-6 rounded-full inline mr-2"> ${user.displayName.split(' ')[0]}`;
            loginBtn.classList.replace('btn-secondary', 'btn-primary');
        }
        if(mobileLoginBtn) {
            mobileLoginBtn.innerHTML = `<img src="${user.photoURL}" class="w-6 h-6 rounded-full inline mr-2"> Logout (${user.displayName.split(' ')[0]})`;
            // Optional: style changes for mobile button if needed
        }

        // PERBAIKAN 4: Simpan sesi user ke LocalStorage agar cart.html bisa membacanya
        const sessionUser = {
            id: user.uid,
            name: user.displayName,
            email: user.email,
            photo: user.photoURL
        };
        localStorage.setItem('user', JSON.stringify(sessionUser));

        // Show history button
        document.getElementById('historyBtn').classList.remove('hidden');

        // Cek Admin Button
        try {
            const userSnap = await getDoc(doc(db, "users", user.uid));
            if (userSnap.exists() && userSnap.data().role === 'admin') {
                // Desktop Menu
                if (!document.getElementById('adminDashBtn')) {
                    const navContainer = document.querySelector('.hidden.md\\:flex');
                    if (navContainer) {
                        const adminBtn = document.createElement('a');
                        adminBtn.id = 'adminDashBtn';
                        adminBtn.href = 'admin/dashboard.html';
                        adminBtn.className = 'text-red-600 font-bold hover:text-red-800 transition-colors ml-4';
                        adminBtn.innerHTML = '<i class="fas fa-user-shield mr-1"></i> Dashboard';
                        navContainer.appendChild(adminBtn);
                    }
                }

                // Mobile Menu
                if (!document.getElementById('mobileAdminDashBtn')) {
                    const mobileMenuContainer = document.querySelector('#mobileMenu > div');
                    if (mobileMenuContainer) {
                        const mobileAdminBtn = document.createElement('a');
                        mobileAdminBtn.id = 'mobileAdminDashBtn';
                        mobileAdminBtn.href = 'admin/dashboard.html';
                        mobileAdminBtn.className = 'text-red-600 font-bold hover:text-red-800 py-2 border-b border-gray-100 mobile-link';
                        mobileAdminBtn.innerHTML = '<i class="fas fa-user-shield mr-2"></i> Dashboard Admin';
                        // Insert at the beginning or specific position?
                        // Appending to end is fine.
                        mobileMenuContainer.appendChild(mobileAdminBtn);
                    }
                }
            }
        } catch (e) {
            console.error("Gagal cek role admin:", e);
        }

    } else {
        // User Logout
        if(loginBtn) {
            loginBtn.innerHTML = '<i class="fab fa-google mr-2"></i>Login';
            loginBtn.classList.replace('btn-primary', 'btn-secondary');
        }
        if(mobileLoginBtn) {
             mobileLoginBtn.innerHTML = '<i class="fab fa-google mr-2"></i>Login';
        }
        
        // Hapus sesi user di storage
        localStorage.removeItem('user');

        // Hide history button
        document.getElementById('historyBtn').classList.add('hidden');

        const adminBtn = document.getElementById('adminDashBtn');
        if (adminBtn) adminBtn.remove();

        const mobileAdminBtn = document.getElementById('mobileAdminDashBtn');
        if (mobileAdminBtn) mobileAdminBtn.remove();
    }
});

// ==========================================
// 2. PRODUCT SYSTEM
// ==========================================
const productCatalogContainer = document.getElementById('productCatalogContainer');

async function loadCategories() {
    const container = document.getElementById('categoryFilterContainer');
    if (!container) return;

    try {
        const q = query(collection(db, "categories"), orderBy("name"));
        const snapshot = await getDocs(q);

        if (snapshot.empty) {
            // Jika kosong, berikan opsi default atau kosong
            container.innerHTML = '<p class="text-xs text-gray-500">Tidak ada kategori.</p>';
            return;
        }

        container.innerHTML = '';
        snapshot.forEach(docSnap => {
            const cat = docSnap.data();
            const id = `cat-${docSnap.id}`;
            const div = document.createElement('div');
            div.className = 'flex items-center';
            div.innerHTML = `
                <input type="checkbox" id="${id}" class="filter-checkbox hidden" value="${cat.slug}">
                <label for="${id}" class="cursor-pointer text-sm hover:text-[#C67A5C] transition-colors">${cat.name}</label>
            `;
            container.appendChild(div);
        });

    } catch (err) {
        console.error("Gagal memuat kategori:", err);
        container.innerHTML = '<p class="text-xs text-red-500">Gagal memuat.</p>';
    }
}

async function loadProductCatalog(reset = true) {
    if (!productCatalogContainer) return;

    if (reset) {
        productCatalogContainer.innerHTML = '<div class="col-span-full text-center py-12"><i class="fas fa-spinner fa-spin text-3xl text-gray-400"></i></div>';
        allProducts = [];
        lastVisibleProduct = null;
        allProductsLoaded = false;

        // Remove existing load more button if any
        removeLoadMoreButton();
    }

    if (isProductsLoading) return;
    isProductsLoading = true;

    try {
        const productsRef = collection(db, "products");
        let q;

        if (reset) {
            q = query(productsRef, orderBy("createdAt", "desc"), limit(PRODUCTS_PER_PAGE));
        } else if (lastVisibleProduct) {
            q = query(productsRef, orderBy("createdAt", "desc"), startAfter(lastVisibleProduct), limit(PRODUCTS_PER_PAGE));
        } else {
            isProductsLoading = false;
            return;
        }

        const snapshot = await getDocs(q);

        // Update last visible
        if (!snapshot.empty) {
            lastVisibleProduct = snapshot.docs[snapshot.docs.length - 1];
        }

        const newProducts = [];
        snapshot.forEach(docSnap => {
            newProducts.push({ id: docSnap.id, ...docSnap.data() });
        });

        if (reset) {
            allProducts = newProducts;
            if (allProducts.length === 0) {
                productCatalogContainer.innerHTML = '<p class="text-gray-500 col-span-full text-center">Belum ada produk yang tersedia.</p>';
            }
        } else {
            allProducts = [...allProducts, ...newProducts];
        }

        // Render
        renderCatalogProducts(allProducts);

        // Check if we need load more button
        if (newProducts.length < PRODUCTS_PER_PAGE) {
            allProductsLoaded = true;
            removeLoadMoreButton();
        } else {
            setupLoadMoreButton();
        }

    } catch (error) {
        console.error("Gagal memuat katalog produk:", error);
        if (reset) {
            productCatalogContainer.innerHTML = '<p class="text-red-500 col-span-full">Gagal memuat produk. Coba lagi nanti.</p>';
        }
    } finally {
        isProductsLoading = false;
    }
}

function setupLoadMoreButton() {
    let container = document.getElementById('loadMoreContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'loadMoreContainer';
        container.className = 'w-full flex justify-center mt-8 mb-8 col-span-full';
        // Insert after productCatalogContainer
        productCatalogContainer.parentNode.insertBefore(container, productCatalogContainer.nextSibling);
    }

    container.innerHTML = `
        <button id="loadMoreBtn" class="bg-white border-2 border-gray-200 text-gray-600 hover:border-[#C67A5C] hover:text-[#C67A5C] font-semibold py-2 px-6 rounded-full transition duration-300 shadow-sm">
            Load More Products
        </button>
    `;

    document.getElementById('loadMoreBtn').addEventListener('click', () => {
        const btn = document.getElementById('loadMoreBtn');
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Loading...';
        btn.disabled = true;
        loadProductCatalog(false);
    });
}

function removeLoadMoreButton() {
    const container = document.getElementById('loadMoreContainer');
    if (container) container.remove();
}

async function fetchAllProductsForSearch() {
    if (allProductsLoaded) return;
    if (fetchAllPromise) return fetchAllPromise;

    const loadingDiv = document.getElementById('loadingSpinner');
    if(loadingDiv) loadingDiv.classList.remove('hidden');

    fetchAllPromise = (async () => {
        try {
            // Fetch ALL remaining products roughly by getting everything
            const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
            const snapshot = await getDocs(q);

            allProducts = [];
            snapshot.forEach(docSnap => {
                allProducts.push({ id: docSnap.id, ...docSnap.data() });
            });

            allProductsLoaded = true;
            removeLoadMoreButton();
        } catch (e) {
            console.error("Failed to fetch all for search:", e);
        } finally {
            if(loadingDiv) loadingDiv.classList.add('hidden');
            fetchAllPromise = null;
        }
    })();

    return fetchAllPromise;
}

// Helper functions for slider
window.nextSlide = (id) => {
    const slider = document.getElementById(`slider-${id}`);
    if (!slider) return;
    const images = slider.querySelectorAll('img');
    const dots = slider.querySelectorAll('.absolute.bottom-2.left-1\\/2 div');

    let currentIndex = -1;
    images.forEach((img, idx) => {
        if (img.classList.contains('opacity-100')) currentIndex = idx;
    });

    if (currentIndex === -1) currentIndex = 0;

    const nextIndex = (currentIndex + 1) % images.length;

    images[currentIndex].classList.replace('opacity-100', 'opacity-0');
    images[currentIndex].classList.replace('z-10', 'z-0');

    images[nextIndex].classList.replace('opacity-0', 'opacity-100');
    images[nextIndex].classList.replace('z-0', 'z-10');

    // Update dots
    if(dots.length > 0) {
        dots[currentIndex].classList.replace('bg-white', 'bg-white/50');
        dots[nextIndex].classList.replace('bg-white/50', 'bg-white');
    }
};

window.prevSlide = (id) => {
    const slider = document.getElementById(`slider-${id}`);
    if (!slider) return;
    const images = slider.querySelectorAll('img');
    const dots = slider.querySelectorAll('.absolute.bottom-2.left-1\\/2 div');

    let currentIndex = -1;
    images.forEach((img, idx) => {
        if (img.classList.contains('opacity-100')) currentIndex = idx;
    });

    if (currentIndex === -1) currentIndex = 0;

    const prevIndex = (currentIndex - 1 + images.length) % images.length;

    images[currentIndex].classList.replace('opacity-100', 'opacity-0');
    images[currentIndex].classList.replace('z-10', 'z-0');

    images[prevIndex].classList.replace('opacity-0', 'opacity-100');
    images[prevIndex].classList.replace('z-0', 'z-10');

    if(dots.length > 0) {
        dots[currentIndex].classList.replace('bg-white', 'bg-white/50');
        dots[prevIndex].classList.replace('bg-white/50', 'bg-white');
    }
};

function renderCatalogProducts(products) {
    if (!productCatalogContainer) return;

    if (products.length === 0) {
        productCatalogContainer.innerHTML = `
            <div class="col-span-full text-center py-12">
                <i class="fas fa-box-open text-6xl text-gray-300 mb-4"></i>
                <h3 class="font-heading text-xl font-bold text-gray-600 mb-2">Tidak ada produk ditemukan</h3>
                <p class="text-gray-500">Coba ubah filter atau kata kunci pencarian.</p>
            </div>
        `;
        return;
    }

    let productsHtml = '';
    products.forEach(product => {
        // Mapping Data agar fleksibel (Support nama field baru & lama)
        const pName = product.name || product.nama_produk || product.title || 'Tanpa Nama';
        const pPrice = Number(product.price || product.harga || 0);
        const pImage = product.image || product.img || product.gambar || 'https://placehold.co/400x600?text=No+Image';
        const pCategory = product.category || product.kategori || 'General';
        const pDesc = product.description || product.deskripsi || '';

        const priceFormatted = `Rp ${pPrice.toLocaleString('id-ID')}`;
        
        let imageHtml = '';
        if (product.images && product.images.length > 1) {
             const slides = product.images.map((img, idx) => `
                <img src="${img}"
                    alt="${pName} - ${idx + 1}"
                    class="w-full h-full object-cover absolute top-0 left-0 transition-opacity duration-300 ${idx === 0 ? 'opacity-100 z-10' : 'opacity-0 z-0'}"
                    data-index="${idx}">
             `).join('');

             imageHtml = `
                <div class="product-slider relative w-full h-full" id="slider-${product.id}">
                    ${slides}
                    <button class="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 text-gray-800 w-8 h-8 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-20 hover:bg-white shadow-md" onclick="event.stopPropagation(); window.prevSlide('${product.id}')">
                        <i class="fas fa-chevron-left"></i>
                    </button>
                    <button class="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 text-gray-800 w-8 h-8 flex items-center justify-center rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-20 hover:bg-white shadow-md" onclick="event.stopPropagation(); window.nextSlide('${product.id}')">
                        <i class="fas fa-chevron-right"></i>
                    </button>
                    <div class="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1 z-20 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-full bg-black/20 backdrop-blur-sm">
                        ${product.images.map((_, idx) => `<div class="w-1.5 h-1.5 rounded-full ${idx === 0 ? 'bg-white' : 'bg-white/50'}"></div>`).join('')}
                    </div>
                </div>
             `;
        } else {
            imageHtml = `
                <img src="${pImage}"
                    alt="${pName}"
                    class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110">
            `;
        }

        // Size buttons logic
        let sizesHtml = '';
        let hasSizes = false;
        if (product.sizes) {
            hasSizes = true;
            sizesHtml = '<div class="flex flex-wrap gap-2 mt-2 size-selector-container">';
            ['S', 'M', 'L', 'XL'].forEach(size => {
                const stock = product.sizes[size] || 0;
                if (stock > 0) {
                    sizesHtml += `<button class="size-btn border border-gray-300 rounded px-2 py-1 text-xs hover:border-[#C67A5C] hover:text-[#C67A5C] transition-colors" data-size="${size}" onclick="window.selectSize(this, '${product.id}')">${size}</button>`;
                } else {
                    sizesHtml += `<button class="border border-gray-200 rounded px-2 py-1 text-xs text-gray-300 cursor-not-allowed" disabled>${size}</button>`;
                }
            });
            sizesHtml += '</div><p class="text-xs text-red-500 mt-1 hidden select-size-msg">Pilih ukuran terlebih dahulu</p>';
        }

        productsHtml += `
            <div class="bg-white rounded-lg shadow-lg overflow-hidden flex flex-col hover:shadow-xl transition-shadow duration-300 product-card-item" id="product-${product.id}">
                <div class="relative h-48 md:h-80 overflow-hidden group">
                    ${imageHtml}
                </div>
                <div class="p-3 md:p-4 flex flex-col flex-grow">
                    <h3 class="text-sm md:text-lg font-bold text-gray-800 line-clamp-1">${pName}</h3>
                    <p class="text-xs md:text-sm text-gray-600 mt-1 mb-2 line-clamp-2 hidden md:block">${pDesc}</p>
                    <div class="mt-auto">
                        <p class="text-base md:text-lg font-bold text-[#C67A5C]">${priceFormatted}</p>
                        <p class="text-[10px] md:text-xs text-gray-400 mt-1 uppercase tracking-wider">${pCategory}</p>
                        ${sizesHtml}
                    </div>
                </div>
                <div class="p-3 md:p-4 bg-gray-50 border-t border-gray-100">
                    <button 
                        class="w-full bg-[#2D2D2D] hover:bg-[#C67A5C] text-white font-semibold py-2 px-3 md:py-3 md:px-4 text-xs md:text-base rounded transition duration-300 ease-in-out add-to-cart-btn flex items-center justify-center gap-2"
                        data-id="${product.id}"
                        data-name="${pName}"
                        data-price="${pPrice}"
                        data-image="${pImage}"
                        data-category="${pCategory}"
                        ${hasSizes ? 'data-has-sizes="true"' : ''}>
                        <i class="fas fa-shopping-bag"></i> Tambah ke Keranjang
                    </button>
                </div>
            </div>
        `;
    });
    productCatalogContainer.innerHTML = productsHtml;
}

window.selectSize = (btn, productId) => {
    // Remove active class from other buttons in the same container
    const container = btn.closest('.size-selector-container');
    container.querySelectorAll('.size-btn').forEach(b => {
        b.classList.remove('bg-[#C67A5C]', 'text-white', 'border-[#C67A5C]');
        b.classList.add('border-gray-300', 'text-gray-700');
    });

    // Add active class to clicked button
    btn.classList.remove('border-gray-300', 'text-gray-700');
    btn.classList.add('bg-[#C67A5C]', 'text-white', 'border-[#C67A5C]');

    // Mark product as having this size selected
    const productCard = document.getElementById(`product-${productId}`);
    productCard.dataset.selectedSize = btn.dataset.size;

    // Hide error message if shown
    const msg = productCard.querySelector('.select-size-msg');
    if(msg) msg.classList.add('hidden');
};

// ==========================================
// 3. CART SYSTEM (PERBAIKAN UTAMA DISINI)
// ==========================================
const cartBtn = document.getElementById('cartBtn');
const cartSidebar = document.getElementById('cartSidebar');
const closeCart = document.getElementById('closeCart');
const cartOverlay = document.getElementById('cartOverlay');
const cartItemsContainer = document.getElementById('cartItems');
const cartCountBadge = document.getElementById('cartCount');
const cartTotalEl = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');

// Event Listener untuk Tombol "Tambah ke Keranjang"
if (productCatalogContainer) {
    productCatalogContainer.addEventListener('click', async (e) => {
        const button = e.target.closest('.add-to-cart-btn'); 
        if (!button) return;

        // Ambil data produk
        const productId = button.dataset.id;
        const productName = button.dataset.name;
        const productPrice = parseFloat(button.dataset.price);
        const productImage = button.dataset.image;
        const productCategory = button.dataset.category;
        const hasSizes = button.dataset.hasSizes === 'true';

        let selectedSize = null;
        if (hasSizes) {
            const productCard = document.getElementById(`product-${productId}`);
            selectedSize = productCard.dataset.selectedSize;

            if (!selectedSize) {
                const msg = productCard.querySelector('.select-size-msg');
                if(msg) msg.classList.remove('hidden');
                return;
            }
        }

        // Create a unique ID for the cart item based on size
        const cartItemId = hasSizes ? `${productId}-${selectedSize}` : productId;

        const productToAdd = {
            id: cartItemId,
            productId: productId, // Keep original ID reference
            name: productName,
            price: productPrice,
            image: productImage,
            category: productCategory,
            size: selectedSize
        };
        
        // Cek item di cart
        const existingItem = cart.find(item => item.id === cartItemId);
        
        if (existingItem) {
            // PERBAIKAN 2: Gunakan 'quantity' bukan 'qty'
            existingItem.quantity += 1;
        } else {
            // PERBAIKAN 2: Gunakan 'quantity' bukan 'qty'
            cart.push({ ...productToAdd, quantity: 1 });
        }

        updateCartUI();

        // Reset selection visual if needed, or keep it.
        // Keeping it is fine.
        openCart(); // Buka sidebar otomatis setelah add
    });
}

function updateCartUI() {
    // 1. Update Badge (Hitung dari quantity)
    const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountBadge.textContent = totalQty;
    
    if (totalQty > 0) {
        cartCountBadge.classList.remove('hidden');
    } else {
        cartCountBadge.classList.add('hidden');
    }

    // 2. Render Cart Items di Sidebar
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="text-center text-gray-500 mt-10">Keranjang kosong.</p>';
    } else {
        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="flex gap-4 mb-4 border-b border-gray-100 pb-4">
                <img src="${item.image}" class="w-20 h-20 object-cover rounded-md bg-gray-100">
                <div class="flex-1">
                    <h4 class="font-bold text-sm text-gray-800 line-clamp-1">${item.name}</h4>
                    ${item.size ? `<p class="text-xs text-gray-500 mt-0.5">Ukuran: ${item.size}</p>` : ''}
                    <p class="text-xs text-[#C67A5C] font-bold mt-1">Rp ${item.price.toLocaleString('id-ID')}</p>
                    
                    <div class="flex items-center justify-between mt-3">
                        <div class="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
                            <button onclick="window.updateQty('${item.id}', -1)" class="w-6 h-6 flex items-center justify-center text-gray-600 hover:bg-white rounded shadow-sm transition-colors text-xs"><i class="fas fa-minus"></i></button>
                            <span class="text-xs font-bold w-6 text-center">${item.quantity}</span>
                            <button onclick="window.updateQty('${item.id}', 1)" class="w-6 h-6 flex items-center justify-center text-gray-600 hover:bg-white rounded shadow-sm transition-colors text-xs"><i class="fas fa-plus"></i></button>
                        </div>
                        <button onclick="window.removeItem('${item.id}')" class="text-red-500 text-xs hover:text-red-700 font-medium">Hapus</button>
                    </div>
                </div>
            </div>
        `).join('');
    }

    // 3. Update Total
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotalEl.textContent = `Rp ${total.toLocaleString('id-ID')}`;

    // 4. Save to LocalStorage dengan key 'cart'
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Helper functions (Exposed to Window)
window.updateQty = (id, change) => {
    const item = cart.find(x => x.id === id);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            cart = cart.filter(x => x.id !== id);
        }
        updateCartUI();
    }
};

window.removeItem = (id) => {
    cart = cart.filter(x => x.id !== id);
    updateCartUI();
};

// Sidebar UI Actions
function openCart() {
    cartSidebar.classList.remove('translate-x-full');
    cartOverlay.classList.remove('hidden');
}

function closeCartSidebar() {
    cartSidebar.classList.add('translate-x-full');
    cartOverlay.classList.add('hidden');
}

if(cartBtn) cartBtn.addEventListener('click', openCart);
if(closeCart) closeCart.addEventListener('click', closeCartSidebar);
if(cartOverlay) cartOverlay.addEventListener('click', closeCartSidebar);

// PERBAIKAN 3: Tombol Checkout redirect ke cart.html
if (checkoutBtn) {
    checkoutBtn.addEventListener('click', () => {
        if (cart.length === 0) {
            alert("Keranjang belanja kosong. Silakan pilih produk terlebih dahulu.");
            return;
        }

        // Pastikan data tersimpan sebelum pindah halaman
        localStorage.setItem('cart', JSON.stringify(cart));

        // Redirect ke halaman detail keranjang
        window.location.href = 'cart.html';
    });
}

// ==========================================
// 4. SEARCH & FILTER
// ==========================================
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const sortSelect = document.getElementById('sortSelect');
const clearFiltersBtn = document.getElementById('clearFilters');

async function filterProducts() {
    // If we have active filters and haven't loaded everything, load everything first
    const queryStr = searchInput.value.toLowerCase();
    const hasCategory = document.querySelectorAll('.filter-checkbox:checked').length > 0;
    const hasSize = document.querySelectorAll('.size-option.selected').length > 0;
    const hasPrice = document.querySelectorAll('input[name="price"]:checked').length > 0;
    const hasSort = sortSelect.value !== 'newest'; // Default sort

    if ((queryStr || hasCategory || hasSize || hasPrice || hasSort) && !allProductsLoaded) {
        await fetchAllProductsForSearch();
    }

    let filtered = [...allProducts];

    // Search
    if (queryStr) {
        filtered = filtered.filter(p => p.name.toLowerCase().includes(queryStr));
    }

    // Category
    const checkedCats = Array.from(document.querySelectorAll('.filter-checkbox:checked')).map(cb => cb.value);
    if (checkedCats.length > 0) {
        filtered = filtered.filter(p => checkedCats.includes(p.category));
    }

    // Size Filter (Based on available stock)
    const selectedSizes = Array.from(document.querySelectorAll('.size-option.selected')).map(el => el.dataset.size);
    if (selectedSizes.length > 0) {
        filtered = filtered.filter(p => {
            if (!p.sizes) return false; // Exclude products without size data
            // Check if product has stock > 0 for ANY of the selected sizes
            return selectedSizes.some(size => (p.sizes[size] || 0) > 0);
        });
    }

    // Price
    const checkedPrices = Array.from(document.querySelectorAll('input[name="price"]:checked')).map(radio => radio.value);
    if (checkedPrices.length > 0) {
        filtered = filtered.filter(p => {
            const price = Number(p.price);
            return checkedPrices.some(range => {
                if (range === '0-100000') return price < 100000;
                if (range === '100000-300000') return price >= 100000 && price < 300000;
                if (range === '300000-500000') return price >= 300000 && price < 500000;
                if (range === '500000+') return price >= 500000;
                return false;
            });
        });
    }

    // Sort
    const sortValue = sortSelect.value;
    if (sortValue === 'price-low') {
        filtered.sort((a, b) => a.price - b.price);
    } else if (sortValue === 'price-high') {
        filtered.sort((a, b) => b.price - a.price);
    } else if (sortValue === 'name') {
        filtered.sort((a, b) => a.name.localeCompare(b.name));
    }

    renderCatalogProducts(filtered);
}

// Helper: Debounce
function debounce(func, wait) {
    let timeout;
    return function(...args) {
        const context = this;
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(context, args), wait);
    };
}

// Event Listeners Filter
if(searchInput) searchInput.addEventListener('input', debounce(filterProducts, 300));
if(sortSelect) sortSelect.addEventListener('change', filterProducts);
if(searchBtn) searchBtn.addEventListener('click', () => searchInput.focus());

// Event Delegation for Category Checkboxes (Dynamic)
const categoryContainer = document.getElementById('categoryFilterContainer');
if (categoryContainer) {
    categoryContainer.addEventListener('change', (e) => {
        if (e.target.classList.contains('filter-checkbox')) {
            filterProducts();
        }
    });
}

document.querySelectorAll('input[name="price"]').forEach(radio => {
    radio.addEventListener('change', filterProducts);
});

// Size Option Click Handler
document.querySelectorAll('.size-option').forEach(option => {
    option.addEventListener('click', () => {
        option.classList.toggle('selected');
        filterProducts();
    });
});

if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener('click', () => {
        searchInput.value = '';
        sortSelect.value = 'newest';
        document.querySelectorAll('.filter-checkbox').forEach(cb => cb.checked = false);
        document.querySelectorAll('input[name="price"]').forEach(radio => radio.checked = false);
        document.querySelectorAll('.size-option').forEach(opt => opt.classList.remove('selected'));
        renderCatalogProducts(allProducts);
    });
}

// ==========================================
// 5. LOAD STORE INFO FOR FOOTER
// ==========================================
async function loadStoreInfo() {
    try {
        const storeDoc = await getDoc(doc(db, "settings", "store"));
        if (storeDoc.exists()) {
            const data = storeDoc.data();
            // Update footer elements
            const footerStoreName = document.getElementById('footerStoreName');
            const footerStoreDesc = document.getElementById('footerStoreDesc');
            const footerEmail = document.getElementById('footerEmail');
            const footerPhone = document.getElementById('footerPhone');
            const footerAddress = document.getElementById('footerAddress');
            const footerCopyrightName = document.getElementById('footerCopyrightName');

            if (footerStoreName) footerStoreName.textContent = data.storeName || 'KRENKASS';
            if (footerStoreDesc) footerStoreDesc.textContent = data.storeDescription || 'Fashion modern untuk gaya hidup kontemporer. Kualitas premium, desain timeless.';
            if (footerEmail) footerEmail.textContent = data.storeEmail || 'info@krenkass.com';
            if (footerPhone) footerPhone.textContent = data.storePhone || '+62 123 456 789';
            if (footerAddress) footerAddress.innerHTML = (data.storeAddress || 'Jl. Fashion No. 123<br>Jakarta, Indonesia').replace(/\n/g, '<br>');
            if (footerCopyrightName) footerCopyrightName.textContent = data.storeName || 'KRENKASS';
        }
    } catch (error) {
        console.error("Gagal memuat informasi toko:", error);
    }
}

// ==========================================
// INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    loadCategories();
    loadProductCatalog();
    updateCartUI();
    loadStoreInfo(); // Load store info for footer

    // History button event
    const historyBtn = document.getElementById('historyBtn');
    if (historyBtn) {
        historyBtn.addEventListener('click', () => {
            window.location.href = 'riwayatbeli.html';
        });
    }
});