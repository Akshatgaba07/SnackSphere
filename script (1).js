// ===============================
// SnackSphere - Food Delivery App
// ===============================

// ===============================
// CART SYSTEM
// ===============================

let cart = [];

const savedCart = localStorage.getItem('snackSphereCart');
if (savedCart) {
    cart = JSON.parse(savedCart);
}

function addToCart(button) {
    const menuCard = button.closest('.menu-card');
    if (!menuCard) return;

    const nameElement = menuCard.querySelector('h4');
    let priceElement = menuCard.querySelector('p.price');
    if (!priceElement) priceElement = menuCard.querySelector('p');
    if (!nameElement || !priceElement) return;

    const name = nameElement.textContent.trim();
    const price = parseInt(priceElement.textContent.replace('₹', '').trim());

    const existingItem = cart.find(item => item.name === name);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ name, price, quantity: 1 });
    }

    updateCart();
    showAddedNotification(name, price);
    localStorage.setItem('snackSphereCart', JSON.stringify(cart));
}

function removeFromCart(name) {
    cart = cart.filter(item => item.name !== name);
    updateCart();
}

function updateQuantity(name, action) {
    const item = cart.find(item => item.name === name);
    if (item) {
        if (action === 'increase') {
            item.quantity++;
        } else if (action === 'decrease' && item.quantity > 1) {
            item.quantity--;
        } else if (action === 'decrease' && item.quantity === 1) {
            removeFromCart(name);
            return;
        }
    }
    updateCart();
}

function updateCart() {
    const cartItemsContainer = document.getElementById('cartItems');
    const cartCount = document.getElementById('cartCount');
    const totalAmount = document.getElementById('totalAmount');
    const checkoutBtn = document.getElementById('checkoutBtn');

    if (!cartItemsContainer || !cartCount || !totalAmount || !checkoutBtn) return;

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        checkoutBtn.disabled = true;
    } else {
        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">₹${item.price}</div>
                </div>
                <div class="cart-item-quantity">
                    <button class="qty-btn" data-action="decrease" data-name="${item.name.replace(/"/g, '&quot;')}">−</button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn" data-action="increase" data-name="${item.name.replace(/"/g, '&quot;')}">+</button>
                </div>
                <div class="cart-item-total">₹${item.price * item.quantity}</div>
                <button class="remove-item-btn" data-action="remove" data-name="${item.name.replace(/"/g, '&quot;')}">Remove</button>
            </div>
        `).join('');
        checkoutBtn.disabled = false;

        cartItemsContainer.querySelectorAll('.qty-btn, .remove-item-btn').forEach(btn => {
            btn.addEventListener('click', function () {
                const name = this.getAttribute('data-name');
                const action = this.getAttribute('data-action');
                if (action === 'remove') {
                    removeFromCart(name);
                } else {
                    updateQuantity(name, action);
                }
            });
        });
    }

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalAmount.textContent = '₹' + total;
    localStorage.setItem('snackSphereCart', JSON.stringify(cart));
}

// ===============================
// TOGGLE CART  ← clean, standalone function
// ===============================

function toggleCart() {
    const cartModal = document.getElementById('cartModal');
    const cartOverlay = document.getElementById('cartOverlay');
    const body = document.body;

    if (!cartModal || !cartOverlay) return;

    const isOpen = cartModal.style.display === 'flex';

    if (isOpen) {
        cartModal.classList.remove('show');
        cartOverlay.classList.remove('show');
        cartModal.style.display = 'none';
        cartOverlay.style.display = 'none';
        body.style.overflow = 'auto';
    } else {
        cartModal.style.display = 'flex';
        cartOverlay.style.display = 'block';
        cartModal.classList.add('show');
        cartOverlay.classList.add('show');
        body.style.overflow = 'hidden';
    }
}

// ===============================
// NOTIFICATIONS
// ===============================

function showAddedNotification(name, price) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        bottom: 120px;
        left: 50%;
        transform: translateX(-50%);
        background: linear-gradient(135deg, #FF6B35 0%, #F7931E 100%);
        color: white;
        padding: 0;
        border-radius: 16px;
        box-shadow: 0 12px 30px rgba(0,0,0,0.4);
        z-index: 2000;
        font-weight: 600;
        overflow: hidden;
        width: 90%;
        max-width: 350px;
    `;

    notification.innerHTML = `
        <div style="padding: 16px 20px; display: flex; justify-content: space-between; align-items: center;">
            <div>
                <div style="font-size: 15px; margin-bottom: 4px; font-weight: 700;">✅ Added to Cart</div>
                <div style="font-size: 13px; opacity: 0.95;">${name} • ₹${price}</div>
            </div>
            <button onclick="this.closest('div').parentElement.remove();" style="
                background: rgba(255,255,255,0.25); border: none; color: white;
                width: 28px; height: 28px; border-radius: 50%; cursor: pointer;
                font-size: 16px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
            ">×</button>
        </div>
        <button onclick="this.closest('div').parentElement.remove(); toggleCart();" style="
            background: rgba(255,255,255,0.15); border: none; color: white;
            width: 100%; padding: 12px 20px; cursor: pointer; text-align: center;
            font-weight: 700; font-size: 14px; border-top: 1px solid rgba(255,255,255,0.2);
        ">👉 GO TO CART</button>
    `;

    document.body.appendChild(notification);
    setTimeout(() => {
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed; top: 100px; right: 20px;
        background: linear-gradient(135deg, #FF6B35 0%, #F7931E 100%);
        color: white; padding: 15px 25px; border-radius: 10px;
        box-shadow: 0 8px 20px rgba(0,0,0,0.2); z-index: 2000; font-weight: 600;
    `;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 2000);
}

// ===============================
// PAYMENT SYSTEM
// ===============================

let selectedPaymentMethod = null;

function proceedToPayment() {
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const grandTotal = total + 50;

    document.getElementById('paymentTotal').textContent = '₹' + total;
    document.getElementById('grandTotal').textContent = '₹' + grandTotal;

    document.getElementById('paymentModal').classList.add('show');
    document.getElementById('paymentModal').style.display = 'flex';
    document.getElementById('cartModal').style.display = 'none';
}

function closePayment() {
    document.getElementById('paymentModal').classList.remove('show');
    document.getElementById('paymentModal').style.display = 'none';
    selectedPaymentMethod = null;
}

function selectPaymentMethod(method, btn) {
    selectedPaymentMethod = method;

    document.getElementById('upiSection').style.display = 'none';
    document.getElementById('cardSection').style.display = 'none';
    document.getElementById('walletSection').style.display = 'none';

    document.querySelectorAll('.payment-method-btn').forEach(b => b.classList.remove('active'));

    let targetBtn = null;
    if (btn && btn.classList && btn.classList.contains('payment-method-btn')) {
        targetBtn = btn;
    } else if (btn && btn.closest) {
        targetBtn = btn.closest('.payment-method-btn');
    } else {
        targetBtn = document.querySelector('.payment-method-btn.' + method + '-btn');
    }
    if (targetBtn) targetBtn.classList.add('active');

    if (method === 'upi') document.getElementById('upiSection').style.display = 'block';
    else if (method === 'card') document.getElementById('cardSection').style.display = 'block';
    else if (method === 'wallet') document.getElementById('walletSection').style.display = 'block';
}

function processUPIPayment() {
    const upiId = document.getElementById('upiId').value;
    if (!upiId) { alert('Please enter your UPI ID'); return; }
    completePayment('UPI');
}

function processCardPayment() {
    alert('💳 Card payment redirecting to secure gateway...\n\nPayment successful! ✅');
    completePayment('Card');
}

function processWalletPayment() {
    alert('👛 Wallet payment processed!\n\nPayment successful! ✅');
    completePayment('Wallet');
}

function completePayment(method) {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const taxes = Math.round(total * 0.05);
    const grandTotal = total + 50 + taxes;

    const orderId = 'SS' + Math.random().toString(36).substr(2, 9).toUpperCase();
    const order = {
        orderId, items: cart, subtotal: total,
        delivery: 50, taxes, total: grandTotal,
        paymentMethod: method, timestamp: new Date().toLocaleString(), status: 'Confirmed'
    };

    let orders = JSON.parse(localStorage.getItem('snackSphereOrders') || '[]');
    orders.push(order);
    localStorage.setItem('snackSphereOrders', JSON.stringify(orders));

    cart = [];
    updateCart();
    localStorage.removeItem('snackSphereCart');
    showOrderConfirmation(order);
    closePayment();
}

function showOrderConfirmation(order) {
    const modal = document.getElementById('orderConfirmationModal');
    document.getElementById('confirmOrderId').textContent = order.orderId;
    document.getElementById('confirmSubtotal').textContent = '₹' + order.subtotal;
    document.getElementById('confirmTaxes').textContent = '₹' + order.taxes;
    document.getElementById('confirmTotal').textContent = '₹' + order.total;
    document.getElementById('confirmPaymentMethod').textContent = order.paymentMethod;

    const itemsContainer = document.getElementById('confirmationItems');
    itemsContainer.innerHTML = order.items.map(item => `
        <div class="confirmation-item">
            <span class="confirmation-item-name">${item.name}</span>
            <span class="confirmation-item-qty">x${item.quantity}</span>
            <span class="confirmation-item-price">₹${item.price * item.quantity}</span>
        </div>
    `).join('');

    modal.style.display = 'flex';
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
}

function closeOrderConfirmation() {
    const modal = document.getElementById('orderConfirmationModal');
    modal.classList.remove('show');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
    closeHouseOfChow();
    closeSouthernStories();
    closeSnapEats();
}

function trackOrder() {
    alert('📍 Order is being prepared!\n\n🚚 Your order will arrive in 30-45 minutes\n\nYou will receive updates via SMS');
}

// ===============================
// AUTH
// ===============================

const validCredentials = [
    { email: "user@bennett.edu", password: "password123" },
    { email: "student1@bennett.edu", password: "student123" },
    { email: "test", password: "test" },
    { email: "admin", password: "admin" }  // 👈 easy one to remember
];
function handleLogin(event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    const isValid = validCredentials.some(cred =>
        cred.email === email && cred.password === password
    );

    if (isValid) {
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("userEmail", email);
        showMainContent();
    } else {
        alert("❌ Invalid email or password!\n\nDemo Credentials:\nEmail: user@bennett.edu\nPassword: password123");
        document.getElementById("loginForm").reset();
    }
}

function showMainContent() {
    const loginContainer = document.getElementById("loginContainer");
    const mainContent = document.getElementById("mainContent");
    if (loginContainer) loginContainer.style.display = "none";
    if (mainContent) {
        mainContent.classList.remove("show");
        void mainContent.offsetWidth;
        mainContent.classList.add("show");
        mainContent.style.display = "block";
    }
}

function logout() {
    localStorage.setItem("isLoggedIn", "false");
    localStorage.removeItem("userEmail");
    location.reload();
}

// ===============================
// FOOD CATEGORY MAP
// ===============================

const foodCategoryMap = {
    burger: ["Infinity Kitchen", "House of Chow", "Snap Eats"],
    pizza: ["Infinity Kitchen"],
    chinese: ["Infinity Kitchen", "House of Chow", "Calcutta Chef", "Snap Eats"],
    sandwich: ["Infinity Kitchen", "House of Chow", "Snap Eats"],
    tandoori: ["Snap Eats", "Calcutta Chef"],
    momos: ["Infinity Kitchen", "House of Chow", "Calcutta Chef", "Snap Eats"],
    maggi: ["Maggi Hotspot (Nescafe)"],
    paranthas: ["Snap Eats", "Southern Stories", "Infinity Kitchen"],
    "south-indian": ["Southern Stories"],
    beverages: ["Maggi Hotspot (Nescafe)", "Infinity Kitchen", "Southern Stories",
        "House of Chow", "Calcutta Chef", "Snap Eats", "Quench", "Subway"],
    fries: ["Snap Eats", "Infinity Kitchen", "House of Chow"],
    rolls: ["Infinity Kitchen", "Snap Eats"],
    desserts: ["House of Chow"],
    all: ["Maggi Hotspot (Nescafe)", "Infinity Kitchen", "Southern Stories",
        "House of Chow", "Calcutta Chef", "Snap Eats", "Quench", "Subway"]
};

// ===============================
// FILTER FUNCTION
// ===============================

function filterOutlets(category) {
    document.querySelectorAll('.food-item').forEach(item => item.classList.remove('active'));

    const activeItem = document.querySelector(`[data-category="${category}"]`);
    if (activeItem) activeItem.classList.add('active');

    const key = category.toLowerCase();
    const allowedOutlets = foodCategoryMap[key] || [];

    document.querySelectorAll('.outlet-box').forEach(box => {
        const h4 = box.querySelector('h4');
        if (!h4) return;
        const outletName = h4.innerText.trim();
        if (key === 'all' || allowedOutlets.some(name =>
            name.toLowerCase() === outletName.toLowerCase())) {
            box.style.display = 'block';
        } else {
            box.style.display = 'none';
        }
    });

    const trending = document.querySelector('.trending');
    let noResultMsg = document.getElementById('noOutletMsg');
    const visibleBoxes = document.querySelectorAll('.outlet-box[style*="display: block"]');

    if (visibleBoxes.length === 0) {
        if (!noResultMsg) {
            noResultMsg = document.createElement('p');
            noResultMsg.id = 'noOutletMsg';
            noResultMsg.style.cssText = 'text-align:center;color:#999;font-size:14px;padding:20px;';
            noResultMsg.textContent = 'No outlets available for this category';
            trending.appendChild(noResultMsg);
        }
        noResultMsg.style.display = 'block';
    } else {
        if (noResultMsg) noResultMsg.style.display = 'none';
    }
}

// ===============================
// OUTLETS DATA
// ===============================

const outlets = [
    {
        name: "Maggi Hotspot (Nescafe)",
        rating: 4.4,
        category: "Maggi • Coffee",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQFlEmKueYjDe3Sqy1znV7n6HqOncZIV-xBfw&s"
    },
    {
        name: "Infinity Kitchen",
        rating: 4.2,
        category: "Rolls • North Indian",
        image: "https://static1.squarespace.com/static/51705dafe4b09442896bb75d/t/51935e15e4b0ff34061189e6/1758594573677/-infinity kitchens"
    },
    {
        name: "Southern Stories",
        rating: 4.5,
        category: "South Indian",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSd62au3cuPlWoUrbuuEE8aGW_57BFUDyrK7Q&s"
    },
    {
        name: "House of Chow",
        rating: 4.1,
        category: "Chinese • Asian",
        image: "https://lh3.googleusercontent.com/yv-RzFnYFdGrCew-LR-_7nLIyxU1XTmvhd5mrf2lVbZcsipN0U3Y2HvYZYtv9C_VP09BEbPPC4GBfBAEyn1B9fT3boK1-rIzUKZvCmg"
    },
    {
        name: "Calcutta Chef",
        rating: 4.0,
        category: "Indian Meals",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRkJ_36HdgWuZLzSAKD8szRe4eNgX13D3_DpQ&s"
    },
    {
        name: "Snap Eats",
        rating: 3.9,
        category: "Burgers • Snacks",
        image: "https://dcassetcdn.com/design_img/188319/109880/109880_2174093_188319_thumbnail.jpg"
    },
    {
        name: "Quench",
        rating: 4.3,
        category: "Juices • Beverages",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR6hcNZ0m-70XgbMeKc6HvAAEjE9YBLOA7c9Q&s"
    },
    {
        name: "Subway",
        rating: 4.6,
        category: "Subs • Healthy",
        image: "https://thumbs.dreamstime.com/z/subway-logo-subway-logo-white-background-vector-format-avaliable-129290681.jpg"
    }
];

// ===============================
// CREATE OUTLETS GRID
// ===============================

const trendingSection = document.querySelector(".trending");
trendingSection.innerHTML = "<h3>Campus Outlets</h3>";

const grid = document.createElement("div");
grid.classList.add("outlet-grid");

outlets.forEach(outlet => {
    const box = document.createElement("div");
    box.classList.add("outlet-box");
    box.innerHTML = `
        <img src="${outlet.image}" alt="${outlet.name}">
        <h4>${outlet.name}</h4>
        <p>⭐ ${outlet.rating}</p>
        <span>${outlet.category}</span>
    `;

    if (outlet.name === "House of Chow") {
        box.addEventListener("click", () => {
            document.querySelector(".trending").style.display = "none";
            document.getElementById("southernStoriesMenu").style.display = "none";
            const menu = document.getElementById("houseOfChowMenu");
            menu.style.display = "block";
            const veg = menu.querySelector('.veg-toggle');
            const nonveg = menu.querySelector('.nonveg-toggle');
            if (veg) veg.checked = false;
            if (nonveg) nonveg.checked = false;
            updateFilter();
            window.scrollTo(0, 0);
        });
    }

    if (outlet.name === "Southern Stories") {
        box.addEventListener("click", () => {
            document.querySelector(".trending").style.display = "none";
            document.getElementById("houseOfChowMenu").style.display = "none";
            const menu = document.getElementById("southernStoriesMenu");
            menu.style.display = "block";
            const veg = menu.querySelector('.veg-toggle');
            const nonveg = menu.querySelector('.nonveg-toggle');
            if (veg) veg.checked = false;
            if (nonveg) nonveg.checked = false;
            updateFilter();
            window.scrollTo(0, 0);
        });
    }

    if (outlet.name === "Maggi Hotspot (Nescafe)") {
        box.addEventListener("click", () => {
            document.querySelector(".trending").style.display = "none";
            const menu = document.getElementById("maggiHotspotMenu");
            menu.style.display = "block";
            const veg = menu.querySelector('.veg-toggle');
            const nonveg = menu.querySelector('.nonveg-toggle');
            if (veg) veg.checked = false;
            if (nonveg) nonveg.checked = false;
            updateFilter();
            window.scrollTo(0, 0);
        });
    }

    if (outlet.name === "Snap Eats") {
        box.addEventListener("click", () => {
            document.querySelector(".trending").style.display = "none";
            const menu = document.getElementById("snapEatsMenu");
            menu.style.display = "block";
            const veg = menu.querySelector('.veg-toggle');
            const nonveg = menu.querySelector('.nonveg-toggle');
            if (veg) veg.checked = false;
            if (nonveg) nonveg.checked = false;
            updateFilter();
            window.scrollTo(0, 0);
        });
    }

    grid.appendChild(box);
});

trendingSection.appendChild(grid);
filterOutlets('all');

// ===============================
// CLOSE MENU FUNCTIONS
// ===============================

function closeHouseOfChow() {
    document.getElementById("houseOfChowMenu").style.display = "none";
    document.querySelector(".trending").style.display = "block";
    window.scrollTo(0, 0);
}

function closeSouthernStories() {
    document.getElementById("southernStoriesMenu").style.display = "none";
    document.querySelector(".trending").style.display = "block";
    window.scrollTo(0, 0);
}

function closeMaggiHotspot() {
    document.getElementById("maggiHotspotMenu").style.display = "none";
    document.querySelector(".trending").style.display = "block";
    window.scrollTo(0, 0);
}

function closeSnapEats() {
    document.getElementById("snapEatsMenu").style.display = "none";
    document.querySelector(".trending").style.display = "block";
    window.scrollTo(0, 0);
}

// ===============================
// VEG / NON-VEG FILTER
// ===============================

function updateFilter() {
    const menu = document.querySelector('.outlet-menu:not([style*="display:none"])');
    if (!menu) return;

    const vegToggle = menu.querySelector('.veg-toggle');
    const nonvegToggle = menu.querySelector('.nonveg-toggle');
    const veg = vegToggle ? vegToggle.checked : false;
    const nonveg = nonvegToggle ? nonvegToggle.checked : false;

    menu.querySelectorAll('.menu-card').forEach(item => {
        if (veg && !nonveg) {
            item.style.display = item.classList.contains('veg') ? 'block' : 'none';
        } else if (nonveg && !veg) {
            item.style.display = item.classList.contains('nonveg') ? 'block' : 'none';
        } else {
            item.style.display = 'block';
        }
    });
}

// ===============================
// DARK MODE
// ===============================

function toggleDarkMode() {
    const body = document.body;
    const toggle = document.getElementById("darkModeToggle");
    if (toggle.checked) {
        body.classList.add("dark-mode");
        localStorage.setItem("darkMode", "enabled");
    } else {
        body.classList.remove("dark-mode");
        localStorage.setItem("darkMode", "disabled");
    }
}

// ===============================
// DOM CONTENT LOADED
// ===============================

window.addEventListener("DOMContentLoaded", () => {

    // Auth check
    const loginContainer = document.getElementById("loginContainer");
    const mainContent = document.getElementById("mainContent");
    if (loginContainer) loginContainer.style.display = "flex";
    if (mainContent) mainContent.style.display = "none";

    const isLoggedIn = localStorage.getItem("isLoggedIn");
    if (isLoggedIn === "true") showMainContent();

    // Cart init
    const savedCart = localStorage.getItem('snackSphereCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
        updateCart();
    }

    // Hide cart modal on load
    const cartModal = document.getElementById('cartModal');
    const cartOverlay = document.getElementById('cartOverlay');
    if (cartModal) { cartModal.classList.remove('show'); cartModal.style.display = 'none'; }
    if (cartOverlay) { cartOverlay.classList.remove('show'); cartOverlay.style.display = 'none'; }

    // Cart button  ← clean single listener
    const cartBtn = document.querySelector('.cart-icon-btn');
    if (cartBtn) {
        cartBtn.replaceWith(cartBtn.cloneNode(true)); // remove old listeners
        document.querySelector('.cart-icon-btn').addEventListener('click', function (e) {
            e.preventDefault();
            e.stopPropagation();
            toggleCart();
        });
    }

    // Dark mode
    const savedMode = localStorage.getItem("darkMode");
    const toggle = document.getElementById("darkModeToggle");
    if (savedMode === "enabled" && toggle) {
        document.body.classList.add("dark-mode");
        toggle.checked = true;
    }

    // Bottom nav

    // Rotating search placeholder
    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
        const suggestions = ["Pasta", "Momos", "Soup", "Burger", "Pizza", "Noodles"];
        let index = 0;
        setInterval(() => {
            searchInput.placeholder = "Search for " + suggestions[index];
            index = (index + 1) % suggestions.length;
        }, 3000);
    }
});

// ===============================
// SEARCH
// ===============================

function searchOutlet() {
    const input = document.getElementById("searchInput").value.toLowerCase();
    document.querySelectorAll(".outlet-box").forEach(card => {
        const name = card.querySelector('h4').innerText.toLowerCase();
        card.style.display = name.includes(input) ? "block" : "none";
    });
}
// ===================== NAV SECTION HELPERS =====================

function hideAllSections() {
    // Hide all outlet menus
    const menus = ['houseOfChowMenu', 'southernStoriesMenu', 'maggiHotspotMenu', 'snapEatsMenu'];
    menus.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
    });

    // Hide nav sections
    const navSections = ['ordersSection', 'umoneySection', 'profileSection'];
    navSections.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
    });

    // Hide trending/explore
    const trending = document.querySelector('.trending');
    const foodCats = document.querySelector('.food-categories');
    const header = document.querySelector('.app-header');
    const darkToggle = document.querySelector('.dark-toggle-container');
    const categories = document.querySelector('.categories');

    if (trending) trending.style.display = 'none';
    if (foodCats) foodCats.style.display = 'none';
    if (header) header.style.display = 'none';
    if (darkToggle) darkToggle.style.display = 'none';
    if (categories) categories.style.display = 'none';
}

function showExplore() {
    hideAllSections();

    // Show explore content
    const trending = document.querySelector('.trending');
    const foodCats = document.querySelector('.food-categories');
    const header = document.querySelector('.app-header');
    const darkToggle = document.querySelector('.dark-toggle-container');
    const categories = document.querySelector('.categories');

    if (trending) trending.style.display = 'block';
    if (foodCats) foodCats.style.display = 'block';
    if (header) header.style.display = 'block';
    if (darkToggle) darkToggle.style.display = 'flex';
    if (categories) categories.style.display = 'flex';

    window.scrollTo(0, 0);
}

function showOrdersSection() {
    hideAllSections();

    const section = document.getElementById('ordersSection');
    if (section) section.style.display = 'block';

    // Populate orders
    const orders = JSON.parse(localStorage.getItem('snackSphereOrders') || '[]');
    const container = document.getElementById('ordersContent');
    if (!container) return;

    if (orders.length === 0) {
        container.innerHTML = `
            <div class="orders-empty">
                <div class="orders-empty-icon">🛍️</div>
                <h3>No Orders Yet</h3>
                <p>Your past orders will appear here</p>
            </div>
        `;
        return;
    }

    // Show most recent first
    container.innerHTML = orders.slice().reverse().map(order => `
        <div class="order-card">
            <div class="order-card-header">
                <span class="order-card-id">#${order.orderId}</span>
                <span class="order-card-status">✅ ${order.status}</span>
            </div>
            <div class="order-card-date">🕐 ${order.timestamp}</div>
            <div class="order-card-items">
                ${order.items.map(item => `
                    <div>• ${item.name} × ${item.quantity} — ₹${item.price * item.quantity}</div>
                `).join('')}
            </div>
            <div class="order-card-footer">
                <span class="order-card-total">Total: ₹${order.total}</span>
                <span class="order-card-payment">${order.paymentMethod}</span>
            </div>
        </div>
    `).join('');

    window.scrollTo(0, 0);
}

function showUmoneySection() {
    hideAllSections();

    const section = document.getElementById('umoneySection');
    if (section) section.style.display = 'block';

    // Calculate stats
    const orders = JSON.parse(localStorage.getItem('snackSphereOrders') || '[]');
    const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);
    const balance = 5000 - totalSpent;

    const balanceEl = document.getElementById('walletBalance');
    const spentEl = document.getElementById('totalSpent');
    const ordersEl = document.getElementById('totalOrders');

    if (balanceEl) balanceEl.textContent = '₹' + balance;
    if (spentEl) spentEl.textContent = '₹' + totalSpent;
    if (ordersEl) ordersEl.textContent = orders.length;

    window.scrollTo(0, 0);
}

function showProfileSection() {
    hideAllSections();

    const section = document.getElementById('profileSection');
    if (section) section.style.display = 'block';

    // Populate profile data
    const email = localStorage.getItem('userEmail') || 'user@bennett.edu';
    const name = email.split('@')[0];
    const initial = name.charAt(0).toUpperCase();

    const orders = JSON.parse(localStorage.getItem('snackSphereOrders') || '[]');
    const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);

    const initialEl = document.getElementById('profileInitial');
    const nameEl = document.getElementById('profileName');
    const emailEl = document.getElementById('profileEmail');
    const ordersEl = document.getElementById('profileOrders');
    const spentEl = document.getElementById('profileSpent');

    if (initialEl) initialEl.textContent = initial;
    if (nameEl) nameEl.textContent = name.charAt(0).toUpperCase() + name.slice(1);
    if (emailEl) emailEl.textContent = email;
    if (ordersEl) ordersEl.textContent = orders.length;
    if (spentEl) spentEl.textContent = '₹' + totalSpent;

    window.scrollTo(0, 0);
}

// ===================== BOTTOM NAV HANDLER =====================
// Find existing nav items listener in DOMContentLoaded and REPLACE with this:

document.addEventListener('DOMContentLoaded', function () {
    const navItems = document.querySelectorAll('.nav-item');

    navItems.forEach((item) => {
        item.addEventListener('click', function () {
            // Update active state
            navItems.forEach(i => i.classList.remove('active'));
            this.classList.add('active');

            const itemText = this.getAttribute('data-item');

            if (itemText === 'Explore') {
                showExplore();
            } else if (itemText === 'Orders') {
                showOrdersSection();
            } else if (itemText === 'uMoney') {
                showUmoneySection();
            } else if (itemText === 'Profile') {
                showProfileSection();
            }
        });
    });
});