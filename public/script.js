let allProducts = [];
let cart = [];

async function loadProducts(cat = 'الكل') {
    const res = await fetch('/api/products');
    allProducts = await res.json();
    render(cat);
}

function render(cat) {
    const area = document.getElementById('product-area');
    let filtered = cat === 'الكل' ? allProducts : allProducts.filter(p => p.category === cat);
    
    area.innerHTML = filtered.map(p => `
        <div class="p-card">
            <img src="${p.image}">
            <h4>${p.name}</h4>
            <div class="price">${p.price} ₪</div>
            <button onclick="addToCart('${p.name}', ${p.price})">أضف للسلة</button>
        </div>
    `).join('');
}

function searchProducts() {
    const term = document.getElementById('searchInput').value.toLowerCase();
    const cards = document.querySelectorAll('.p-card');
    cards.forEach(card => {
        const title = card.querySelector('h4').innerText.toLowerCase();
        card.style.display = title.includes(term) ? "block" : "none";
    });
}

function addToCart(name, price) {
    cart.push({name, price});
    document.getElementById('cart-count').innerText = cart.length;
    updateCartUI();
}

function updateCartUI() {
    const itemsDiv = document.getElementById('cart-items');
    let total = 0;
    itemsDiv.innerHTML = cart.map(i => {
        total += i.price;
        return `<div class="cart-item"><span>${i.name}</span><span>${i.price} ₪</span></div>`;
    }).join('');
    document.getElementById('total-val').innerText = total;
}

function toggleCart() { document.getElementById('cart-side').classList.toggle('active'); }
function openModal() { document.getElementById('order-modal').style.display = 'flex'; }
function closeModal() { document.getElementById('order-modal').style.display = 'none'; }

async function submitOrder() {
    const data = {
        name: document.getElementById('cust-name').value,
        phone: document.getElementById('cust-phone').value,
        address: document.getElementById('cust-addr').value,
        items: cart,
        total: document.getElementById('total-val').innerText
    };
    await fetch('/api/orders', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(data)
    });
    alert("تم استلام طلبك بنجاح!");
    location.reload();
}

window.onload = () => loadProducts();