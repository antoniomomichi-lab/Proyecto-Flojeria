import { obtenerBadgeRol, validarUsuarioForm } from './users_logic.js';

document.addEventListener("DOMContentLoaded", () => {
  // Referencias DOM
  const tableBody = document.getElementById("userTableBody");
  const userForm = document.getElementById("userForm");
  const formError = document.getElementById("formError");
  const userModal = new bootstrap.Modal(document.getElementById("userModal"));
  const btnAbrirModalAgregar = document.getElementById("btnAbrirModalAgregar");
  const modalTitle = document.getElementById("modalTitle");

  // Campos del formulario (IDs deben coincidir con tu HTML)
  const inputId = document.getElementById("userId"); // Ojo: Revisa si en tu HTML es userId o id
  // Si en tu HTML usas name="nombre", FormData lo captura automático, no necesitas getElementById para todo a menos que vayas a limpiarlos manualmente o editar.

  // --- CARGAR USUARIOS ---
  async function loadUsers() {
    try {
      const response = await fetch("api/get_users.php");
      const result = await response.json();

      if (result.success) {
        renderTable(result.data);
      } else {
        tableBody.innerHTML = `<tr><td colspan="5" class="text-center text-danger">${result.message}</td></tr>`;
      }
    } catch (error) {
        console.error(error);
        tableBody.innerHTML = `<tr><td colspan="5" class="text-center text-danger">Error de conexión</td></tr>`;
    }
  }

  // --- RENDERIZAR TABLA ---
  function renderTable(users) {
    tableBody.innerHTML = "";
    
    if (users.length === 0) {
        tableBody.innerHTML = "<tr><td colspan='5'>No hay datos.</td></tr>";
        return;
    }

    users.forEach(user => {
      const badgeClass = obtenerBadgeRol(user.role);

      const row = `
        <tr>
          <td>${user.id}</td>
          <td>${user.nombre}</td>
          <td>${user.email}</td>
          <td><span class="badge ${badgeClass}">${user.role}</span></td>
          <td>
            <button class="btn btn-info btn-sm btn-editar" data-id="${user.id}">EDITAR</button>
            <button class="btn btn-danger btn-sm btn-eliminar" data-id="${user.id}">BORRAR</button>
          </td>
        </tr>
      `;
      tableBody.innerHTML += row;
    });
  }

  // --- SUBMIT FORMULARIO ---
  userForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    formError.classList.add("d-none");

    const formData = new FormData(userForm);
    const data = Object.fromEntries(formData.entries());

    // Validamos
    const errorMsg = validarUsuarioForm(data);
    if (errorMsg) {
        formError.textContent = errorMsg;
        formError.classList.remove("d-none");
        return;
    }

    const url = data.id ? "api/update_user.php" : "api/add_user.php";

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });
        const result = await response.json();
        
        if (result.success) {
            userModal.hide();
            loadUsers();
        } else {
            formError.textContent = result.message;
            formError.classList.remove("d-none");
        }
    } catch (error) {
        console.error(error);
    }
  });

  // --- EDITAR ---
  tableBody.addEventListener("click", async (e) => {
      if (e.target.classList.contains("btn-editar")) {
          const id = e.target.dataset.id;
          
          // Resetear form
          userForm.reset();
          document.getElementById("userId").value = id; 
          modalTitle.textContent = "Editar Usuario";
          userModal.show();

          // Cargar datos
          const response = await fetch(`api/get_user_details.php?id=${id}`);
          const result = await response.json();
          if(result.success) {
              document.getElementById("nombre").value = result.data.nombre;
              document.getElementById("email").value = result.data.email;
              document.getElementById("role").value = result.data.role;
              // Password se deja vacío
          }
      }

      if (e.target.classList.contains("btn-eliminar")) {
          const id = e.target.dataset.id;
          if(confirm("¿Borrar usuario?")) {
              const response = await fetch("api/delete_user.php", {
                  method: "POST",
                  body: JSON.stringify({id: id})
              });
              loadUsers();
          }
      }
  });

  // Abrir modal agregar
  btnAbrirModalAgregar.addEventListener("click", () => {
      userForm.reset();
      document.getElementById("userId").value = "";
      modalTitle.textContent = "Agregar Usuario";
      formError.classList.add("d-none");
  });

  loadUsers();
});