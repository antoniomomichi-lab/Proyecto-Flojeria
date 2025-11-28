import { validarProductoForm, formatearPrecio, obtenerClaseEstado } from './inventory_logic.js';

document.addEventListener("DOMContentLoaded", () => {
  
  // Referencias DOM
  const tableBody = document.getElementById("productoTableBody");
  const productoForm = document.getElementById("productoForm");
  const modalTitle = document.getElementById("modalTitle");
  const formError = document.getElementById("formError");
  const btnAbrirModalAgregar = document.getElementById("btnAbrirModalAgregar");
  const totalProductos = document.getElementById("totalProductos");
  const searchInput = document.getElementById("searchInput");
  const productoModal = new bootstrap.Modal(document.getElementById("productoModal"));
  
  // Inputs
  const inputId = document.getElementById("idInventario");
  const inputNombre = document.getElementById("nombre");
  const inputDescripcion = document.getElementById("descripcion");
  const inputCategoria = document.getElementById("categoria");
  const inputPrecio = document.getElementById("precio");
  const inputCantidad = document.getElementById("cantidadDisponible");
  const inputActivo = document.getElementById("activo");

  let allProductos = [];

  // --- CARGAR ---
  async function loadProductos() {
    try {
      const response = await fetch("api/get_productos.php"); 
      const result = await response.json();

      if (result.success) {
        allProductos = result.data; 
        if(totalProductos) totalProductos.textContent = allProductos.length;
        filterAndRender(); 
      } else {
        tableBody.innerHTML = `<tr><td colspan="7" class="text-center text-danger">${result.message}</td></tr>`;
      }
    } catch (error) {
      console.error(error);
      tableBody.innerHTML = `<tr><td colspan="7" class="text-center text-danger">Error de conexión</td></tr>`;
    }
  }

  // --- RENDERIZAR (Usando lógica importada) ---
  function renderTable(productos) {
    tableBody.innerHTML = ""; 
    
    if (productos.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="7" class="text-center">No se encontraron productos.</td></tr>`;
      return;
    }

    productos.forEach(prod => {
      // Usamos las funciones TESTEABLES
      const estadoClass = obtenerClaseEstado(prod.activo);
      const precioFmt = formatearPrecio(prod.precio);
      
      const row = `
        <tr>
          <td>${prod.idInventario}</td>
          <td>${prod.nombre}</td>
          <td>${prod.categoria || 'N/A'}</td>
          <td>${precioFmt}</td>
          <td>${prod.cantidadDisponible}</td>
          <td><span class="badge ${estadoClass}">${prod.activo}</span></td>
          <td>
            <button class="btn btn-info btn-sm btn-editar" data-id="${prod.idInventario}">EDITAR</button>
            <button class="btn btn-danger btn-sm btn-eliminar" data-id="${prod.idInventario}">BORRAR</button>
          </td>
        </tr>
      `;
      tableBody.innerHTML += row;
    });
  }

  // --- FILTRO ---
  function filterAndRender() {
    const searchTerm = searchInput.value.toLowerCase();
    const filtered = allProductos.filter(prod => {
        const nombre = prod.nombre ? prod.nombre.toLowerCase() : '';
        const categoria = prod.categoria ? prod.categoria.toLowerCase() : '';
        return nombre.includes(searchTerm) || categoria.includes(searchTerm);
    });
    renderTable(filtered);
  }

  // --- SUBMIT ---
  productoForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    formError.classList.add("d-none");

    const formData = new FormData(productoForm);
    const data = Object.fromEntries(formData.entries());
    
    // Validación con función importada
    const errorMsg = validarProductoForm(data);
    if (errorMsg) {
        formError.textContent = errorMsg;
        formError.classList.remove("d-none");
        return;
    }
    
    const url = data.idInventario ? "api/update_producto.php" : "api/add_producto.php";

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await response.json();

      if (result.success) {
        productoModal.hide(); 
        loadProductos(); 
      } else {
        formError.textContent = result.message;
        formError.classList.remove("d-none");
      }
    } catch (error) {
      console.error(error);
    }
  });

  // --- EVENTOS CLICKS (Editar/Borrar) ---
  tableBody.addEventListener("click", async (e) => {
    if (e.target.classList.contains("btn-editar")) {
        const id = e.target.dataset.id;
        productoForm.reset();
        formError.classList.add("d-none");
        modalTitle.textContent = "Editar Producto";
        
        const response = await fetch(`api/get_producto_details.php?id=${id}`);
        const result = await response.json();
        if (result.success) {
            inputId.value = result.data.idInventario;
            inputNombre.value = result.data.nombre;
            inputDescripcion.value = result.data.descripcion;
            inputCategoria.value = result.data.categoria;
            inputPrecio.value = result.data.precio;
            inputCantidad.value = result.data.cantidadDisponible;
            inputActivo.value = result.data.activo;
            productoModal.show();
        }
    }

    if (e.target.classList.contains("btn-eliminar")) {
        const id = e.target.dataset.id;
        if (confirm("¿Borrar producto?")) {
            const response = await fetch("api/delete_producto.php", {
                method: "POST",
                body: JSON.stringify({ idInventario: id }),
            });
            loadProductos();
        }
    }
  });
  
  btnAbrirModalAgregar.addEventListener("click", () => {
    productoForm.reset();
    inputId.value = ""; 
    modalTitle.textContent = "Agregar Producto";
    formError.classList.add("d-none");
  });

  searchInput.addEventListener("input", filterAndRender);
  loadProductos();
});