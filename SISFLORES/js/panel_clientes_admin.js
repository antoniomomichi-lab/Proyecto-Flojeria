import { validarClienteForm } from './clients_logic.js';

document.addEventListener("DOMContentLoaded", () => {
  
  // Referencias DOM
  const tableBody = document.getElementById("clienteTableBody");
  const clienteForm = document.getElementById("clienteForm");
  const modalTitle = document.getElementById("modalTitle");
  const formError = document.getElementById("formError");
  const btnAbrirModalAgregar = document.getElementById("btnAbrirModalAgregar");
  const totalClientes = document.getElementById("totalClientes");
  const searchInput = document.getElementById("searchInput");
  const clienteModal = new bootstrap.Modal(document.getElementById("clienteModal"));
  
  const inputId = document.getElementById("clienteId");
  const inputNombre = document.getElementById("nombre");
  const inputTelefono = document.getElementById("telefono");

  let allClientes = [];

  // --- CARGAR ---
  async function loadClientes() {
    try {
      const response = await fetch("api/get_clientes.php"); 
      const result = await response.json();

      if (result.success) {
        allClientes = result.data; 
        if (totalClientes) totalClientes.textContent = allClientes.length;
        filterAndRender(); 
      } else {
        tableBody.innerHTML = `<tr><td colspan="4" class="text-center text-danger">${result.message}</td></tr>`;
      }
    } catch (error) {
      console.error(error);
      tableBody.innerHTML = `<tr><td colspan="4" class="text-center text-danger">Error de conexión</td></tr>`;
    }
  }

  // --- RENDERIZAR ---
  function renderTable(clientes) {
    tableBody.innerHTML = ""; 
    
    if (clientes.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="4" class="text-center">No se encontraron clientes.</td></tr>`;
      return;
    }

    clientes.forEach(cliente => {
      const row = `
        <tr>
          <td>${cliente.idCliente}</td>
          <td>${cliente.nombre}</td>
          <td>${cliente.telefono}</td>
          <td>
            <button class="btn btn-info btn-sm btn-editar" data-id="${cliente.idCliente}">EDITAR</button>
            <button class="btn btn-danger btn-sm btn-eliminar" data-id="${cliente.idCliente}">BORRAR</button>
          </td>
        </tr>
      `;
      tableBody.innerHTML += row;
    });
  }

  // --- FILTRO ---
  function filterAndRender() {
    const searchTerm = searchInput.value.toLowerCase();
    const filtered = allClientes.filter(cliente => {
        const nombre = cliente.nombre ? cliente.nombre.toLowerCase() : '';
        const telefono = cliente.telefono ? cliente.telefono.toLowerCase() : '';
        return nombre.includes(searchTerm) || telefono.includes(searchTerm);
    });
    renderTable(filtered);
  }

  // --- SUBMIT ---
  clienteForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    formError.classList.add("d-none");

    const formData = new FormData(clienteForm);
    const data = Object.fromEntries(formData.entries());
    
    // Ajuste de nombres de campos si es necesario
    if (data.id) {
        data.idCliente = data.id;
        delete data.id;
    }

    // Validación usando lógica importada
    const errorMsg = validarClienteForm(data);
    if (errorMsg) {
        formError.textContent = errorMsg;
        formError.classList.remove("d-none");
        return;
    }
    
    const url = data.idCliente ? "api/update_cliente.php" : "api/add_cliente.php";

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await response.json();

      if (result.success) {
        clienteModal.hide(); 
        loadClientes(); 
      } else {
        formError.textContent = result.message;
        formError.classList.remove("d-none");
      }
    } catch (error) {
      console.error(error);
    }
  });

  // --- EVENTOS (Editar/Borrar) ---
  tableBody.addEventListener("click", async (e) => {
    if (e.target.classList.contains("btn-editar")) {
        const id = e.target.dataset.id;
        clienteForm.reset();
        formError.classList.add("d-none");
        modalTitle.textContent = "Editar Cliente";
        
        const response = await fetch(`api/get_cliente_details.php?id=${id}`);
        const result = await response.json();
        if (result.success) {
            inputId.value = result.data.idCliente;
            inputNombre.value = result.data.nombre;
            inputTelefono.value = result.data.telefono;
            clienteModal.show();
        }
    }

    if (e.target.classList.contains("btn-eliminar")) {
        const id = e.target.dataset.id;
        if (confirm("¿Borrar cliente?")) {
            const response = await fetch("api/delete_cliente.php", {
                method: "POST",
                body: JSON.stringify({ idCliente: id }),
            });
            loadClientes();
        }
    }
  });
  
  btnAbrirModalAgregar.addEventListener("click", () => {
    clienteForm.reset();
    inputId.value = ""; 
    modalTitle.textContent = "Agregar Cliente";
    formError.classList.add("d-none");
  });

  searchInput.addEventListener("input", filterAndRender);
  loadClientes();
});