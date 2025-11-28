export function formatearMoneda(cantidad) {
    if (!cantidad) return '$0.00';
    return '$' + parseFloat(cantidad).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
}

export function formatearFecha(fechaString) {
    if (!fechaString) return 'N/A';
    const fecha = new Date(fechaString);
    return fecha.toLocaleDateString() + ' ' + fecha.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
}

export function obtenerBadgeEstado(estado) {
    switch(estado) {
        case 'entregado': return 'bg-success';
        case 'pendiente': return 'bg-warning text-dark';
        case 'en_proceso': return 'bg-info text-dark';
        case 'cancelado': return 'bg-danger';
        default: return 'bg-secondary';
    }
}