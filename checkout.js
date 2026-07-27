const DELIVERY_FEE = 120;
const checkoutCartItems = document.getElementById('checkoutCartItems');
const checkoutSubtotal = document.getElementById('checkoutSubtotal');
const checkoutTotal = document.getElementById('checkoutTotal');
const checkoutPageForm = document.getElementById('checkoutPageForm');
const checkoutMessage = document.getElementById('checkoutMessage');
const cancelOrderButton = document.getElementById('cancelOrderButton');
const ORDERS_STORAGE_KEY = 'crochetOrders';

function formatRupees(amount) {
  return `Rs ${amount.toLocaleString('en-IN')}`;
}

function getSavedCart() {
  try {
    return JSON.parse(localStorage.getItem('crochetCart') || '[]');
  } catch (error) {
    return [];
  }
}

function renderCheckoutCart() {
  const cart = getSavedCart();
  checkoutCartItems.innerHTML = '';
  if (cart.length === 0) {
    checkoutCartItems.innerHTML = '<p class="cart-empty">Your cart is empty. Please add items before checking out.</p>';
    checkoutPageForm.querySelector('button[type="submit"]').disabled = true;
    return;
  }

  let subtotal = 0;
  cart.forEach((item) => {
    subtotal += item.price * item.quantity;
    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <div class="item-details">
        <h4>${item.name}</h4>
        <p>${formatRupees(item.price)} × ${item.quantity}</p>
      </div>
    `;
    checkoutCartItems.appendChild(row);
  });

  checkoutSubtotal.textContent = formatRupees(subtotal);
  checkoutTotal.textContent = formatRupees(subtotal + DELIVERY_FEE);
}

function saveOrder(order) {
  try {
    const existingOrders = JSON.parse(localStorage.getItem(ORDERS_STORAGE_KEY) || '[]');
    const updatedOrders = [order, ...existingOrders];
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updatedOrders));
  } catch (error) {
    console.error('Unable to save order', error);
  }
}

function cancelAndDeleteOrder() {
  try {
    localStorage.removeItem('crochetCart');
    localStorage.removeItem(ORDERS_STORAGE_KEY);
  } catch (error) {
    console.error('Unable to cancel order', error);
  }

  if (checkoutMessage) {
    checkoutMessage.hidden = false;
    if (checkoutPageForm) {
      checkoutPageForm.hidden = true;
    }
    checkoutMessage.innerHTML = `
      <h4>Order canceled</h4>
      <p>Your order and saved order history have been deleted.</p>
      <div class="order-actions">
        <a href="index.html" class="btn btn-secondary">Back to Shop</a>
      </div>
    `;
  }
}

checkoutPageForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = new FormData(checkoutPageForm);
  const customerName = formData.get('customerName')?.toString().trim();
  const customerEmail = formData.get('customerEmail')?.toString().trim();
  const customerAddressNumber = formData.get('customerAddressNumber')?.toString().trim();
  const customerAddress = formData.get('customerAddress')?.toString().trim();

  if (!customerName || !customerAddressNumber || !customerAddress) {
    alert('Please complete all required shipping fields.');
    return;
  }

  const cart = getSavedCart();
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const orderTotal = subtotal + DELIVERY_FEE;
  const order = {
    id: `ORD-${Date.now()}`,
    customerName,
    customerEmail,
    customerAddressNumber,
    customerAddress,
    items: cart,
    total: orderTotal,
    createdAt: new Date().toISOString()
  };

  saveOrder(order);
  checkoutMessage.hidden = false;
  checkoutPageForm.hidden = true;
  localStorage.removeItem('crochetCart');
});

if (cancelOrderButton) {
  cancelOrderButton.addEventListener('click', cancelAndDeleteOrder);
}

renderCheckoutCart();
