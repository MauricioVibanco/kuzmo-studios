// ====== frontend/admin.js ======
//const API_URL = 'http://localhost:5000/api/productos';
//const API_ORDENES_URL = 'http://localhost:5000/api/ordenes';
const API_URL = 'https://kuzmo-backend.onrender.com/api/productos';
const API_ORDENES_URL = 'https://kuzmo-backend.onrender.com/api/ordenes';

// Elementos del DOM
const formProducto = document.getElementById('form-producto');
const listaAdminProductos = document.getElementById('lista-admin-productos');

// Estado de la edición: guarda el ID si estamos editando un producto existente
let idProductoEnEdicion = null;

// Arreglo global para gestionar los colores dinámicos seleccionados
let coloresSeleccionados = [];

// Arreglo temporal para gestionar las imágenes existentes durante la edición
let imagenesActualesEnEdicion = [];

// ==========================================
// AUTENTICACIÓN DEL PANEL DE ADMIN
// ==========================================

// Credenciales predeterminadas (puedes cambiarlas aquí)
const ADMIN_USER = "kuzmo";
const ADMIN_PASS = "pachula";

document.addEventListener('DOMContentLoaded', () => {
    verificarSesion();

    const formLogin = document.getElementById('form-login');
    if (formLogin) {
        formLogin.addEventListener('submit', (e) => {
            e.preventDefault();
            const user = document.getElementById('usuario-admin').value.trim();
            const pass = document.getElementById('password-admin').value.trim();

            if (user === ADMIN_USER && pass === ADMIN_PASS) {
                localStorage.setItem('kuzmo_admin_logueado', 'true');
                ocultarLogin();
                mostrarNotificacion('¡Bienvenido al panel!', 'exito');
                // Cargar datos una vez autenticado
                obtenerProductosAdmin();
                obtenerOrdenesAdmin();
            } else {
                mostrarNotificacion('Usuario o contraseña incorrectos', 'error');
            }
        });
    }
});

function verificarSesion() {
    const modalLogin = document.getElementById('modal-login');
    const estaLogueado = localStorage.getItem('kuzmo_admin_logueado');

    if (estaLogueado === 'true') {
        if (modalLogin) modalLogin.classList.add('hidden');
    } else {
        if (modalLogin) modalLogin.classList.remove('hidden');
    }
}

function ocultarLogin() {
    const modalLogin = document.getElementById('modal-login');
    if (modalLogin) {
        modalLogin.classList.add('opacity-0', 'transition-opacity', 'duration-300');
        setTimeout(() => modalLogin.classList.add('hidden'), 300);
    }
}

window.cerrarSesionAdmin = function() {
    localStorage.removeItem('kuzmo_admin_logueado');
    mostrarNotificacion('Sesión cerrada correctamente', 'exito');
    setTimeout(() => {
        window.location.reload();
    }, 1000);
};

// ==========================================
// 0. NOTIFICACIONES FLOTANTES (TOAST)
// ==========================================
function mostrarNotificacion(mensaje, tipo = 'exito') {
    let contenedor = document.getElementById('toast-container');
    if (!contenedor) {
        contenedor = document.createElement('div');
        contenedor.id = 'toast-container';
        contenedor.className = 'fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none';
        document.body.appendChild(contenedor);
    }

    const toast = document.createElement('div');
    
    // Cambiamos los colores por la paleta cyberpunk / violeta neón
    const esError = tipo === 'error';
    const colorBorde = esError 
        ? 'bg-[#120f1d]/95 border-red-500/60 shadow-[0_0_25px_rgba(239,68,68,0.3)]' 
        : 'bg-[#120f1d]/95 border-purple-500/60 shadow-[0_0_30px_rgba(168,85,247,0.4)]';
    
    const estiloIcono = esError 
        ? 'bg-red-600 shadow-[0_0_10px_#ef4444]' 
        : 'bg-purple-600 shadow-[0_0_10px_#a855f7]';

    const icono = tipo === 'exito' ? '✓' : '✕';

    toast.className = `flex items-center gap-3 text-white text-xs font-semibold px-5 py-3.5 rounded-xl border backdrop-blur-md transform translate-y-5 opacity-0 transition-all duration-300 pointer-events-auto ${colorBorde}`;
    
    toast.innerHTML = `
        <span class="${estiloIcono} w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0">${icono}</span>
        <span>${mensaje}</span>
    `;

    contenedor.appendChild(toast);

    requestAnimationFrame(() => {
        toast.classList.remove('translate-y-5', 'opacity-0');
    });

    setTimeout(() => {
        toast.classList.add('translate-y-5', 'opacity-0');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// ==========================================
// 1. GESTIÓN DE COLORES DINÁMICOS (TAGS)
// ==========================================

const DICCIONARIO_COLORES = {
    'negro': '#000000',
    'blanco': '#ffffff',
    'gris': '#808080',
    'rojo': '#ef4444',
    'azul': '#3b82f6',
    'amarillo': '#eab308',
    'verde': '#22c55e',
    'naranja': '#f97316',
    'violeta': '#a855f7',
    'rosa': '#ec4899',
    'marrón': '#78350f',
    'marron': '#78350f',
    'beige': '#f5f5dc'
};

function agregarColorTag() {
    const inputNombre = document.getElementById('inputNombreColor');
    const colorPicker = document.getElementById('colorPicker');
    
    if (!inputNombre || !colorPicker) return;

    const nombre = inputNombre.value.trim();
    if (!nombre) return;

    const nombreLower = nombre.toLowerCase();
    let hex = colorPicker.value;
    
    if (DICCIONARIO_COLORES[nombreLower] && colorPicker.dataset.modificado !== "true") {
        hex = DICCIONARIO_COLORES[nombreLower];
    }

    if (!coloresSeleccionados.some(c => c.nombre.toLowerCase() === nombreLower)) {
        coloresSeleccionados.push({ nombre, hex });
        renderizarColorTags();
    }

    inputNombre.value = '';
    inputNombre.setCustomValidity('');
    colorPicker.value = '#000000';
    delete colorPicker.dataset.modificado;
}

function quitarColorTag(nombre) {
    coloresSeleccionados = coloresSeleccionados.filter(c => c.nombre.toLowerCase() !== nombre.toLowerCase());
    renderizarColorTags();
}

function renderizarColorTags() {
    const contenedor = document.getElementById('contenedor-colores-tags');
    if (!contenedor) return;

    contenedor.innerHTML = '';

    if (coloresSeleccionados.length === 0) {
        contenedor.innerHTML = '<span class="text-[11px] text-gray-500 italic">No hay colores agregados</span>';
        return;
    }

    coloresSeleccionados.forEach(c => {
        const tag = document.createElement('span');
        tag.className = 'inline-flex items-center space-x-2 bg-brandDark border border-white/20 text-white text-xs px-2.5 py-1 rounded-full';
        tag.innerHTML = `
            <span class="w-3 h-3 rounded-full border border-white/30" style="background-color: ${c.hex || '#ffffff'}"></span>
            <span>${c.nombre}</span>
            <button type="button" onclick="quitarColorTag('${c.nombre}')" class="text-gray-400 hover:text-red-400 font-bold ml-1 focus:outline-none">✕</button>
        `;
        contenedor.appendChild(tag);
    });
}

window.quitarColorTag = quitarColorTag;
window.agregarColorTag = agregarColorTag;

// ==========================================
// 2. GESTIÓN DE PRODUCTOS (CRUD)
// ==========================================

async function obtenerProductosAdmin() {
    try {
        const respuesta = await fetch(API_URL);
        const productos = await respuesta.json();
        renderizarListaAdmin(productos);
    } catch (error) {
        console.error('❌ Error al obtener productos:', error);
        mostrarNotificacion('Error al conectar con el servidor', 'error');
        if (listaAdminProductos) {
            listaAdminProductos.innerHTML = `<p class="text-red-400 text-xs col-span-2">Error al conectar con el servidor.</p>`;
        }
    }
}

function renderizarListaAdmin(productos) {
    if (!listaAdminProductos) return;
    listaAdminProductos.innerHTML = '';

    if (productos.length === 0) {
        listaAdminProductos.innerHTML = `<p class="text-gray-400 text-xs py-4 col-span-2 text-center">No hay productos cargados.</p>`;
        return;
    }

    productos.forEach(producto => {
        const tarjeta = document.createElement('div');
        tarjeta.className = 'flex items-center justify-between p-3 bg-brandDark/60 rounded-lg border border-white/5 hover:border-white/10 transition';
        
        const imagenSrc = (producto.imagenes && producto.imagenes[0]) || producto.imagen || '';

        tarjeta.innerHTML = `
            <div class="flex items-center space-x-3">
                <img src="${imagenSrc}" alt="${producto.nombre}" class="w-10 h-12 object-cover rounded bg-neutral-900">
                <div>
                    <h4 class="text-xs font-bold uppercase tracking-wide text-white">${producto.nombre}</h4>
                    <p class="text-[11px] text-gray-400">$${Number(producto.precio).toLocaleString('es-AR')} | ${producto.categoria ? producto.categoria.toUpperCase() : ''}</p>
                </div>
            </div>
            
            <div class="flex items-center space-x-2">
                <button type="button" class="btn-editar-prod p-2 bg-brandPrimary/20 hover:bg-brandPrimary text-purple-300 hover:text-white rounded transition" title="Editar">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4">
                        <path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
                    </svg>
                </button>
                
                <button type="button" onclick="eliminarProducto('${producto._id}')" 
                        class="p-2 bg-red-500/10 hover:bg-red-600 text-red-400 hover:text-white rounded transition" title="Eliminar">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-4 h-4">
                        <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                    </svg>
                </button>
            </div>
        `;

        tarjeta.querySelector('.btn-editar-prod').addEventListener('click', () => {
            prepararEdicion(producto);
        });

        listaAdminProductos.appendChild(tarjeta);
    });
}

function parsearArrayLimpio(valor) {
    if (!valor) return [];
    if (Array.isArray(valor)) {
        return valor.flatMap(item => {
            try {
                const parseado = JSON.parse(item);
                return Array.isArray(parseado) ? parseado : [parseado];
            } catch (e) {
                return item;
            }
        });
    }
    if (typeof valor === 'string') {
        try {
            const parseado = JSON.parse(valor);
            return Array.isArray(parseado) ? parseado : [parseado];
        } catch (e) {
            return valor.split(',').map(s => s.trim());
        }
    }
    return [];
}

function renderizarMiniaturasEdicion() {
    const previewContainer = document.getElementById('preview-container-multi');
    const placeholder = document.getElementById('upload-placeholder');
    if (!previewContainer) return;

    previewContainer.innerHTML = '';
    const imgs = imagenesActualesEnEdicion || [];

    if (imgs.length > 0) {
        if (placeholder) placeholder.classList.add('hidden');
        imgs.forEach((url, index) => {
            const wrapper = document.createElement('div');
            wrapper.className = 'relative inline-block group';
            wrapper.innerHTML = `
                <img src="${url}" class="w-16 h-20 object-cover rounded-lg border border-white/30 shadow-md">
                <button type="button" onclick="quitarImagenExistente(${index})" class="absolute -top-2 -right-2 bg-red-600 hover:bg-red-700 text-white rounded-full w-5 h-5 text-[10px] flex items-center justify-center font-bold shadow transition z-30">✕</button>
            `;
            previewContainer.appendChild(wrapper);
        });
    } else {
        if (placeholder) placeholder.classList.remove('hidden');
    }
}

window.quitarImagenExistente = function(index) {
    const cantidadServidorInicial = window.totalImagenesServidorInicial || 0;

    if (index >= cantidadServidorInicial) {
        // Es una imagen nueva agregada localmente, removemos su archivo real de la lista de subida
        const indiceArchivoNuevo = index - cantidadServidorInicial;
        if (window.archivosNuevosParaSubir) {
            window.archivosNuevosParaSubir.splice(indiceArchivoNuevo, 1);
        }
    }

    imagenesActualesEnEdicion.splice(index, 1);
    renderizarMiniaturasEdicion();
};

function prepararEdicion(producto) {
    idProductoEnEdicion = producto._id;
    
    const tituloAccion = document.getElementById('admin-titulo-accion');
    if (tituloAccion) tituloAccion.innerText = "Editando Prenda";

    const btnSubmit = document.getElementById('btn-submit-form');
    if (btnSubmit) {
        btnSubmit.innerText = "Actualizar Cambios";
        btnSubmit.className = "w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-4 rounded-xl text-xs uppercase tracking-widest transition-all shadow-md";
    }

    document.getElementById('nombre').value = producto.nombre || '';
    document.getElementById('precio').value = producto.precio || '';
    document.getElementById('categoria').value = producto.categoria || 'Remeras';
    document.getElementById('descripcion').value = producto.descripcion || '';
    document.getElementById('esDestacado').checked = Boolean(producto.esDestacado);

    const coloresLimpio = parsearArrayLimpio(producto.colores);
    const coloresUnicos = [];
    const nombresVistos = new Set();

    coloresLimpio.forEach(c => {
        let nombre = (typeof c === 'object' && c !== null && c.nombre) ? c.nombre : String(c).trim();
        let hex = (typeof c === 'object' && c !== null && c.hex) ? c.hex : (DICCIONARIO_COLORES[nombre.toLowerCase()] || '#ffffff');

        if (nombre && !nombresVistos.has(nombre.toLowerCase())) {
            nombresVistos.add(nombre.toLowerCase());
            coloresUnicos.push({ nombre, hex });
        }
    });

    coloresSeleccionados = coloresUnicos;
    renderizarColorTags();

    document.querySelectorAll('input[name="talles"]').forEach(cb => cb.checked = false);
    const tallesLimpio = parsearArrayLimpio(producto.talles);
    
    tallesLimpio.forEach(t => {
        const val = String(t).trim().toUpperCase();
        const cb = document.querySelector(`input[name="talles"][value="${val}"]`);
        if (cb) cb.checked = true;
    });

    const fileInput = document.getElementById('imagenFile');
    if (fileInput) fileInput.value = ""; 

    // Cargar las imágenes existentes del producto
    imagenesActualesEnEdicion = producto.imagenes && producto.imagenes.length > 0 
        ? [...producto.imagenes] 
        : (producto.imagen ? [producto.imagen] : []);

    window.totalImagenesServidorInicial = imagenesActualesEnEdicion.length;
    window.archivosNuevosParaSubir = [];

    renderizarMiniaturasEdicion();
}

// Guardar / Actualizar Producto
if (formProducto) {
    formProducto.addEventListener('submit', async (e) => {
        e.preventDefault();

        const inputNombreColor = document.getElementById('inputNombreColor');
        const primerCheckboxTalle = document.querySelector('input[name="talles"]');

        if (inputNombreColor) inputNombreColor.setCustomValidity('');
        if (primerCheckboxTalle) primerCheckboxTalle.setCustomValidity('');

        const listaNombresColores = [...new Set(coloresSeleccionados.map(c => c.nombre.trim()))];
        const tallesSeleccionados = Array.from(document.querySelectorAll('input[name="talles"]:checked'))
            .map(cb => cb.value.trim().toUpperCase());

        if (listaNombresColores.length === 0) {
            if (inputNombreColor) {
                inputNombreColor.setCustomValidity('Completa este campo.');
                inputNombreColor.reportValidity();
            }
            return;
        }

        if (tallesSeleccionados.length === 0) {
            if (primerCheckboxTalle) {
                primerCheckboxTalle.setCustomValidity('Selecciona al menos una opción.');
                primerCheckboxTalle.reportValidity();
            }
            return;
        }

        const formData = new FormData();
        formData.append('nombre', document.getElementById('nombre').value);
        formData.append('precio', document.getElementById('precio').value);
        formData.append('categoria', document.getElementById('categoria').value);
        formData.append('descripcion', document.getElementById('descripcion').value);
        formData.append('esDestacado', document.getElementById('esDestacado').checked);

        formData.append('colores', JSON.stringify(listaNombresColores));
        formData.append('talles', JSON.stringify(tallesSeleccionados));

        // Enviar las imágenes existentes que el usuario decidió conservar
        // (Filtramos para mandar solo las que sean URLs web, no los base64 locales)
        const urlsServidorAConservar = imagenesActualesEnEdicion.filter(url => url.startsWith('http'));
        formData.append('imagenesExistentes', JSON.stringify(urlsServidorAConservar));

        // Adjuntar nuevos archivos acumulados desde window.archivosNuevosParaSubir
        if (window.archivosNuevosParaSubir && window.archivosNuevosParaSubir.length > 0) {
            window.archivosNuevosParaSubir.forEach(file => {
                formData.append('imagenes', file);
            });
        }

        try {
            let urlFetch = API_URL;
            let metodo = 'POST';

            if (idProductoEnEdicion) {
                urlFetch = `${API_URL}/${idProductoEnEdicion}`;
                metodo = 'PUT';
            }

            const respuesta = await fetch(urlFetch, {
                method: metodo,
                body: formData
            });

            if (respuesta.ok) {
                const mensajeExito = idProductoEnEdicion 
                    ? '¡Prenda actualizada correctamente!' 
                    : '¡Nueva prenda subida al drop!';
                
                mostrarNotificacion(mensajeExito, 'exito');
                
                resetearFormulario();
                obtenerProductosAdmin();
            } else {
                const errData = await respuesta.json().catch(() => ({}));
                mostrarNotificacion(errData.message || 'Error en el servidor al intentar procesar la prenda.', 'error');
            }
        } catch (error) {
            console.error('❌ Error en el envío:', error);
            mostrarNotificacion('Ocurrió un error al procesar el formulario', 'error');
        }
    });
}

// Eliminar Prenda
async function eliminarProducto(id) {
    if (!confirm('¿Seguro que querés quitar esta prenda del catálogo?')) return;

    try {
        const respuesta = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (respuesta.ok) {
            mostrarNotificacion('Prenda eliminada correctamente.', 'exito');
            obtenerProductosAdmin();
        } else {
            mostrarNotificacion('No se pudo eliminar la prenda.', 'error');
        }
    } catch (error) {
        console.error('❌ Error al eliminar:', error);
        mostrarNotificacion('Error de conexión al eliminar.', 'error');
    }
}

function resetearFormulario() {
    idProductoEnEdicion = null;
    if (formProducto) formProducto.reset();
    
    coloresSeleccionados = [];
    imagenesActualesEnEdicion = [];
    window.archivosNuevosParaSubir = [];
    window.totalImagenesServidorInicial = 0;
    
    renderizarColorTags();
    document.querySelectorAll('input[name="talles"]').forEach(cb => cb.checked = false);

    const tituloAccion = document.getElementById('admin-titulo-accion');
    if (tituloAccion) tituloAccion.innerText = "Formulario de Producto";

    const btnSubmit = document.getElementById('btn-submit-form');
    if (btnSubmit) {
        btnSubmit.innerText = "Guardar Producto";
        btnSubmit.className = "w-full bg-brandPrimary hover:bg-purple-700 text-white font-bold py-4 rounded-xl text-xs uppercase tracking-widest transition-all shadow-md";
    }
    
    const input = document.getElementById('imagenFile');
    const placeholder = document.getElementById('upload-placeholder');
    const previewContainer = document.getElementById('preview-container-multi');
    if (input) input.value = "";
    if (previewContainer) previewContainer.innerHTML = '';
    if (placeholder) placeholder.classList.remove('hidden');
}

// ==========================================
// 3. GESTIÓN DE ÓRDENES Y MÉTRICAS
// ==========================================

async function obtenerOrdenesAdmin() {
    const contenedor = document.getElementById('lista-admin-ordenes');

    try {
        const respuesta = await fetch(API_ORDENES_URL);
        const ordenes = await respuesta.json();

        window.ordenesGlobal = ordenes;

        if (contenedor) renderizarOrdenesAdmin(ordenes);
        actualizarMetricas(ordenes);
    } catch (error) {
        console.error('❌ Error al obtener órdenes:', error);
        if (contenedor) {
            contenedor.innerHTML = `<p class="text-red-400 text-xs py-4">Error al cargar la lista de pedidos.</p>`;
        }
    }
}

function renderizarOrdenesAdmin(ordenes) {
    const contenedor = document.getElementById('lista-admin-ordenes');
    if (!contenedor) return;
    contenedor.innerHTML = '';

    if (ordenes.length === 0) {
        contenedor.innerHTML = `<div class="bg-black/10 border border-white/10 p-8 text-center rounded-xl text-gray-400 text-xs">No hay pedidos registrados por el momento.</div>`;
        return;
    }

    ordenes.forEach(orden => {
        const tarjeta = document.createElement('div');
        tarjeta.className = 'bg-black/10 border border-white/10 p-6 rounded-xl space-y-4';
        
        const prendasHTML = (orden.productos || []).map(p => `
            <div class="flex justify-between items-center text-xs py-1 border-b border-white/5">
                <span class="text-gray-300 font-medium">${p.cantidad || 1}x ${p.nombre} ${p.talle ? `(Talle: ${p.talle})` : ''} ${p.color ? `(Color: ${p.color})` : ''}</span>
                <span class="text-gray-400">$${((p.precio || 0) * (p.cantidad || 1)).toLocaleString('es-AR')}</span>
            </div>
        `).join('');

        let badgeColor = 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
        if (orden.estado === 'Preparando') badgeColor = 'bg-blue-500/20 text-blue-300 border-blue-500/30';
        if (orden.estado === 'Enviado') badgeColor = 'bg-purple-500/20 text-purple-300 border-purple-500/30';
        if (orden.estado === 'Entregado') badgeColor = 'bg-green-500/20 text-green-300 border-green-500/30';

        const fechaFormateada = orden.fecha 
            ? new Date(orden.fecha).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })
            : 'Sin fecha';

        const cliente = orden.cliente || {};

        tarjeta.innerHTML = `
            <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                    <div class="flex items-center space-x-3">
                        <h3 class="text-sm font-bold text-white uppercase">${cliente.nombre || 'Cliente Anónimo'}</h3>
                        <span class="text-[10px] px-2 py-0.5 rounded border uppercase tracking-wider font-semibold ${badgeColor}">${orden.estado || 'Pendiente'}</span>
                    </div>
                    <p class="text-xs text-gray-400 mt-1">📍 ${cliente.direccion || 'N/A'} | 📞 ${cliente.telefono || 'N/A'} | ✉️ ${cliente.email || 'N/A'}</p>
                    <p class="text-[10px] text-gray-500 mt-0.5">Fecha: ${fechaFormateada}</p>
                </div>

                <div class="flex items-center space-x-3">
                    <div class="flex items-center space-x-2">
                        <label class="text-xs text-gray-400 uppercase">Estado:</label>
                        <select onchange="cambiarEstadoOrden('${orden._id}', this.value)" class="bg-brandDark border border-white/20 text-xs text-white rounded p-2 focus:outline-none focus:border-brandPrimary">
                            <option value="Pendiente" ${orden.estado === 'Pendiente' ? 'selected' : ''}>Pendiente</option>
                            <option value="Preparando" ${orden.estado === 'Preparando' ? 'selected' : ''}>Preparando</option>
                            <option value="Enviado" ${orden.estado === 'Enviado' ? 'selected' : ''}>Enviado</option>
                            <option value="Entregado" ${orden.estado === 'Entregado' ? 'selected' : ''}>Entregado</option>
                        </select>
                    </div>
                    
                    <button onclick="window.eliminarPedido('${orden._id}')" class="p-2 bg-red-500/10 hover:bg-red-600 text-red-400 hover:text-white rounded transition text-xs font-bold uppercase tracking-wider" title="Borrar Pedido">
                        🗑️
                    </button>
                </div>
            </div>

            <div>
                <h4 class="text-[10px] uppercase tracking-widest text-purple-300 font-bold mb-2">Detalle de la Compra</h4>
                <div class="bg-brandDark/40 p-3 rounded-lg">
                    ${prendasHTML}
                    <div class="flex justify-between items-center text-xs font-bold text-white pt-2 mt-2 border-t border-white/10">
                        <span>TOTAL PAGADO</span>
                        <span class="text-purple-300 text-sm">$${(orden.total || 0).toLocaleString('es-AR')}</span>
                    </div>
                </div>
            </div>
        `;

        contenedor.appendChild(tarjeta);
    });
}

async function cambiarEstadoOrden(id, nuevoEstado) {
    try {
        const respuesta = await fetch(`${API_ORDENES_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ estado: nuevoEstado })
        });

        if (respuesta.ok) {
            mostrarNotificacion('Estado del pedido actualizado', 'exito');
            obtenerOrdenesAdmin();
        } else {
            mostrarNotificacion('No se pudo actualizar el estado', 'error');
        }
    } catch (error) {
        console.error('❌ Error al actualizar estado:', error);
        mostrarNotificacion('Error de conexión', 'error');
    }
}

function actualizarMetricas(ordenes) {
    const totalDineroEl = document.getElementById('total-dinero');
    const cantidadOrdenesEl = document.getElementById('cantidad-ordenes');
    const contenedorGrafico = document.getElementById('grafico-ventas-meses');

    if (totalDineroEl && cantidadOrdenesEl) {
        const sumaTotal = ordenes.reduce((acc, orden) => acc + (orden.total || 0), 0);
        totalDineroEl.innerText = `$${sumaTotal.toLocaleString('es-AR')}`;
        cantidadOrdenesEl.innerText = ordenes.length;
    }

    if (!contenedorGrafico) return;
    contenedorGrafico.innerHTML = '';

    if (ordenes.length === 0) {
        contenedorGrafico.innerHTML = '<p class="text-gray-500 text-xs m-auto">No hay datos suficientes para graficar</p>';
        return;
    }

    const ventasPorMes = {};
    const nombresMeses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];

    ordenes.forEach(orden => {
        if (!orden.fecha) return;
        const fechaOrden = new Date(orden.fecha);
        const mesIndex = fechaOrden.getMonth();
        const mesNombre = nombresMeses[mesIndex];
        const anio = fechaOrden.getFullYear();
        
        const claveOrden = `${anio}-${String(mesIndex).padStart(2, '0')}`;
        const etiquetaMes = `${mesNombre} ${anio}`;

        if (!ventasPorMes[claveOrden]) {
            ventasPorMes[claveOrden] = { etiqueta: etiquetaMes, total: 0 };
        }
        ventasPorMes[claveOrden].total += (orden.total || 0);
    });

    const mesesOrdenados = Object.keys(ventasPorMes).sort();
    const maxVenta = Math.max(...mesesOrdenados.map(k => ventasPorMes[k].total), 1);

    mesesOrdenados.forEach(clave => {
        const datos = ventasPorMes[clave];
        const porcentajeAltura = Math.max((datos.total / maxVenta) * 100, 20); 

        const barraColumna = document.createElement('div');
        barraColumna.className = 'flex flex-col items-center h-full justify-end flex-1 max-w-[120px] gap-2 group cursor-pointer';
        
        barraColumna.innerHTML = `
            <span class="text-xs text-purple-300 font-extrabold opacity-0 group-hover:opacity-100 transition-all duration-300 transform -translate-y-1">
                $${datos.total.toLocaleString('es-AR')}
            </span>
            <div class="w-full max-w-[80px] bg-gradient-to-t from-purple-900 via-purple-600 to-purple-400 rounded-t-2xl transition-all duration-500 shadow-[0_0_20px_rgba(168,85,247,0.4)] group-hover:shadow-[0_0_35px_rgba(168,85,247,0.8)] group-hover:scale-105" 
                 style="height: ${porcentajeAltura}%;">
            </div>
            <span class="text-xs text-gray-300 font-bold uppercase tracking-wider mt-2 group-hover:text-white transition-colors">
                ${datos.etiqueta}
            </span>
        `;
        contenedorGrafico.appendChild(barraColumna);
    });
}

// ==========================================
// 4. INICIALIZACIÓN DE LA PÁGINA Y PREVISUALIZACIÓN MULTI-IMAGEN
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    obtenerProductosAdmin();
    obtenerOrdenesAdmin();

    const colorPicker = document.getElementById('colorPicker');
    if (colorPicker) {
        colorPicker.addEventListener('input', () => {
            colorPicker.dataset.modificado = "true";
        });
    }

    const inputNombreColor = document.getElementById('inputNombreColor');
    if (inputNombreColor) {
        inputNombreColor.addEventListener('input', () => {
            inputNombreColor.setCustomValidity('');
        });
    }

    document.addEventListener('change', (e) => {
        if (e.target && e.target.name === 'talles') {
            const primerCheckbox = document.querySelector('input[name="talles"]');
            if (primerCheckbox) primerCheckbox.setCustomValidity('');
        }
    });

    // Previsualización dinámica unificada de imágenes existentes y nuevas
    const inputFiles = document.getElementById('imagenFile');
    if (inputFiles) {
        inputFiles.addEventListener('change', (e) => {
            const archivos = Array.from(e.target.files);
            if (archivos.length === 0) return;

            archivos.forEach(file => {
                const reader = new FileReader();
                reader.onload = function(event) {
                    if (!window.archivosNuevosParaSubir) window.archivosNuevosParaSubir = [];
                    window.archivosNuevosParaSubir.push(file);
                    
                    imagenesActualesEnEdicion.push(event.target.result);
                    renderizarMiniaturasEdicion();
                }
                reader.readAsDataURL(file);
            });

            inputFiles.value = '';
        });
    }
});

// ==========================================
// 5. ELIMINAR Y EXPORTAR ÓRDENES
// ==========================================

async function eliminarPedido(id) {
    if (!confirm('¿Estás seguro de que deseas eliminar este pedido?')) return;

    try {
        const respuesta = await fetch(`${API_ORDENES_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!respuesta.ok) throw new Error('No se pudo eliminar el pedido');

        mostrarNotificacion('Pedido eliminado con éxito', 'exito');
        obtenerOrdenesAdmin();
    } catch (error) {
        console.error('❌ Error al eliminar orden:', error);
        mostrarNotificacion('Hubo un error al eliminar el pedido.', 'error');
    }
}

window.eliminarPedido = eliminarPedido;

window.exportarExcel = function() {
    if (!window.ordenesGlobal || window.ordenesGlobal.length === 0) {
        return alert('No hay datos de órdenes para exportar.');
    }

    let csvContent = "\uFEFFID Orden;Cliente;Email;Telefono;Total;Estado;Fecha\n";

    window.ordenesGlobal.forEach(orden => {
        const clienteNombre = orden.cliente?.nombre || 'N/A';
        const clienteEmail = orden.cliente?.email || 'N/A';
        const clienteTel = orden.cliente?.telefono || 'N/A';
        const total = orden.total || 0;
        const estado = orden.estado || 'Pendiente';
        const fecha = new Date(orden.fecha || Date.now()).toLocaleDateString('es-AR');

        csvContent += `"${orden._id}";"${clienteNombre}";"${clienteEmail}";"${clienteTel}";"${total}";"${estado}";"${fecha}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    
    link.setAttribute("href", url);
    link.setAttribute("download", `Reporte_Ventas_Kuzmo_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};