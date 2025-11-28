document.addEventListener("DOMContentLoaded", () => {
  
    // ==========================================
    // 1. REFERENCIAS AL DOM
    // ==========================================
    const pedidosTableBody = document.getElementById("pedidosTableBody");
    const clientesTableBody = document.getElementById("clientesTableBody");
    const selectClienteEnPedido = document.getElementById("pedidoCliente");
    
    // Formularios
    const clienteForm = document.getElementById("clienteForm");
    const pedidoForm = document.getElementById("pedidoForm");
    const pedidoFormError = document.getElementById("pedidoFormError");
    const clienteFormError = document.getElementById("clienteFormError");

    // --- CORRECCIÓN DE MODALES ---
    // Solo inicializamos los modales que REALMENTE existen en el HTML
    const elClienteModal = document.getElementById("clienteModal");
    const clienteModal = elClienteModal ? new bootstrap.Modal(elClienteModal) : null;

    const elDetalleModal = document.getElementById("pedidoDetalleModal");
    const detalleModal = elDetalleModal ? new bootstrap.Modal(elDetalleModal) : null;

    // Elementos POS (Punto de Venta)
    const checkVentaInmediata = document.getElementById("checkVentaInmediata");
    const datosClienteContainer = document.getElementById("datosClienteContainer"); 
    const inputFechaEntrega = document.getElementById("pedidoFechaEntrega");
    
    // Carrito
    const productoBusqueda = document.getElementById("productoBusqueda");
    const productoSugerencias = document.getElementById("productoSugerencias");
    const pedidoProductosLista = document.getElementById("pedidoProductosLista");
    const pedidoTotalEl = document.getElementById("pedidoTotal");
    
    // Detalle Modal Elementos
    const detallePedidoID = document.getElementById("detallePedidoID");
    const detalleClienteNombre = document.getElementById("detalleClienteNombre");
    const detalleFechaEntrega = document.getElementById("detalleFechaEntrega");
    const detalleProductosLista = document.getElementById("detalleProductosLista");
    const detalleTotal = document.getElementById("detalleTotal");
    const detalleEstadoSelect = document.getElementById("detalleEstadoSelect");
    const estadoForm = document.getElementById("estadoForm");
    const estadoPedidoID_hidden = document.getElementById("estadoPedidoID_hidden");

    let listaProductosInventario = [];
    let carrito = [];
    let idPublicoGeneral = null;

    // ==========================================
    // 2. INICIALIZACIÓN
    // ==========================================
    async function init() {
        await loadClientes();
        await loadProductosInventario();
        loadPedidos();
        
        // Configurar estado inicial del switch de venta inmediata
        if(checkVentaInmediata) {
            // Por defecto activado (Venta rápida)
            checkVentaInmediata.checked = true; 
            toggleModoVenta();
        }
    }

    // ==========================================
    // 3. LÓGICA DE VENTA INMEDIATA (SWITCH)
    // ==========================================
    function toggleModoVenta() {
        const esInmediata = checkVentaInmediata.checked;
        if (esInmediata) {
            // Ocultar selector de cliente
            if(datosClienteContainer) datosClienteContainer.style.display = "none";
            selectClienteEnPedido.removeAttribute("required");
            inputFechaEntrega.removeAttribute("required");
        } else {
            // Mostrar selector de cliente
            if(datosClienteContainer) datosClienteContainer.style.display = "block";
            selectClienteEnPedido.setAttribute("required", "true");
            inputFechaEntrega.setAttribute("required", "true");
        }
    }
    
    if(checkVentaInmediata) {
        checkVentaInmediata.addEventListener("change", toggleModoVenta);
    }

    // ==========================================
    // 4. CARGAR DATOS (CLIENTES / PRODUCTOS)
    // ==========================================
    async function loadClientes() {
        try {
            const res = await fetch("api/get_clientes.php");
            const json = await res.json();
            clientesTableBody.innerHTML = "";
            selectClienteEnPedido.innerHTML = '<option value="">Seleccionar Cliente...</option>';
            
            if (json.success) {
                json.data.forEach(c => {
                    // Llenar tabla de clientes
                    clientesTableBody.innerHTML += `
                        <tr>
                            <td>${c.idCliente}</td>
                            <td>${c.nombre}</td>
                            <td>${c.telefono}</td>
                            <td><button class="btn btn-sm btn-info">Editar</button></td>
                        </tr>`;
                    
                    // Llenar Select del POS
                    selectClienteEnPedido.innerHTML += `<option value="${c.idCliente}">${c.nombre}</option>`;
                    
                    // Buscar ID de Público General
                    if (c.nombre.toLowerCase().includes("público en general") || c.nombre.toLowerCase().includes("publico en general")) {
                        idPublicoGeneral = c.idCliente;
                    }
                });
            }
        } catch (e) { console.error("Error clientes:", e); }
    }

    async function loadProductosInventario() {
        try {
            const res = await fetch("api/get_productos_activos.php");
            const json = await res.json();
            if (json.success) listaProductosInventario = json.data;
        } catch (e) { console.error("Error productos:", e); }
    }

    // ==========================================
    // 5. LÓGICA DEL CARRITO
    // ==========================================
    productoBusqueda.addEventListener("input", () => {
        productoSugerencias.innerHTML = "";
        const txt = productoBusqueda.value.toLowerCase();
        
        if(txt.length < 2) return;

        const results = listaProductosInventario.filter(p => p.nombre.toLowerCase().includes(txt)).slice(0, 5);
        
        results.forEach(p => {
            productoSugerencias.innerHTML += `
            <a href="#" class="list-group-item list-group-item-action" data-id="${p.idInventario}">
                <strong>${p.nombre}</strong> - $${p.precio} (Disp: ${p.cantidadDisponible})
            </a>`;
        });
    });

    productoSugerencias.addEventListener("click", (e) => {
        e.preventDefault();
        const item = e.target.closest(".list-group-item-action");
        if(!item) return;
        
        const id = item.dataset.id;
        const prod = listaProductosInventario.find(p => p.idInventario == id);
        
        // Limpiar búsqueda
        productoSugerencias.innerHTML = "";
        productoBusqueda.value = "";
        productoBusqueda.focus();

        // Agregar al carrito
        const existe = carrito.find(c => c.id === id);
        if(existe) {
            alert("El producto ya está en el carrito. Modifica la cantidad en la lista.");
        } else {
            carrito.push({
                id: prod.idInventario, 
                nombre: prod.nombre, 
                precio: parseFloat(prod.precio),
                cantidad: 1, 
                stockMax: parseInt(prod.cantidadDisponible)
            });
            renderCarrito();
        }
    });

    function renderCarrito() {
        if(carrito.length === 0) {
            pedidoProductosLista.innerHTML = '<p class="text-center text-muted py-5">Carrito vacío</p>';
            pedidoTotalEl.textContent = "$0.00";
            return;
        }
        pedidoProductosLista.innerHTML = "";
        let total = 0;
        
        carrito.forEach((p, idx) => {
            pedidoProductosLista.innerHTML += `
            <div class="d-flex justify-content-between align-items-center border-bottom py-2">
                <div>
                    <div class="fw-bold">${p.nombre}</div>
                    <small class="text-muted">$${p.precio.toFixed(2)}</small>
                </div>
                <div class="d-flex align-items-center">
                    <input type="number" class="form-control form-control-sm me-2" style="width:60px" 
                           value="${p.cantidad}" min="1" max="${p.stockMax}" data-idx="${idx}" onchange="updateCant(this)">
                    <button class="btn btn-sm btn-outline-danger" data-idx="${idx}" onclick="removeCart(this)">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </div>`;
            total += p.cantidad * p.precio;
        });
        pedidoTotalEl.textContent = `$${total.toFixed(2)}`;
    }

    // Funciones globales (window) para los botones generados dinámicamente
    window.updateCant = (el) => {
        const i = el.dataset.idx;
        let v = parseInt(el.value);
        if(v > carrito[i].stockMax) { alert("Stock insuficiente"); v = carrito[i].stockMax; }
        if(v < 1) v = 1;
        carrito[i].cantidad = v; el.value = v; renderCarrito();
    };
    window.removeCart = (el) => {
        carrito.splice(el.dataset.idx, 1); renderCarrito();
    };

    // ==========================================
    // 6. COBRAR / GUARDAR VENTA
    // ==========================================
    pedidoForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        pedidoFormError.classList.add("d-none");
        
        if(carrito.length === 0) {
            alert("El carrito está vacío.");
            return;
        }

        const formData = new FormData(pedidoForm);
        const data = Object.fromEntries(formData.entries());
        
        // Lógica: Inmediata vs Apartado
        if (checkVentaInmediata.checked) {
            // VENTA INMEDIATA -> Cliente Genérico + Estado Entregado
            if(!idPublicoGeneral) { 
                alert("Error crítico: No existe el cliente 'Público en General' en la base de datos."); 
                return; 
            }
            data.idCliente = idPublicoGeneral;
            data.estado = "entregado"; // Forzamos entregado
            data.fechaEntrega = new Date().toISOString().split('T')[0]; // Hoy
        } else {
            // APARTADO -> Cliente Seleccionado + Estado Pendiente
            data.estado = "pendiente";
        }

        // Payload para la API
        const payload = {
            idCliente: data.idCliente,
            fechaEntrega: data.fechaEntrega,
            metodoPago: data.metodoPago,
            estado: data.estado,
            productos: carrito.map(c => ({ id: c.id, cantidad: c.cantidad, precio: c.precio }))
        };

        try {
            const res = await fetch("api/add_pedido_venta.php", {
                method: "POST", headers: {"Content-Type":"application/json"},
                body: JSON.stringify(payload)
            });
            const json = await res.json();
            
            if(json.success) {
                alert("¡Venta registrada con éxito!");
                
                // Resetear todo
                carrito = [];
                renderCarrito();
                pedidoForm.reset();
                
                // Restaurar switch a "Venta Inmediata"
                checkVentaInmediata.checked = true;
                toggleModoVenta();
                
                // Actualizar datos de fondo
                loadPedidos(); 
                loadProductosInventario(); 
            } else {
                pedidoFormError.textContent = json.message;
                pedidoFormError.classList.remove("d-none");
            }
        } catch (err) {
            console.error(err);
            pedidoFormError.textContent = "Error de conexión con el servidor.";
            pedidoFormError.classList.remove("d-none");
        }
    });

    // ==========================================
    // 7. HISTORIAL DE PEDIDOS
    // ==========================================
    async function loadPedidos() {
        try {
            const res = await fetch("api/get_pedidos.php");
            const json = await res.json();
            pedidosTableBody.innerHTML = "";
            
            if(json.success && json.data.length > 0) {
                json.data.forEach(p => {
                    let badge = 'bg-secondary';
                    if(p.estado === 'pendiente') badge = 'bg-warning text-dark';
                    if(p.estado === 'entregado') badge = 'bg-success';
                    if(p.estado === 'cancelado') badge = 'bg-danger';
                    
                    pedidosTableBody.innerHTML += `<tr>
                        <td>${p.idPedido}</td>
                        <td>${p.nombreCliente}</td>
                        <td>${p.fechaEntrega}</td>
                        <td class="fw-bold">$${parseFloat(p.total).toFixed(2)}</td>
                        <td><span class="badge ${badge}">${p.estado}</span></td>
                        <td><button class="btn btn-sm btn-outline-primary btn-ver" data-id="${p.idPedido}">Ver</button></td>
                    </tr>`;
                });
            } else {
                pedidosTableBody.innerHTML = '<tr><td colspan="6" class="text-center">Sin historial reciente.</td></tr>';
            }
        } catch(e) { console.error(e); }
    }
    
    const btnRefresh = document.getElementById("btnRefreshPedidos");
    if(btnRefresh) btnRefresh.addEventListener("click", loadPedidos);

    // ==========================================
    // 8. VER DETALLES Y CAMBIAR ESTADO
    // ==========================================
    pedidosTableBody.addEventListener("click", async (e) => {
        if(e.target.classList.contains("btn-ver")) {
            const id = e.target.dataset.id;
            try {
                const res = await fetch(`api/get_pedido_details.php?id=${id}`);
                const json = await res.json();
                
                if(json.success) {
                    const { pedido, productos } = json.data;
                    
                    // Llenar Modal
                    detallePedidoID.textContent = pedido.idPedido;
                    detalleClienteNombre.textContent = pedido.nombreCliente;
                    detalleFechaEntrega.textContent = pedido.fechaEntrega;
                    
                    // Llenar Productos
                    detalleProductosLista.innerHTML = "";
                    let total = 0;
                    productos.forEach(p => {
                        let sub = p.cantidad * p.precioVenta;
                        total += sub;
                        detalleProductosLista.innerHTML += `
                            <tr>
                                <td>${p.nombre}</td>
                                <td class="text-center">${p.cantidad}</td>
                                <td class="text-end">$${parseFloat(p.precioVenta).toFixed(2)}</td>
                                <td class="text-end">$${sub.toFixed(2)}</td>
                            </tr>`;
                    });
                    detalleTotal.textContent = `$${total.toFixed(2)}`;
                    
                    // Configurar Cambio de Estado
                    detalleEstadoSelect.value = pedido.estado;
                    estadoPedidoID_hidden.value = pedido.idPedido;
                    
                    if(detalleModal) detalleModal.show();
                }
            } catch(err) { alert("Error cargando detalles del pedido"); }
        }
    });

    // Submit Cambio de Estado
    if(estadoForm) {
        estadoForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            try {
                const res = await fetch("api/update_pedido_estado.php", {
                    method: "POST", headers:{"Content-Type":"application/json"},
                    body: JSON.stringify({
                        idPedido: estadoPedidoID_hidden.value,
                        nuevoEstado: detalleEstadoSelect.value
                    })
                });
                const json = await res.json();
                if(json.success) {
                    alert("Estado actualizado correctamente");
                    if(detalleModal) detalleModal.hide();
                    loadPedidos();
                } else { alert(json.message); }
            } catch(err) { alert("Error de conexión"); }
        });
    }

    // ==========================================
    // 9. CREAR CLIENTE NUEVO
    // ==========================================
    if(clienteForm) {
        clienteForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const fd = new FormData(clienteForm);
            try {
                const res = await fetch("api/add_cliente.php", {
                    method: "POST", headers:{"Content-Type":"application/json"},
                    body: JSON.stringify(Object.fromEntries(fd))
                });
                const json = await res.json();
                if(json.success) {
                    if(clienteModal) clienteModal.hide();
                    clienteForm.reset();
                    loadClientes();
                    alert("Cliente guardado");
                } else { alert(json.message); }
            } catch(err) { alert("Error guardando cliente"); }
        });
    }

    // Arrancar todo
    init();
});