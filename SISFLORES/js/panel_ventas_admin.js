import { formatearMoneda, formatearFecha, obtenerBadgeEstado } from './sales_logic.js';

document.addEventListener("DOMContentLoaded", () => {
    
    // Referencias al DOM (Deben coincidir con PanelVentas.html)
    const tableBody = document.getElementById("salesTableBody");
    const txtVentasHoy = document.getElementById("txtVentasHoy");
    const txtTotalHoy = document.getElementById("txtTotalHoy");
    const txtPendientes = document.getElementById("txtPendientes");
    const searchInput = document.getElementById("searchInput");
    const btnAgregarVenta = document.getElementById("btnAgregarVenta");

    let allSales = [];

    // --- CARGAR DATOS ---
    async function loadData() {
        try {
            // 1. Cargar Historial
            const resSales = await fetch("api/get_sales.php");
            const dataSales = await resSales.json();

            // 2. Cargar Resumen (Tarjetas)
            const resSummary = await fetch("api/get_sales_summary.php");
            const dataSummary = await resSummary.json();

            if (dataSales.success) {
                allSales = dataSales.data;
                renderTable(allSales);
            }
            
            if (dataSummary.success) {
                // Actualizamos las tarjetas de arriba
                if(txtVentasHoy) txtVentasHoy.textContent = dataSummary.data.ventasHoy;
                if(txtTotalHoy) txtTotalHoy.textContent = formatearMoneda(dataSummary.data.totalHoy);
                if(txtPendientes) txtPendientes.textContent = dataSummary.data.pendientes;
            }

        } catch (error) {
            console.error(error);
            if(tableBody) tableBody.innerHTML = `<tr><td colspan="7" class="text-center text-danger">Error de conexión</td></tr>`;
        }
    }

    // --- RENDERIZAR TABLA ---
    function renderTable(sales) {
        if (!tableBody) return; // Protección extra
        tableBody.innerHTML = "";

        if (sales.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="7" class="text-center py-4">No hay ventas registradas.</td></tr>`;
            return;
        }

        sales.forEach(sale => {
            const badge = obtenerBadgeEstado(sale.estado);
            const totalFmt = formatearMoneda(sale.total);
            const fechaFmt = formatearFecha(sale.fechaVenta);

            const row = `
                <tr>
                    <td><span class="fw-bold">#${sale.idVenta}</span></td>
                    <td>${sale.nombreCliente}</td>
                    <td>${fechaFmt}</td>
                    <td class="fw-bold">${totalFmt}</td>
                    <td><span class="badge ${badge}">${sale.estado}</span></td>
                    <td>${sale.metodoPago}</td>
                    <td>
                        <button class="btn btn-sm btn-outline-secondary me-1 btn-detalle" data-id="${sale.idVenta}">VER</button>
                        <button class="btn btn-sm btn-outline-danger btn-eliminar" data-id="${sale.idVenta}">BORRAR</button>
                    </td>
                </tr>
            `;
            tableBody.innerHTML += row;
        });
    }

    // --- FILTRAR ---
    if (searchInput) {
        searchInput.addEventListener("input", () => {
            const term = searchInput.value.toLowerCase();
            const filtered = allSales.filter(s => s.nombreCliente.toLowerCase().includes(term));
            renderTable(filtered);
        });
    }

    // --- EVENTOS ---
    if (tableBody) {
        tableBody.addEventListener("click", async (e) => {
            // Borrar Venta
            if (e.target.classList.contains("btn-eliminar")) {
                const id = e.target.dataset.id;
                if(confirm(`¿Estás seguro de eliminar la venta #${id}?`)) {
                    try {
                        const response = await fetch("api/delete_sale.php", {
                            method: "POST",
                            body: JSON.stringify({idVenta: id})
                        });
                        loadData(); // Recargar
                    } catch(err) { alert("Error al eliminar"); }
                }
            }
            
            // Ver Detalle
            if (e.target.classList.contains("btn-detalle")) {
                 alert("Detalles del pedido #" + e.target.dataset.id);
            }
        });
    }

    // Botón Agregar Venta
    if (btnAgregarVenta) {
        btnAgregarVenta.addEventListener("click", () => {
            window.location.href = "dashboard_vendedor.html";
        });
    }

    // Iniciar
    loadData();
});