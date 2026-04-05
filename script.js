/* ========================================
   PIZZERÍA NAPOLI - SCRIPT JS
   Landing page para Pizzería
   Carrito funcional + WhatsApp
======================================== */

// ============ ESTADO DEL CARRITO ============
const carrito = [];

// ============ ELEMENTOS DEL DOM ============
const btnCarrito = document.getElementById('btnCarrito');
const carritoModal = document.getElementById('carritoModal');
const cerrarCarrito = document.getElementById('cerrarCarrito');
const carritoContador = document.getElementById('carritoContador');
const carritoItems = document.getElementById('carritoItems');
const carritoTotal = document.getElementById('carritoTotal');
const btnEnviarPedido = document.getElementById('btnEnviarPedido');

// ============ MENÚ MÓVIL ============
/**
 * Toggle del menú de navegación en móvil
 */
function manejarMenuMovil() {
    const botonMenu = document.getElementById('menuMovil');
    const menuNavegacion = document.querySelector('.menu-navegacion');
    
    if (!botonMenu || !menuNavegacion) return;
    
    botonMenu.addEventListener('click', () => {
        botonMenu.classList.toggle('menu-abierto');
        menuNavegacion.classList.toggle('menu-activo');
    });
}

// ============ CATEGORÍAS DEL MENÚ ============
/**
 * Cambia entre categorías del menú
 */
function manejarCategorias() {
    const botonesCategoria = document.querySelectorAll('.categoria-btn');
    const gridsMenu = document.querySelectorAll('.menu-grid');
    
    botonesCategoria.forEach(boton => {
        boton.addEventListener('click', () => {
            const categoria = boton.dataset.categoria;
            
            // Actualizar botones activos
            botonesCategoria.forEach(btn => btn.classList.remove('activa'));
            boton.classList.add('activa');
            
            // Mostrar/ocultar grids
            gridsMenu.forEach(grid => {
                grid.classList.remove('active');
                if (grid.id === categoria) {
                    grid.classList.add('active');
                }
            });
        });
    });
}

// ============ CARRITO ============
/**
 * Agrega o quita productos del carrito
 */
function manejarCarrito() {
    // Botones de cantidad en el menú
    const botonesMenos = document.querySelectorAll('.btn-cantidad.menos');
    const botonesMas = document.querySelectorAll('.btn-cantidad.mas');
    
    botonesMas.forEach(boton => {
        boton.addEventListener('click', (e) => {
            const menuItem = e.target.closest('.menu-item');
            const nombre = menuItem.dataset.nombre;
            const precio = parseInt(menuItem.dataset.precio);
            const cantidadSpan = menuItem.querySelector('.cantidad');
            let cantidad = parseInt(cantidadSpan.textContent);
            
            cantidad++;
            cantidadSpan.textContent = cantidad;
            
            agregarAlCarrito(nombre, precio);
        });
    });
    
    botonesMenos.forEach(boton => {
        boton.addEventListener('click', (e) => {
            const menuItem = e.target.closest('.menu-item');
            const nombre = menuItem.dataset.nombre;
            const cantidadSpan = menuItem.querySelector('.cantidad');
            let cantidad = parseInt(cantidadSpan.textContent);
            
            if (cantidad > 0) {
                cantidad--;
                cantidadSpan.textContent = cantidad;
                quitarDelCarrito(nombre);
            }
        });
    });
}

/**
 * Agrega un producto al carrito
 */
function agregarAlCarrito(nombre, precio) {
    const productoExistente = carrito.find(item => item.nombre === nombre);
    
    if (productoExistente) {
        productoExistente.cantidad++;
    } else {
        carrito.push({ nombre, precio, cantidad: 1 });
    }
    
    actualizarCarrito();
}

/**
 * Quita una unidad del producto del carrito
 */
function quitarDelCarrito(nombre) {
    const producto = carrito.find(item => item.nombre === nombre);
    
    if (producto) {
        producto.cantidad--;
        if (producto.cantidad <= 0) {
            const index = carrito.indexOf(producto);
            carrito.splice(index, 1);
        }
    }
    
    actualizarCarrito();
}

/**
 * Actualiza la visualización del carrito
 */
function actualizarCarrito() {
    // Actualizar contador
    const totalItems = carrito.reduce((sum, item) => sum + item.cantidad, 0);
    carritoContador.textContent = totalItems;
    
    // Actualizar lista de items
    if (carrito.length === 0) {
        carritoItems.innerHTML = '<p class="carrito-vacio">Tu pedido está vacío. ¡Agregá algo rico!</p>';
    } else {
        carritoItems.innerHTML = carrito.map(item => `
            <div class="carrito-item">
                <div class="carrito-item-info">
                    <h4>${item.nombre}</h4>
                    <p>$${(item.precio * item.cantidad).toLocaleString('es-AR')}</p>
                </div>
                <div class="carrito-item-cantidad">
                    <button class="menos" data-nombre="${item.nombre}">−</button>
                    <span>${item.cantidad}</span>
                    <button class="mas" data-nombre="${item.nombre}">+</button>
                </div>
            </div>
        `).join('');
        
        // Agregar event listeners a los botones del carrito
        carritoItems.querySelectorAll('.menos').forEach(boton => {
            boton.addEventListener('click', () => {
                const nombre = boton.dataset.nombre;
                quitarDelCarrito(nombre);
                
                // Actualizar cantidad en el menú
                const menuItem = document.querySelector(`.menu-item[data-nombre="${nombre}"]`);
                if (menuItem) {
                    const cantidadSpan = menuItem.querySelector('.cantidad');
                    cantidadSpan.textContent = carrito.find(item => item.nombre === nombre)?.cantidad || 0;
                }
            });
        });
        
        carritoItems.querySelectorAll('.mas').forEach(boton => {
            boton.addEventListener('click', () => {
                const nombre = boton.dataset.nombre;
                const item = carrito.find(item => item.nombre === nombre);
                if (item) {
                    item.cantidad++;
                    actualizarCarrito();
                    
                    // Actualizar cantidad en el menú
                    const menuItem = document.querySelector(`.menu-item[data-nombre="${nombre}"]`);
                    if (menuItem) {
                        const cantidadSpan = menuItem.querySelector('.cantidad');
                        cantidadSpan.textContent = item.cantidad;
                    }
                }
            });
        });
    }
    
    // Actualizar total
    const total = carrito.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    carritoTotal.textContent = `$${total.toLocaleString('es-AR')}`;
}

/**
 * Abre/cierra el modal del carrito
 */
function abrirCarrito() {
    carritoModal.classList.add('abierto');
    document.body.style.overflow = 'hidden';
}

function cerrarCarritoModal() {
    carritoModal.classList.remove('abierto');
    document.body.style.overflow = '';
}

// ============ ENVIAR PEDIDO POR WHATSAPP ============
/**
 * Genera el mensaje de WhatsApp y lo envía
 */
function enviarPedidoWhatsApp() {
    if (carrito.length === 0) {
        alert('¡Tu pedido está vacío! Agregá productos antes de enviar.');
        return;
    }
    
    const nombre = document.getElementById('clienteNombre').value.trim();
    const telefono = document.getElementById('clienteTelefono').value.trim();
    const direccion = document.getElementById('clienteDireccion').value.trim();
    const metodoEntrega = document.getElementById('metodoEntrega').value;
    
    if (!nombre || !telefono) {
        alert('Por favor completá tu nombre y teléfono.');
        return;
    }
    
    // Generar mensaje
    let mensaje = `🍕 *PEDIDO - PIZZERÍA NAPOLI*\n\n`;
    mensaje += `👤 *Nombre:* ${nombre}\n`;
    mensaje += `📱 *Teléfono:* ${telefono}\n`;
    
    if (metodoEntrega === 'delivery') {
        if (!direccion) {
            alert('Por favor completá la dirección de entrega.');
            return;
        }
        mensaje += `🚚 *Entrega:* Delivery\n`;
        mensaje += `📍 *Dirección:* ${direccion}\n`;
    } else {
        mensaje += `🏪 *Entrega:* Retiro por el local\n`;
    }
    
    mensaje += `\n📋 *TU PEDIDO:*\n`;
    mensaje += `${'─'.repeat(25)}\n`;
    
    let total = 0;
    carrito.forEach(item => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;
        mensaje += `• ${item.nombre} x${item.cantidad} = $${subtotal.toLocaleString('es-AR')}\n`;
    });
    
    mensaje += `${'─'.repeat(25)}\n`;
    
    // Agregar costo de delivery si corresponde
    const costoDelivery = metodoEntrega === 'delivery' ? 500 : 0;
    const totalFinal = total + costoDelivery;
    
    mensaje += `Subtotal: $${total.toLocaleString('es-AR')}\n`;
    if (costoDelivery > 0) {
        mensaje += `Delivery: $${costoDelivery.toLocaleString('es-AR')}\n`;
    }
    mensaje += `*TOTAL: $${totalFinal.toLocaleString('es-AR')}*\n`;
    
    mensaje += `\n¡Gracias por tu pedido! 🙏`;
    
    // Codificar mensaje para URL
    const mensajeEncoded = encodeURIComponent(mensaje);
    
    // Abrir WhatsApp
    window.open(`https://wa.me/5491112345678?text=${mensajeEncoded}`, '_blank');
}

// ============ SCROLL SUAVE ============
/**
 * Scroll suave para los enlaces internos
 */
function manejarScrollSuave() {
    const enlacesNavegacion = document.querySelectorAll('a[href^="#"]');
    
    enlacesNavegacion.forEach(enlace => {
        enlace.addEventListener('click', (evento) => {
            const href = enlace.getAttribute('href');
            
            if (href === '#' || href === '') return;
            
            const elementoObjetivo = document.querySelector(href);
            
            if (elementoObjetivo) {
                evento.preventDefault();
                
                const alturaHeader = document.querySelector('.encabezado').offsetHeight;
                const posicionElemento = elementoObjetivo.offsetTop - alturaHeader;
                
                window.scrollTo({
                    top: posicionElemento,
                    behavior: 'smooth'
                });
                
                // Cerrar menú móvil si está abierto
                const menuNavegacion = document.querySelector('.menu-navegacion');
                const botonMenu = document.getElementById('menuMovil');
                if (menuNavegacion && menuNavegacion.classList.contains('menu-activo')) {
                    menuNavegacion.classList.remove('menu-activo');
                    botonMenu.classList.remove('menu-abierto');
                }
            }
        });
    });
}

// ============ HEADER AL HACER SCROLL ============
/**
 * Efecto en el header al hacer scroll
 */
function manejarHeaderScroll() {
    const encabezado = document.querySelector('.encabezado');
    
    if (!encabezado) return;
    
    window.addEventListener('scroll', () => {
        if (window.pageYOffset > 50) {
            encabezado.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.1)';
        } else {
            encabezado.style.boxShadow = 'none';
        }
    });
}

// ============ INICIALIZACIÓN ============
/**
 * Inicializa todas las funciones cuando el DOM está listo
 */
function inicializarPagina() {
    manejarMenuMovil();
    manejarCategorias();
    manejarCarrito();
    manejarScrollSuave();
    manejarHeaderScroll();
    
    // Event listeners del carrito
    if (btnCarrito) {
        btnCarrito.addEventListener('click', abrirCarrito);
    }
    
    if (cerrarCarrito) {
        cerrarCarrito.addEventListener('click', cerrarCarritoModal);
    }
    
    // Cerrar carrito al hacer click fuera
    if (carritoModal) {
        carritoModal.addEventListener('click', (e) => {
            if (e.target === carritoModal) {
                cerrarCarritoModal();
            }
        });
    }
    
    // Enviar pedido
    if (btnEnviarPedido) {
        btnEnviarPedido.addEventListener('click', enviarPedidoWhatsApp);
    }
    
    console.log('Pizzería Napoli - Landing cargada correctamente 🍕');
}

// Ejecutar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicializarPagina);
} else {
    inicializarPagina();
}
