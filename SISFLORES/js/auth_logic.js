// Esta función es PURA. Recibe un rol y devuelve una URL.
// No toca el DOM, ni hace fetch, por lo que es 100% testeable.
export function obtenerRedireccion(rol) {
    if (rol === "admin") {
        return "dashboard_admin.html";
    } else if (rol === "vendedor") {
        return "dashboard_vendedor.html";
    } else if (rol === "almacen") {
        return "dashboard_almacen.html";
    } else {
        return null; // O una URL de error por defecto
    }
}

// También podemos sacar la validación básica
export function validarCamposLogin(email, password) {
    if (!email || !password) {
        return "Por favor ingresa correo y contraseña.";
    }
    return null; // Null significa que no hay error
}