const wishlistButtons = document.querySelectorAll('.wishlist-btn');
const addToCartButtons = document.querySelectorAll('.add-to-cart');
const cartToggle = document.getElementById('cartToggle');
const closeCart = document.getElementById('closeCart');
const cartOverlay = document.getElementById('cartOverlay');
const cartTray = document.getElementById('cartTray');
const cartItemsContainer = document.getElementById('cartItems');
const cartSubtotalElement = document.getElementById('cartSubtotal');
const cartTotalElement = document.getElementById('cartTotal');
const cartCountElements = document.querySelectorAll('.cart-count');
const proceedToCheckoutButton = document.getElementById('proceedToCheckout');
const careLink = document.getElementById('care-link');
const careModal = document.getElementById('careModal');
const closeModalButton = document.querySelector('.modal-close');

const DELIVERY_FEE = 120;
let cart = [];

function formatRupees(amount) {
  return `Rs ${amount.toLocaleString('en-IN')}`;
}

function updateCartCount() {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCountElements.forEach((el) => {
    el.textContent = totalItems;
  });
}

function updateCartSummary() {
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = subtotal > 0 ? subtotal + DELIVERY_FEE : 0;
  cartSubtotalElement.textContent = formatRupees(subtotal);
  cartTotalElement.textContent = formatRupees(total);
}

function renderCart() {
  cartItemsContainer.innerHTML = '';
  const cartStatus = document.querySelector('.cart-status');

  if (cart.length === 0) {
    cartStatus.innerHTML = '<p class="cart-empty">Your cart is empty. Add a crochet item to get started.</p>';
    updateCartSummary();
    updateCartCount();
    updateProceedButton();
    return;
  }

  cartStatus.innerHTML = '';

  cart.forEach((item, index) => {
    const itemRow = document.createElement('div');
    itemRow.className = 'cart-item';
    itemRow.innerHTML = `
      <div class="item-details">
        <h4>${item.name}</h4>
        <p>${formatRupees(item.price)} × ${item.quantity}</p>
      </div>
      <div class="item-actions">
        <button class="qty-btn" data-action="decrease" data-index="${index}" type="button">−</button>
        <span>${item.quantity}</span>
        <button class="qty-btn" data-action="increase" data-index="${index}" type="button">+</button>
        <button class="remove-btn" data-index="${index}" type="button" aria-label="Remove item">×</button>
      </div>
    `;
    cartItemsContainer.appendChild(itemRow);
  });

  updateCartSummary();
  updateCartCount();
  updateProceedButton();
}

function openCart() {
  cartTray.classList.add('active');
  cartOverlay.classList.add('active');
}

function closeCartTray() {
  cartTray.classList.remove('active');
  cartOverlay.classList.remove('active');
}

function addItemToCart(name, price) {
  const existingItem = cart.find((item) => item.name === name);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ name, price, quantity: 1 });
  }
  renderCart();
  openCart();
}

function updateProceedButton() {
  if (!proceedToCheckoutButton) return;
  proceedToCheckoutButton.disabled = cart.length === 0;
}

function saveCartAndRedirect() {
  if (cart.length === 0) return;
  localStorage.setItem('crochetCart', JSON.stringify(cart));
  window.location.href = 'checkout.html';
}

function changeCartQuantity(index, amount) {
  if (!cart[index]) return;
  cart[index].quantity += amount;
  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }
  renderCart();
}

function removeCartItem(index) {
  cart.splice(index, 1);
  renderCart();
}

function handleCartActions(event) {
  const button = event.target.closest('button');
  if (!button) return;
  const index = parseInt(button.dataset.index, 10);
  const action = button.dataset.action;
  if (button.classList.contains('remove-btn')) {
    removeCartItem(index);
    return;
  }
  if (action === 'increase') {
    changeCartQuantity(index, 1);
  }
  if (action === 'decrease') {
    changeCartQuantity(index, -1);
  }
}

wishlistButtons.forEach((button) => {
  button.addEventListener('click', () => {
    button.classList.toggle('active');
    button.textContent = button.classList.contains('active') ? '♥' : '♡';
  });
});

addToCartButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const itemName = button.dataset.name;
    const itemPrice = Number(button.dataset.price);
    addItemToCart(itemName, itemPrice);
  });
});

cartToggle?.addEventListener('click', openCart);
closeCart?.addEventListener('click', closeCartTray);
cartOverlay?.addEventListener('click', closeCartTray);
cartTray?.addEventListener('click', handleCartActions);
proceedToCheckoutButton?.addEventListener('click', saveCartAndRedirect);

renderCart();

function openModal() {
  careModal?.classList.add('open');
  careModal?.setAttribute('aria-hidden', 'false');
}

function closeModal() {
  careModal?.classList.remove('open');
  careModal?.setAttribute('aria-hidden', 'true');
}

if (careLink) {
  careLink.addEventListener('click', (event) => {
    event.preventDefault();
    openModal();
  });
}

if (closeModalButton) {
  closeModalButton.addEventListener('click', closeModal);
}

if (careModal) {
  careModal.addEventListener('click', (event) => {
    if (event.target === careModal) {
      closeModal();
    }
  });
}

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeModal();
    closeCartTray();
  }
});

const yearElements = document.querySelectorAll('.year');
yearElements.forEach((element) => {
  element.textContent = new Date().getFullYear();
});
