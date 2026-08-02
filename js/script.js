let carrito = JSON.parse(localStorage.getItem('carritoVerdia')) || [];

document.addEventListener('DOMContentLoaded', () => {
    // Ahora busca el ID específico, ignorando la página de cuidados
    if (document.getElementById('contenedor-plantas')) {
        cargarProductosDesdeJSON();
    } else {
        asignarEventosBotones();
    }

    pintarCarrito();

    if (document.getElementById('lista-checkout')) {
        pintarCheckout();
        const btnContinuar = document.querySelector('.boton-negro');
        if (btnContinuar) {
            btnContinuar.addEventListener('click', finalizarCompra);
        }
    }
});

async function cargarProductosDesdeJSON() {
    try {
        const rutaJSON = window.location.pathname.includes('html') ? '../productos.json' : './productos.json';
        const respuesta = await fetch(rutaJSON);
        const productos = await respuesta.json();
        
        // Apuntamos al ID
        const contenedor = document.getElementById('contenedor-plantas');
        contenedor.innerHTML = '';
        
        productos.forEach(producto => {
            const card = document.createElement('div');
            card.className = 'card';
            const rutaImg = window.location.pathname.includes('html') ? '../img/' : './img/';
            
            card.innerHTML = `
                <img src="${rutaImg}${producto.imagen}" alt="Planta ${producto.titulo} en maceta">
                <div class="info">
                    <h3>${producto.titulo}</h3>
                    <p class="precio">$${producto.precio.toFixed(2)}</p>
                    <div class="card-footer">
                        <button class="btn-add">Añadir al carrito</button>
                    </div>
                </div>
            `;
            contenedor.appendChild(card);
        });
        
        asignarEventosBotones();
    } catch (error) {
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Hubo un problema al cargar el catálogo. Asegurate de estar usando Live Server.'
        });
    }
}

function asignarEventosBotones() {
    const botones = document.querySelectorAll('.btn-add');
    botones.forEach(boton => {
        boton.addEventListener('click', AgregarAlCarrito);
    });
}

function AgregarAlCarrito(evento) {
    const botonClick = evento.target;
    const tarjeta = botonClick.closest('.card');
    const titulo = tarjeta.querySelector('h3').textContent;
    const precio = tarjeta.querySelector('.precio').textContent;
    const imagen = tarjeta.querySelector('img').src;

    const producto = {
        titulo: titulo,
        precio: precio,
        imagen: imagen,
        cantidad: 1
    };

    const existe = carrito.some(item => item.titulo === producto.titulo);

    if (existe) {
        carrito = carrito.map(item => {
            if (item.titulo === producto.titulo) {
                item.cantidad++;
            }
            return item;
        });
    } else {
        carrito.push(producto);
    }
    
    guardarYActualizar();

    Swal.fire({
        title: '¡Agregado!',
        text: `${producto.titulo} se agregó al carrito.`,
        icon: 'success',
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 1500
    });
}

function eliminarDelCarrito(titulo) {
    carrito = carrito.filter(item => item.titulo !== titulo);
    guardarYActualizar();
}

function guardarYActualizar() {
    localStorage.setItem('carritoVerdia', JSON.stringify(carrito));
    pintarCarrito();
    if (document.getElementById('lista-checkout')) {
        pintarCheckout();
    }
}

function pintarCarrito() {
    const contenedorCarrito = document.querySelector('.offcanvas-body');
    
    if (!contenedorCarrito) return;
    
    contenedorCarrito.innerHTML = '';
    
    let total = 0;

    if (carrito.length === 0) {
        contenedorCarrito.innerHTML = '<p>Tu carrito está vacío.</p>';
        return;
    }

    carrito.forEach(producto => {
        const precioNumero = parseFloat(producto.precio.replace('$', ''));
        total += precioNumero * producto.cantidad;

        const contenidoProducto = `
            <div class="d-flex align-items-center mb-3 border-bottom pb-2">
                <img src="${producto.imagen}" class="carrito-img me-3 rounded">
                <div class="flex-grow-1">
                    <h6 class="mb-0 carrito-titulo">${producto.titulo}</h6>
                    <small class="text-muted">Cant: ${producto.cantidad} | ${producto.precio}</small>
                </div>
                <button class="btn btn-sm btn-outline-danger ms-2" onclick="eliminarDelCarrito('${producto.titulo}')">❌</button>
            </div>
        `;
        contenedorCarrito.innerHTML += contenidoProducto;
    });

    const linkCompra = window.location.pathname.includes('/html/') ? './compra.html' : './html/compra.html';

    contenedorCarrito.innerHTML += `
        <div class="mt-4 text-end">
            <h4>Total: <span class="carrito-total-precio">$${total.toFixed(2)}</span></h4>
            <button onclick="window.location.href='${linkCompra}'" class="btn text-white w-100 mt-2 rounded-pill fw-bold carrito-btn-comprar">INICIAR COMPRA</button>
        </div>
    `;
}

function pintarCheckout() {
    const contenedorLista = document.getElementById('lista-checkout');
    const cajaSubtotal = document.getElementById('subtotal-checkout');
    const cajaTotal = document.getElementById('total-checkout');
    
    if (!contenedorLista) return;

    contenedorLista.innerHTML = '';
    let total = 0;

    if (carrito.length === 0) {
        contenedorLista.innerHTML = '<p>No hay productos.</p>';
        cajaSubtotal.textContent = '$0.00';
        cajaTotal.textContent = '$0.00';
        return;
    }

    carrito.forEach(producto => {
        const precioNumero = parseFloat(producto.precio.replace('$', ''));
        const sumaProducto = precioNumero * producto.cantidad;
        total += sumaProducto;

        contenedorLista.innerHTML += `
            <div class="producto-resumen">
                <img src="${producto.imagen}">
                <div>
                    <p class="texto-producto">${producto.titulo} x ${producto.cantidad}</p>
                    <p class="precio-producto">$${sumaProducto.toFixed(2)}</p>
                </div>
            </div>
        `;
    });

    cajaSubtotal.textContent = `$${total.toFixed(2)}`;
    cajaTotal.textContent = `$${total.toFixed(2)}`;
}

function finalizarCompra() {

    Swal.fire({
        icon: 'success',
        title: '¡Gracias por tu compra!',
        text: 'Tu pedido fue procesado con éxito. Te enviaremos un email con los detalles.',
        confirmButtonColor: '#519362'
    }).then(() => {
        carrito = [];
        guardarYActualizar();
        const linkVolver = window.location.pathname.includes('html') ? '../index.html' : './index.html';
        window.location.href = linkVolver;
    });
}