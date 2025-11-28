// js/users_logic.js

export function obtenerBadgeRol(rol) {
    if (rol === 'admin') return 'bg-danger';
    if (rol === 'vendedor') return 'bg-primary';
    if (rol === 'almacen') return 'bg-warning text-dark';
    return 'bg-secondary';
}

export function validarUsuarioForm(data) {
    // Si es nuevo (no tiene ID) y no tiene password, error
    if (!data.id && !data.password) {
        return "La contraseña es obligatoria para usuarios nuevos.";
    }
    if (!data.nombre || !data.email || !data.role) {
        return "Nombre, Email y Rol son obligatorios.";
    }
    return null; // Null significa sin errores
}