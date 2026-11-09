// ====== frontend/catalogo.js ======

//const API_URL = 'http://localhost:5000/api/productos';
const API_URL = 'https://kuzmo-backend.onrender.com/api/productos';
let productosGlobales = [];

document.addEventListener('DOMContentLoaded', () => {
    obtenerTodosLosProductos();
    inicializarBuscador();
});

async function obtenerTodosLosProductos() {
    try {
        const res = await fetch(API_URL);
        productosGlobales = await res.json();
        renderizarCatalogo(productosGlobales);
    } catch (error) {
        console.error("Error al cargar productos para el catálogo:", error);
        const contenedor = document.getElementById('catalogo-productos');
        if (contenedor) {
            contenedor.innerHTML = `
                <p class="text-red-400 col-span-full text-center py-8 font-medium">
                    No se pudieron cargar los productos. Verificá que el servidor backend esté encendido.
                </p>
            `;
        }
    }
}

function renderizarCatalogo(productos) {
    const contenedor = document.getElementById('catalogo-productos');
    if (!contenedor) return;

    contenedor.innerHTML = '';

    if (productos.length === 0) {
        contenedor.innerHTML = '<p class="text-gray-400 col-span-full text-center py-8">No hay productos disponibles en esta categoría.</p>';
        return;
    }

    productos.forEach(prod => {
        const tarjetaHTML = `
            <a href="producto.html?id=${prod._id}" class="group block cursor-pointer">
                <div class="relative overflow-hidden aspect-[3/4] bg-[#2a064e] rounded-xl border border-white/10 shadow-[0_0_15px_rgba(0,0,0,0.5)]">
                    <img src="${prod.imagen || 'https://via.placeholder.com/300'}" 
                         alt="${prod.nombre}" 
                         class="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                         onerror="this.src='https://via.placeholder.com/300'">
                    ${prod.categoria ? `<span class="absolute top-2 left-2 bg-black/60 backdrop-blur-md text-[#E0B0FF] text-[9px] px-2 py-0.5 rounded font-bold uppercase z-10 border border-[#E0B0FF]/20">${prod.categoria}</span>` : ''}
                </div>
                <div class="mt-3 flex justify-between items-start">
                    <div>
                        <h3 class="text-xs md:text-sm font-bold uppercase text-white tracking-wider">${prod.nombre}</h3>
                        <p class="text-[10px] text-gray-400 uppercase tracking-widest mt-0.5">${prod.categoria || ''}</p>
                    </div>
                    <p class="text-xs md:text-sm font-black text-[#E0B0FF] drop-shadow-[0_0_5px_rgba(224,176,255,0.6)]">$${prod.precio ? prod.precio.toLocaleString('es-AR') : 0}</p>
                </div>
            </a>
        `;
        contenedor.innerHTML += tarjetaHTML;
    });
}

function filtrarCategoria(categoria) {
    if (categoria === 'todos') {
        renderizarCatalogo(productosGlobales);
    } else {
        const filtrados = productosGlobales.filter(p => 
            p.categoria && p.categoria.toLowerCase() === categoria.toLowerCase()
        );
        renderizarCatalogo(filtrados);
    }
}

// Lógica de Búsqueda
function inicializarBuscador() {
    const searchBtn = document.getElementById('search-btn');
    const modalBusqueda = document.getElementById('modal-busqueda');
    const closeSearchBtn = document.getElementById('close-search-btn');
    const inputBusqueda = document.getElementById('input-busqueda');
    const resultadosContenedor = document.getElementById('resultados-busqueda');

    if (searchBtn && modalBusqueda) {
        searchBtn.addEventListener('click', (e) => {
            e.preventDefault();
            modalBusqueda.classList.remove('hidden');
            setTimeout(() => inputBusqueda?.focus(), 100);
        });

        closeSearchBtn?.addEventListener('click', () => {
            modalBusqueda.classList.add('hidden');
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !modalBusqueda.classList.contains('hidden')) {
                modalBusqueda.classList.add('hidden');
            }
        });

        inputBusqueda?.addEventListener('input', (e) => {
            const termino = e.target.value.toLowerCase().trim();

            if (termino === '') {
                resultadosContenedor.innerHTML = '<p class="text-xs text-gray-400 text-center py-4">Escribe para empezar a buscar...</p>';
                return;
            }

            const filtrados = productosGlobales.filter(p => 
                (p.nombre && p.nombre.toLowerCase().includes(termino)) || 
                (p.categoria && p.categoria.toLowerCase().includes(termino))
            );

            if (filtrados.length === 0) {
                resultadosContenedor.innerHTML = '<p class="text-xs text-red-400 text-center py-4">No se encontraron productos.</p>';
                return;
            }

            resultadosContenedor.innerHTML = filtrados.map(p => `
                <a href="producto.html?id=${p._id}" 
                   class="flex items-center gap-3 p-2 rounded-lg hover:bg-[#390969] transition border border-transparent hover:border-[#E0B0FF]/30">
                    <img src="${p.imagen || 'https://via.placeholder.com/100'}" alt="${p.nombre}" class="w-10 h-10 object-cover rounded-md border border-white/10">
                    <div>
                        <p class="text-xs font-bold text-white uppercase">${p.nombre}</p>
                        <p class="text-[11px] text-[#E0B0FF] font-bold">$${p.precio ? p.precio.toLocaleString('es-AR') : 0}</p>
                    </div>
                </a>
            `).join('');
        });
    }
}
// Control del menú hamburguesa en el catálogo
document.addEventListener('DOMContentLoaded', () => {
    const menuBtn = document.getElementById('menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
    }
});