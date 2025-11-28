// Importamos la lógica testeable
import { obtenerRedireccion, validarCamposLogin } from './auth_logic.js';

document.addEventListener("DOMContentLoaded", function () {

  const loginForm = document.getElementById("loginForm");
  const loginMessage = document.getElementById("loginMessage");

  loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    event.stopPropagation();
    loginMessage.classList.add("d-none");

    // Validación de HTML5
    if (!loginForm.checkValidity()) {
      loginForm.classList.add("was-validated");
      return;
    }

    const email = document.getElementById("txtEmail").value;
    const password = document.getElementById("idPassword").value;

    // Validación extra (usando nuestra lógica testeable)
    const errorValidacion = validarCamposLogin(email, password);
    if (errorValidacion) {
        loginMessage.textContent = errorValidacion;
        loginMessage.classList.remove("d-none");
        return;
    }

    try {
      const response = await fetch("api/login_action.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email, password: password }),
      });

      const result = await response.json();

      if (result.success) {
        sessionStorage.setItem("isLoggedIn", "true");
        sessionStorage.setItem("userRole", result.role);

        // USAMOS LA LÓGICA TESTEABLE PARA REDIRIGIR
        const urlDestino = obtenerRedireccion(result.role);

        if (urlDestino) {
            window.location.href = urlDestino;
        } else {
            alert("Rol no reconocido, contacte al administrador.");
            // window.location.href = "login.html";
        }

      } else {
        loginMessage.textContent = result.message;
        loginMessage.classList.remove("d-none");
      }

    } catch (error) {
      console.error("Error en fetch:", error);
      loginMessage.textContent = "Error al conectar con el servidor.";
      loginMessage.classList.remove("d-none");
    }
  });
});