//const API_URL = 'http://localhost:5000/api/productos';
const API_URL = 'https://kuzmo-backend.onrender.com/api/productos';

let productoActual = null;
let colorSeleccionado = '';
let talleSeleccionado = '';

// Map de colores base para asegurar que siempre haya un tono visual
const DICCIONARIO_COLORES = {
    'NEGRO': '#000000',
    'BLANCO': '#ffffff',
    'GRIS': '#808080',
    'ROJO': '#ef4444',
    'AZUL': '#3b82f6',
    'AMARILLO': '#eab308',
    'VERDE': '#22c55e',
    'NARANJA': '#f97316',
    'VIOLETA': '#a855f7',
    'ROSA': '#ec4899',
    'MARRÓN': '#78350f',
    'MARRON': '#78350f',
    'BEIGE': '#f5f5dc'
};

document.addEventListener('DOMContentLoaded', () => {
    // Obtener ID de la URL
    const urlParams = new URLSearchParams(window.location.search);
    const productoId = urlParams.get('id');

    if (!productoId) {
        alert("Producto no encontrado.");
        window.location.href = 'index.html';
        return;
    }

    obtenerDetalleProducto(productoId);
    inicializarLightbox();
});

// Helper de limpieza para convertir cualquier formato a un Array limpio
function normalizarArray(dato) {
    if (!dato) return [];

    let resultado = [];

    if (typeof dato === 'string') {
        try {
            resultado = JSON.parse(dato);
        } catch (e) {
            resultado = dato.split(',');
        }
    } else if (Array.isArray(dato)) {
        resultado = dato;
    }

    let plano = [];
    resultado.forEach(item => {
        if (typeof item === 'string' && (item.startsWith('[') || item.startsWith('{'))) {
            try {
                const subParse = JSON.parse(item);
                if (Array.isArray(subParse)) {
                    plano.push(...subParse);
                } else {
                    plano.push(subParse);
                }
            } catch (e) {
                plano.push(item);
            }
        } else {
            plano.push(item);
        }
    });

    return plano.map(item => {
        if (typeof item === 'string') {
            return item.replace(/[\[\]"']/g, '').trim();
        }
        return item;
    }).filter(Boolean);
}

// Traer producto de MongoDB
async function obtenerDetalleProducto(id) {
    try {
        const res = await fetch(`${API_URL}/${id}`);
        if (!res.ok) throw new Error("Producto no encontrado");
        
        productoActual = await res.json();
        renderizarProducto(productoActual);
    } catch (error) {
        console.error("Error al cargar producto:", error);
        document.getElementById('producto-nombre').innerText = "Error al cargar el producto";
    }
}

// ==========================================
// RENDERIZAR GALERÍA Y CONFIGURAR LIGHTBOX
// ==========================================
function cargarGaleriaImagenes(prod) {
    const imgPrincipal = document.getElementById('producto-imagen-principal') || document.getElementById('producto-imagen');
    const contenedorMiniaturas = document.getElementById('galeria-miniaturas');

    if (!imgPrincipal) return;

    const imagenes = (prod.imagenes && prod.imagenes.length > 0)
        ? prod.imagenes
        : (prod.imagen ? [prod.imagen] : ['https://via.placeholder.com/500']);

    // 1. Establecer la primera foto como principal
    imgPrincipal.src = imagenes[0];
    imgPrincipal.alt = prod.nombre;
    imgPrincipal.onerror = () => { imgPrincipal.src = 'https://via.placeholder.com/500'; };

    // Hacemos que la imagen principal sea interactiva para abrir el Lightbox
    imgPrincipal.style.cursor = 'zoom-in';
    imgPrincipal.onclick = () => abrirLightbox(imgPrincipal.src);

    if (!contenedorMiniaturas) return;
    contenedorMiniaturas.innerHTML = '';

    // 2. Generar miniaturas
    imagenes.forEach((url, index) => {
        const miniatura = document.createElement('img');
        miniatura.src = url;
        miniatura.alt = `${prod.nombre} - ${index + 1}`;
        miniatura.onerror = () => { miniatura.src = 'https://via.placeholder.com/500'; };
        
        const claseActiva = index === 0 ? 'border-purple-500 scale-105' : 'border-white/20 opacity-70 hover:opacity-100';
        miniatura.className = `w-16 h-20 object-cover rounded-xl border-2 cursor-pointer transition-all duration-200 ${claseActiva}`;

        miniatura.addEventListener('click', () => {
            imgPrincipal.style.opacity = '0.3';
            setTimeout(() => {
                imgPrincipal.src = url;
                imgPrincipal.style.opacity = '1';
            }, 150);

            document.querySelectorAll('#galeria-miniaturas img').forEach(img => {
                img.className = 'w-16 h-20 object-cover rounded-xl border-2 border-white/20 opacity-70 hover:opacity-100 cursor-pointer transition-all duration-200';
            });
            miniatura.className = 'w-16 h-20 object-cover rounded-xl border-2 border-purple-500 scale-105 cursor-pointer transition-all duration-200';
        });

        contenedorMiniaturas.appendChild(miniatura);
    });
}

// Lógica para abrir y cerrar el visor flotante (Lightbox)
function inicializarLightbox() {
    const modal = document.getElementById('lightbox-modal');
    const btnCerrar = document.getElementById('lightbox-cerrar');

    if (!modal) return;

    const cerrar = () => {
        modal.classList.add('opacity-0');
        setTimeout(() => modal.classList.add('hidden'), 300);
    };

    if (btnCerrar) btnCerrar.onclick = cerrar;

    // Cerrar al hacer clic fuera de la imagen (en el fondo oscuro)
    modal.onclick = (e) => {
        if (e.target === modal) cerrar();
    };

    // Cerrar presionando la tecla Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') cerrar();
    });
}

function abrirLightbox(url) {
    const modal = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');

    if (!modal || !lightboxImg) return;

    lightboxImg.src = url;
    modal.classList.remove('hidden');
    requestAnimationFrame(() => {
        modal.classList.remove('opacity-0');
    });
}

// Renderizar producto
function renderizarProducto(prod) {
    document.getElementById('producto-nombre').innerText = prod.nombre;
    document.getElementById('producto-precio').innerText = `$${prod.precio ? prod.precio.toLocaleString('es-AR') : 0}`;
    document.getElementById('producto-descripcion').innerText = prod.descripcion || 'Sin descripción disponible.';
    
    cargarGaleriaImagenes(prod);

    // RENDERIZAR COLORES
    const contColores = document.getElementById('contenedor-colores');
    if (contColores) {
        contColores.innerHTML = '';
        const coloresLimpio = normalizarArray(prod.colores);
        const coloresFinal = coloresLimpio.length > 0 ? coloresLimpio : ['Negro', 'Gris', 'Blanco'];

        coloresFinal.forEach(col => {
            const nombreUpper = (typeof col === 'object' && col.nombre ? col.nombre : String(col)).toUpperCase().trim();
            const hexColor = (typeof col === 'object' && col.hex) 
                ? col.hex 
                : (DICCIONARIO_COLORES[nombreUpper] || '#614A8F');

            const btn = document.createElement('button');
            btn.className = 'btn-color flex items-center space-x-2 border border-white/20 text-xs px-3.5 py-2 rounded-lg hover:border-purple-400 text-gray-300 transition focus:outline-none';
            btn.innerHTML = `
                <span class="w-3.5 h-3.5 rounded-full border border-white/30 shrink-0" style="background-color: ${hexColor}"></span>
                <span class="font-bold">${nombreUpper}</span>
            `;
            btn.onclick = () => seleccionarColor(nombreUpper, btn);
            contColores.appendChild(btn);
        });
    }

    // RENDERIZAR TALLES
    const contTalles = document.getElementById('contenedor-talles');
    if (contTalles) {
        contTalles.innerHTML = '';
        const tallesLimpio = normalizarArray(prod.talles);
        const tallesFinal = tallesLimpio.length > 0 ? tallesLimpio : ['S', 'M', 'L', 'XL'];

        tallesFinal.forEach(tal => {
            const talleLimpio = String(tal).trim().toUpperCase();
            const btn = document.createElement('button');
            btn.className = 'btn-talle border border-white/20 text-xs px-4 py-2 rounded-lg hover:border-purple-400 text-gray-300 font-bold uppercase transition focus:outline-none';
            btn.innerText = talleLimpio;
            btn.onclick = () => seleccionarTalle(talleLimpio, btn);
            contTalles.appendChild(btn);
        });
    }

    const btnAgregar = document.getElementById('btn-agregar');
    if (btnAgregar) {
        if (prod.stock <= 0) {
            btnAgregar.disabled = true;
            btnAgregar.innerText = 'Producto Agotado';
            btnAgregar.className = 'w-full bg-gray-600 text-gray-400 font-bold py-4 rounded-xl text-xs uppercase tracking-widest cursor-not-allowed';
        } else {
            btnAgregar.onclick = agregarAlCarrito;
        }
    }
}

function seleccionarColor(col, btn) {
    colorSeleccionado = col;
    document.querySelectorAll('.btn-color').forEach(b => {
        b.classList.remove('bg-purple-600/30', 'text-white', 'border-purple-500');
        b.classList.add('border-white/20', 'text-gray-300');
    });
    btn.classList.remove('border-white/20', 'text-gray-300');
    btn.classList.add('bg-purple-600/30', 'text-white', 'border-purple-500');
}

function seleccionarTalle(tal, btn) {
    talleSeleccionado = tal;
    document.querySelectorAll('.btn-talle').forEach(b => {
        b.classList.remove('bg-purple-600/30', 'text-white', 'border-purple-500');
        b.classList.add('border-white/20', 'text-gray-300');
    });
    btn.classList.remove('border-white/20', 'text-gray-300');
    btn.classList.add('bg-purple-600/30', 'text-white', 'border-purple-500');
}

function agregarAlCarrito() {
    if (!colorSeleccionado) return alert('Por favor seleccioná un color.');
    if (!talleSeleccionado) return alert('Por favor seleccioná un talle.');

    let carrito = JSON.parse(localStorage.getItem('kuzmo_carrito')) || [];

    const indiceExistente = carrito.findIndex(item => 
        item.productoId === productoActual._id && 
        item.color === colorSeleccionado && 
        item.talle === talleSeleccionado
    );

    const imagenCarrito = (productoActual.imagenes && productoActual.imagenes[0]) || productoActual.imagen || '';

    if (indiceExistente !== -1) {
        carrito[indiceExistente].cantidad += 1;
    } else {
        carrito.push({
            productoId: productoActual._id,
            nombre: productoActual.nombre,
            precio: productoActual.precio,
            imagen: imagenCarrito,
            color: colorSeleccionado,
            talle: talleSeleccionado,
            cantidad: 1
        });
    }

    localStorage.setItem('kuzmo_carrito', JSON.stringify(carrito));

    if (typeof window.renderizarCarrito === 'function') {
        window.renderizarCarrito();
    }
    
    // Llamar a la alerta flotante con efecto neón
    if (typeof window.mostrarAlertaCarrito === 'function') {
        window.mostrarAlertaCarrito(productoActual.nombre);
    }

    if (typeof window.abrirCarrito === 'function') {
        window.abrirCarrito();
    } else {
        const sidebar = document.getElementById('cart-sidebar');
        if (sidebar) {
            sidebar.classList.remove('translate-x-full');
        }
    }
}