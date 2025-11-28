// Validar el formulario de cliente
export function validarClienteForm(data) {
    if (!data.nombre || data.nombre.trim() === '') {
        return "El nombre del cliente es obligatorio.";
    }
    
    if (!data.telefono || data.telefono.trim() === '') {
        return "El teléfono es obligatorio.";
    }
    
    // Aquí podrías agregar validaciones de formato de teléfono si quisieras
    // if (data.telefono.length < 10) return "Teléfono inválido";

    return null; // Sin errores
}