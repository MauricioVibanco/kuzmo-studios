// ====== frontend/carrito.js (VERSIÓN FINAL CORREGIDA Y COMPLETA) ====== //

const CART_STORAGE_KEY = 'kuzmo_carrito';

document.addEventListener('DOMContentLoaded', () => {
    inicializarCarritoEventos();
    actualizarCarritoUI();
});

function inicializarCarritoEventos() {
    const cartBtn = document.getElementById('cart-btn');
    const closeCartBtn = document.getElementById('close-cart-btn');

    if (cartBtn) {
        cartBtn.addEventListener('click', (e) => {
            e.preventDefault();
            abrirCarrito();
        });
    }

    if (closeCartBtn) {
        closeCartBtn.addEventListener('click', (e) => {
            e.preventDefault();
            cerrarCarrito();
        });
    }
}

function abrirCarrito() {
    const cartSidebar = document.getElementById('cart-sidebar');
    if (cartSidebar) {
        cartSidebar.classList.remove('translate-x-full');
    }
    actualizarCarritoUI();
}

function cerrarCarrito() {
    const cartSidebar = document.getElementById('cart-sidebar');
    if (cartSidebar) {
        cartSidebar.classList.add('translate-x-full');
    }
    mostrarVistaCarrito();
}

// Función para mostrar la alerta flotante de éxito estilo neón
function mostrarAlertaCarrito(nombreProducto) {
    const alertaAnterior = document.getElementById('toast-carrito');
    if (alertaAnterior) alertaAnterior.remove();

    const alerta = document.createElement('div');
    alerta.id = 'toast-carrito';
    alerta.className = 'fixed bottom-6 right-6 z-50 bg-[#120f1d]/95 border border-purple-500/60 text-white px-6 py-4 rounded-2xl shadow-[0_0_30px_rgba(168,85,247,0.4)] backdrop-blur-md flex items-center gap-4 transform translate-y-10 opacity-0 transition-all duration-300';
    
    alerta.innerHTML = `
        <div class="w-3 h-3 bg-purple-500 rounded-full shadow-[0_0_10px_#a855f7] animate-ping"></div>
        <div>
            <p class="text-[10px] font-black uppercase tracking-widest text-purple-400">Kuzmo Store</p>
            <p class="text-xs font-bold text-white">¡Producto agregado al carrito!</p>
            <p class="text-[11px] text-gray-300 truncate max-w-[200px]">${nombreProducto}</p>
        </div>
    `;

    document.body.appendChild(alerta);

    setTimeout(() => {
        alerta.classList.remove('translate-y-10', 'opacity-0');
    }, 50);

    setTimeout(() => {
        alerta.classList.add('translate-y-10', 'opacity-0');
        setTimeout(() => alerta.remove(), 300);
    }, 3000);
}

// Exponer funciones principales globalmente
window.abrirCarrito = abrirCarrito;
window.cerrarCarrito = cerrarCarrito;
window.mostrarAlertaCarrito = mostrarAlertaCarrito;
window.renderizarCarrito = function() {
    actualizarCarritoUI();
};

function actualizarCarritoUI() {
    const carrito = JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];
    const cartItemsContainer = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const cartTotal = document.getElementById('cart-total');
    
    if (!cartCount || !cartTotal) return;

    let total = 0;
    let totalItems = 0;
    carrito.forEach(item => {
        total += (item.precio || 0) * (item.cantidad || 1);
        totalItems += (item.cantidad || 1);
    });

    cartCount.innerText = totalItems;
    cartTotal.innerText = `$${total.toLocaleString('es-AR')}`;

    if (!cartItemsContainer) return;

    cartItemsContainer.innerHTML = '';
    
    if (carrito.length === 0) {
        cartItemsContainer.innerHTML = '<p class="text-gray-400 text-sm text-center py-12">El carrito está vacío.</p>';
        return;
    }

    carrito.forEach((item, index) => {
        const itemElement = document.createElement('div');
        itemElement.className = 'flex justify-between items-center border-b border-white/10 pb-4 gap-3';
        itemElement.innerHTML = `
            <div class="flex items-center space-x-3">
                <img src="${item.imagen || 'https://via.placeholder.com/50'}" alt="${item.nombre}" class="w-12 h-12 object-cover rounded-lg border border-white/10 shrink-0">
                <div>
                    <h4 class="text-xs font-bold uppercase text-white">${item.nombre}</h4>
                    <p class="text-[10px] text-gray-400 mt-0.5">Color: ${item.color || 'N/A'} | Talle: ${item.talle || 'N/A'}</p>
                    <p class="text-xs text-purple-300 mt-0.5">$${Number(item.precio || 0).toLocaleString('es-AR')} x ${item.cantidad}</p>
                </div>
            </div>
            <button type="button" onclick="window.eliminarDelCarrito(${index})" class="text-gray-400 hover:text-red-500 text-xs font-light shrink-0">Eliminar</button>
        `;
        cartItemsContainer.appendChild(itemElement);
    });
}

window.eliminarDelCarrito = function(index) {
    let carrito = JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];
    carrito.splice(index, 1);
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(carrito));
    actualizarCarritoUI();
};

// --- VISTA DE CHECKOUT ---

function irAlCheckout() {
    const carrito = JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];
    if (carrito.length === 0) {
        alert('El carrito está vacío.');
        return;
    }

    const cartItemsContainer = document.getElementById('cart-items');
    const footerContainer = document.querySelector('#cart-sidebar .p-6.border-t');

    if (!cartItemsContainer) return;

    cartItemsContainer.innerHTML = `
        <div class="space-y-4 py-4">
            <div class="flex justify-between items-center">
                <h3 class="text-xs font-bold uppercase tracking-widest text-purple-300">Completa tus datos</h3>
                <button onclick="window.mostrarVistaCarrito()" class="text-xs text-gray-400 hover:text-white underline">← Volver al carrito</button>
            </div>
            
            <div class="space-y-3">
                <div>
                    <label class="block text-[10px] uppercase text-gray-400 font-bold mb-1">Nombre y Apellido</label>
                    <input type="text" id="checkout-nombre" placeholder="Ej: Juan Pérez" class="w-full bg-black/50 border border-white/15 rounded-lg px-3 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500">
                </div>
                <div>
                    <label class="block text-[10px] uppercase text-gray-400 font-bold mb-1">Email</label>
                    <input type="email" id="checkout-email" placeholder="Ej: juan@example.com" class="w-full bg-black/50 border border-white/15 rounded-lg px-3 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500">
                </div>
                <div>
                    <label class="block text-[10px] uppercase text-gray-400 font-bold mb-1">Teléfono / WhatsApp</label>
                    <input type="text" id="checkout-telefono" placeholder="Ej: 1122334455" class="w-full bg-black/50 border border-white/15 rounded-lg px-3 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500">
                </div>
            </div>
        </div>
    `;

    if (footerContainer) {
        const totalActual = document.getElementById('cart-total').innerText;
        footerContainer.innerHTML = `
            <div class="flex justify-between items-center mb-4 font-bold text-sm">
                <span>TOTAL A PAGAR:</span>
                <span class="text-purple-400">${totalActual}</span>
            </div>
            <button onclick="window.confirmarYEnviarPedido()" class="w-full bg-green-600 hover:bg-green-700 text-white py-4 text-xs font-bold uppercase tracking-widest transition rounded-xl shadow-lg flex items-center justify-center space-x-2">
                <span>Confirmar y Enviar a WhatsApp</span>
            </button>
            <button onclick="window.mostrarVistaCarrito()" class="w-full mt-2 bg-transparent hover:bg-white/5 text-gray-400 py-2 text-[11px] uppercase tracking-wider transition rounded-lg">
                Cancelar
            </button>
        `;
    }
}

function mostrarVistaCarrito() {
    const footerContainer = document.querySelector('#cart-sidebar .p-6.border-t');
    if (footerContainer) {
        footerContainer.innerHTML = `
            <div class="flex justify-between items-center mb-4 font-bold text-sm text-white">
                <span>TOTAL:</span>
                <span id="cart-total">$0</span>
            </div>
            <button onclick="window.irAlCheckout()" class="w-full bg-purple-600 hover:bg-purple-700 text-white py-4 text-xs font-bold uppercase tracking-widest transition shadow-md rounded-xl">
                Iniciar Compra
            </button>
        `;
    }
    actualizarCarritoUI();
}

async function confirmarYEnviarPedido() {
    const nombre = document.getElementById('checkout-nombre')?.value.trim();
    const email = document.getElementById('checkout-email')?.value.trim();
    const telefono = document.getElementById('checkout-telefono')?.value.trim();
    const carrito = JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];

    if (!nombre || !email || !telefono) {
        return alert('Por favor, completa todos los campos (Nombre, Email y Teléfono) para continuar.');
    }

    const total = carrito.reduce((acc, item) => acc + (item.precio * item.cantidad), 0);

    const nuevaOrden = {
        cliente: {
            nombre: nombre,
            email: email,
            telefono: telefono
        },
        productos: carrito.map(item => ({
            productoId: item.productoId || item._id || '60c72b2f9b1d8b2aa4c8df12',
            nombre: `${item.nombre} (${item.color} - Talle: ${item.talle})`,
            cantidad: item.cantidad,
            precio: item.precio
        })),
        total: total,
        estado: 'Pendiente'
    };

    try {
        //const res = await fetch('http://localhost:5000/api/ordenes', 
        const res = await fetch('https://kuzmo-backend.onrender.com/api/ordenes',{
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(nuevaOrden)
        });

        if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.error || 'Error al registrar la orden en el servidor.');
        }

        let mensaje = `Hola! Quiero confirmar mi pedido de KUZMO STUDIOS:\n\n*Cliente:* ${nombre}\n*Email:* ${email}\n*Teléfono:* ${telefono}\n\n*DETALLE:* \n`;
        
        carrito.forEach(item => {
            mensaje += `${item.cantidad}x ${item.nombre} [${item.color} / Talle: ${item.talle}] ($${(item.precio * item.cantidad).toLocaleString('es-AR')})\n`;
        });

        mensaje += `\n*TOTAL A PAGAR: $${total.toLocaleString('es-AR')}*`;

        const numeroWhatsApp = '5491178232203'; // Reemplaza con tu número de WhatsApp real
        const urlWhatsApp = `https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensaje)}`;

        localStorage.removeItem(CART_STORAGE_KEY);
        cerrarCarrito();

        window.open(urlWhatsApp, '_blank');

    } catch (error) {
        console.error('Error:', error);
        alert(`Hubo un error al registrar el pedido: ${error.message}`);
    }
}

// Exponer funciones de checkout globalmente
window.irAlCheckout = irAlCheckout;
window.mostrarVistaCarrito = mostrarVistaCarrito;
window.confirmarYEnviarPedido = confirmarYEnviarPedido;