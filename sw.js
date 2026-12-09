const productsData = [
{id:1,name:'Nasi Ayam Geprek',cat:'Makanan',price:25000,image:'ayam-geprek.jpg'},
{id:2,name:'Nasi Siram Ayam Jamur',cat:'Makanan',price:30000,image:'ayam-jamur.jpg'},
{id:3,name:'Rice Bowl Ayam Asam Manis',cat:'Makanan',price:28000,image:'ayam-asam-manis.jpg'},
{id:4,name:'Rice Bowl Ayam Cabe Garam',cat:'Makanan',price:30000,image:'ayam-cabe-garam.jpg'},
{id:5,name:'Rice Bowl Ayam Lada Hitam',cat:'Makanan',price:30000,image:'ayam-lada-hitam.jpg'},
{id:6,name:'Rice Bowl Sambal Bawang',cat:'Makanan',price:27000,image:'sambal-bawang.jpg'},
{id:7,name:'Rice Bowl Saus Inggris',cat:'Makanan',price:32000,image:'saus-inggris.jpg',temporary:true},
{id:8,name:'Es Teh',cat:'Minuman',price:15000,image:'es-teh.jpg'},
{id:9,name:'Kopi Susu',cat:'Minuman',price:16000,image:'kopi-susu.jpg'}
];

let category='Semua',cart=[];

const rupiah=n=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n||0);
const byId=id=>document.getElementById(id);
const priceLabel=p=>Number.isFinite(p.price)&&p.price>0?rupiah(p.price):'Harga belum diisi';

function productCard(p,mode='menu'){
const price=priceLabel(p);
const temp=p.temporary?'<span class="placeholder-note">Foto sementara – ganti dengan foto menu asli jika tersedia.</span>':'';

if(mode==='menu')return `<article class="menu-card"><img src="./assets/menu/${p.image}" alt="${p.name}" loading="lazy"><div class="menu-info"><small>${p.cat}</small><h3>${p.name}</h3><span class="price">${price}</span>${temp}<button class="btn btn-primary" data-add="${p.id}">Pilih Menu</button></div></article>`;

return `<button class="cashier-product" data-add="${p.id}"><img src="./assets/menu/${p.image}" alt=""><span><b>${p.name}</b><small>${price}</small></span></button>`;
}

function renderMenu(){
const q=byId('menuSearch').value.toLowerCase();
const list=productsData.filter(p=>(category==='Semua'||p.cat===category)&&p.name.toLowerCase().includes(q));
byId('menuGrid').innerHTML=list.map(p=>productCard(p)).join('')||'<div class="menu-empty">Menu tidak ditemukan.</div>';
}

function renderCashierProducts(){
const q=byId('cashierSearch').value.toLowerCase();
const list=productsData.filter(p=>p.name.toLowerCase().includes(q));
byId('cashierProducts').innerHTML=list.map(p=>productCard(p,'cashier')).join('')||'<div class="empty">Menu tidak ditemukan.</div>';
}

function addToCart(id){
const p=productsData.find(x=>x.id===Number(id));
if(!p)return;
const found=cart.find(x=>x.id===p.id);
if(found)found.qty++;
else cart.push({...p,qty:1});
renderCart();
}

document.addEventListener('click',e=>{
const b=e.target.closest('[data-add]');
if(b){
addToCart(b.dataset.add);
if(b.closest('#menuGrid')){
byId('kasir').scrollIntoView({behavior:'smooth'});
}
}
});

function calc(){
const subtotal=cart.reduce((s,x)=>s+(x.price||0)*x.qty,0);
const discount=Math.min(subtotal,Math.max(0,Number(byId('discount').value)||0));
const total=subtotal-discount;
const paid=Math.max(0,Number(byId('paid').value)||0);
return{subtotal,discount,total,paid,change:Math.max(0,paid-total)};
}

function renderCart(){
byId('itemCount').textContent=cart.reduce((s,x)=>s+x.qty,0)+' item';

byId('cartItems').innerHTML=cart.length?cart.map(x=>`<div class="cart-item"><div class="item-top"><span>${x.name}</span><span>${rupiah((x.price||0)*x.qty)}</span></div><div class="item-bottom"><div class="qty"><button data-action="minus" data-id="${x.id}">−</button><span>${x.qty}</span><button data-action="plus" data-id="${x.id}">+</button></div><button class="remove" data-action="remove" data-id="${x.id}">Hapus</button></div></div>`).join(''):'<div class="empty">Keranjang masih kosong. Pilih menu terlebih dahulu.</div>';

const c=calc();
byId('subtotal').textContent=rupiah(c.subtotal);
byId('total').textContent=rupiah(c.total);
byId('change').value=rupiah(c.change);
}

byId('cartItems').addEventListener('click',e=>{
const b=e.target.closest('[data-action]');
if(!b)return;
const x=cart.find(i=>i.id===Number(b.dataset.id));
if(!x)return;
if(b.dataset.action==='plus')x.qty++;
if(b.dataset.action==='minus')x.qty--;
if(b.dataset.action==='remove')x.qty=0;
cart=cart.filter(i=>i.qty>0);
renderCart();
});

byId('discount').addEventListener('input',renderCart);
byId('paid').addEventListener('input',renderCart);
byId('menuSearch').addEventListener('input',renderMenu);
byId('cashierSearch').addEventListener('input',renderCashierProducts);

byId('menuFilters').addEventListener('click',e=>{
const b=e.target.closest('[data-filter]');
if(!b)return;
category=b.dataset.filter;
document.querySelectorAll('.filter').forEach(x=>x.classList.toggle('active',x===b));
renderMenu();
});

byId('clearBtn').addEventListener('click',()=>{
if(!cart.length)return;
if(confirm('Kosongkan semua pesanan?')){
cart=[];
byId('discount').value=0;
byId('paid').value='';
renderCart();
}
});

function readSales(){
try{return JSON.parse(localStorage.getItem('kedaiAngloSales')||'[]');}
catch(e){return[];}
}

function renderHistory(){
const sales=readSales().slice().reverse();
byId('historyList').innerHTML=sales.length?sales.slice(0,20).map(s=>`<div><b>${s.id}</b> · ${s.date}<br>${s.items.reduce((n,i)=>n+i.qty,0)} item · ${rupiah(s.total)}</div>`).join(''):'Belum ada transaksi.';
}

function dateString(){
return new Date().toLocaleString('id-ID');
}

function makeReceipt(s){
const rows=s.items.map(i=>`<tr><td colspan="2">${i.name}</td></tr><tr><td>${i.qty} x ${rupiah(i.price)}</td><td class="right">${rupiah(i.qty*i.price)}</td></tr>`).join('');

byId('receipt').innerHTML=`
<h2>KEDAI ANGLO</h2>
<p>CITARASA NUSANTARA<br>Terima kasih telah berkunjung</p>
<div class="dash"></div>
<div>No: ${s.id}<br>Waktu: ${s.date}<br>Pesanan: ${s.customer||'-'}</div>
<div class="dash"></div>
<table>${rows}</table>
<div class="dash"></div>
<table>
<tr><td>Subtotal</td><td class="right">${rupiah(s.subtotal)}</td></tr>
<tr><td>Diskon</td><td class="right">${rupiah(s.discount)}</td></tr>
<tr><td><b>TOTAL</b></td><td class="right"><b>${rupiah(s.total)}</b></td></tr>
<tr><td>Bayar</td><td class="right">${rupiah(s.paid)}</td></tr>
<tr><td>Kembalian</td><td class="right">${rupiah(s.change)}</td></tr>
</table>
<div class="dash"></div>
<p>Simpan nota ini sebagai bukti transaksi.</p>`;
}

byId('payPrintBtn').addEventListener('click',()=>{
if(!cart.length){
alert('Pilih minimal satu menu terlebih dahulu.');
return;
}

if(cart.some(x=>!Number.isFinite(x.price)||x.price<=0)){
alert('Harga salah satu menu belum diisi.');
return;
}

const c=calc();

if(c.paid<c.total){
alert('Uang diterima masih kurang dari total pembayaran.');
return;
}

const s={
id:'KA-'+Date.now().toString().slice(-8),
date:dateString(),
customer:byId('orderName').value.trim(),
items:cart.map(x=>({...x})),
...c
};

try{
const old=readSales();
old.push(s);
localStorage.setItem('kedaiAngloSales',JSON.stringify(old));
}catch(e){
alert('Riwayat tidak dapat disimpan pada browser ini.');
return;
}

makeReceipt(s);
renderHistory();
window.print();
cart=[];
byId('discount').value=0;
byId('paid').value='';
byId('orderName').value='';
renderCart();
});

window.addEventListener('afterprint',()=>{
byId('receipt').innerHTML='';
});

byId('navToggle').addEventListener('click',()=>{
const open=byId('mainNav').classList.toggle('open');
byId('navToggle').setAttribute('aria-expanded',String(open));
});

byId('mainNav').addEventListener('click',e=>{
if(e.target.closest('a')){
byId('mainNav').classList.remove('open');
byId('navToggle').setAttribute('aria-expanded','false');
}
});

renderMenu();
renderCashierProducts();
renderCart();
renderHistory();

let installEvent;
window.addEventListener('beforeinstallprompt',e=>{
e.preventDefault();
installEvent=e;
});

if('serviceWorker'in navigator&&location.protocol.startsWith('http')){
window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(console.error));
}