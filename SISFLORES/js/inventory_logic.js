// Validar el formulario de producto
export function validarProductoForm(data) {
    if (!data.nombre) {
        return "El nombre es obligatorio.";
    }
    // Validar números
    if (data.cantidadDisponible === '' || data.precio === '') {
        return "Precio y Cantidad son obligatorios.";
    }
    
    const precio = parseFloat(data.precio);
    const cantidad = parseFloat(data.cantidadDisponible);

    if (precio < 0) {
        return "El precio no puede ser negativo.";
    }
    if (cantidad < 0) {
        return "La cantidad no puede ser negativa.";
    }

    return null; // Sin errores
}

// Formatear precio para mostrar en tabla
export function formatearPrecio(precio) {
    if (precio === null || precio === undefined) return '$0.00';
    return '$' + parseFloat(precio).toFixed(2);
}

// Obtener clase para el badge de estado
export function obtenerClaseEstado(activo) {
    return (activo === 'activo') ? 'bg-success' : 'bg-secondary';
}