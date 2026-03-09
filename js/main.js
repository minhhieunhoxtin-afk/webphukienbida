let cart = [];
let currentFilter = 'all';
let currentProduct = null;
let selectedPayment = 'cod';
let detailQty = 1;

function renderProducts(list) {
  const grid = document.getElementById('productsGrid');
  if (!list.length) { 
    grid.innerHTML = '<p style="color:#888;grid-column:1/-1;text-align:center;padding:40px;">Không tìm thấy sản phẩm phù hợp 😔</p>'; 
    return; 
  }
  
  grid.innerHTML = list.map(p => `
    <div class="product-card">
      <div class="product-img" onclick="openDetail(${p.id})">
        ${p.badge ? `<div class="product-badge ${p.badge}">${p.badgeText}</div>` : ''}
        <img src="${p.image}" alt="${p.name}" style="width:100%; height:100%; object-fit:cover;">
      </div>
      <div class="product-info">
        <div class="product-category">${catLabel(p.category)}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-stars">${'★'.repeat(p.stars)}${'☆'.repeat(5-p.stars)} <span style="color:#888;font-size:0.78rem">${p.rating}</span></div>
        <div class="product-price">${p.price.toLocaleString()}đ ${p.oldPrice ? `<span class="product-price-old">${p.oldPrice.toLocaleString()}đ</span>` : ''}</div>
        <div class="product-actions">
          <button class="btn-add-cart" onclick="addToCart(${p.id})">Thêm vào giỏ</button>
          <button class="btn-detail" onclick="openDetail(${p.id})">Chi tiết</button>
        </div>
      </div>
    </div>
  `).join('');
}

function catLabel(cat) {
  const labels = { co: "🎯 Cây Cơ", ban: "🟩 Bàn Bida", bi: "⚪ Bộ Bi", phuKien: "🧰 Phụ Kiện" };
  return labels[cat] || "";
}

function setFilter(cat, btn) {
  currentFilter = cat;
  document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
  btn.classList.add('active');
  filterProducts();
}

function filterProducts() {
  const query = document.getElementById('searchInput').value.toLowerCase();
  const filtered = products.filter(p => (currentFilter === 'all' || p.category === currentFilter) && p.name.toLowerCase().includes(query));
  renderProducts(filtered);
}

function openDetail(id) {
  currentProduct = products.find(p => p.id === id);
  detailQty = 1;
  document.getElementById('detailQty').innerText = "1";
  
  document.getElementById('detailImg').innerHTML = `<img src="${currentProduct.image}" alt="${currentProduct.name}" style="width:100%; height:100%; object-fit:cover; border-radius:10px;">`;
  
  document.getElementById('detailTitle').innerText = currentProduct.name;
  document.getElementById('detailCategory').innerText = catLabel(currentProduct.category);
  document.getElementById('detailPrice').innerText = currentProduct.price.toLocaleString() + "đ";
  document.getElementById('detailPriceOld').innerText = currentProduct.oldPrice ? currentProduct.oldPrice.toLocaleString() + "đ" : "";
  document.getElementById('detailDesc').innerText = currentProduct.desc;
  document.getElementById('detailStars').innerText = '★'.repeat(currentProduct.stars);
  document.getElementById('detailSpecs').innerHTML = "<h4>Thông số</h4>" + currentProduct.specs.map(s => `<div class="spec-row"><span>${s[0]}</span><span>${s[1]}</span></div>`).join('');
  document.getElementById('detailModal').classList.add('open');
}

function closeDetail() { document.getElementById('detailModal').classList.remove('open'); }
function changeQty(n) { detailQty = Math.max(1, detailQty + n); document.getElementById('detailQty').innerText = detailQty; }

function addToCart(id, qty = 1) {
  const p = products.find(x => x.id === id);
  const exist = cart.find(x => x.id === id);
  exist ? exist.qty += qty : cart.push({...p, qty});
  updateCart();
  showToast("Đã thêm vào giỏ!");
}

function updateCart() {
  document.getElementById('cartCount').innerText = cart.reduce((a, b) => a + b.qty, 0);
  renderCart();
}

function renderCart() {
  const container = document.getElementById('cartItems');
  if(!cart.length) { container.innerHTML = "<p>Trống</p>"; return; }
  container.innerHTML = cart.map(i => `<div class="cart-item"><span>${i.name} x${i.qty}</span></div>`).join('');
  const total = cart.reduce((a, b) => a + (b.price * b.qty), 0);
  document.getElementById('cartFooter').innerHTML = `<strong>Tổng: ${total.toLocaleString()}đ</strong><button onclick="openOrderFromCart()">Đặt hàng</button>`;
}

function openOrderFromCart() { showOrder(cart); }
function openOrderFromDetail() { showOrder([{...currentProduct, qty: detailQty}]); }

function showOrder(items) {
  const total = items.reduce((a, b) => a + (b.price * b.qty), 0);
  document.getElementById('orderSummary').innerHTML = `Tổng cộng: ${total.toLocaleString()}đ`;
  document.getElementById('orderModal').classList.add('open');
}

function closeOrder() { document.getElementById('orderModal').classList.remove('open'); }
function selectPayment(el, m) { document.querySelectorAll('.payment-method').forEach(x => x.classList.remove('active')); el.classList.add('active'); selectedPayment = m; }

function confirmOrder() {
  const code = "MHKS-" + Math.floor(Math.random() * 1000000);
  document.getElementById('orderCode').innerText = "Mã đơn: " + code;
  document.getElementById('orderModal').classList.remove('open');
  document.getElementById('successOverlay').classList.add('open');
}

function openCart() { document.getElementById('cartModal').classList.add('open'); }
function closeCart() { document.getElementById('cartModal').classList.remove('open'); }
function closeSuccess() { document.getElementById('successOverlay').classList.remove('open'); }

function showToast(m) {
  const t = document.getElementById('toast');
  document.getElementById('toastMsg').innerText = m;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3000);
}

window.onload = () => renderProducts(products);