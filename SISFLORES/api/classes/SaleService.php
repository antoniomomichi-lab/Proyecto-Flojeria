<?php
class SaleService {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    // 1. Obtener Historial de Ventas (Con Cliente y Estado)
    public function getAllSales() {
        try {
            // Unimos Ventas -> Pedidos -> Clientes
            $sql = "SELECT 
                        v.idVenta,
                        v.fechaVenta,
                        v.total,
                        v.metodoPago,
                        p.estado,
                        c.nombre AS nombreCliente
                    FROM ventas v
                    JOIN pedidos p ON v.idPedido = p.idPedido
                    JOIN clientes c ON p.idCliente = c.idCliente
                    ORDER BY v.fechaVenta DESC";
            
            $stmt = $this->pdo->prepare($sql);
            $stmt->execute();
            return ['success' => true, 'data' => $stmt->fetchAll(PDO::FETCH_ASSOC)];
        } catch (PDOException $e) {
            return ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()];
        }
    }

    // 2. Obtener Resumen del Día (Para las tarjetas de arriba)
    public function getDailySummary() {
        try {
            $hoy = date('Y-m-d');
            
            // Total Vendido Hoy
            $stmtTotal = $this->pdo->prepare("SELECT SUM(total) as totalHoy, COUNT(*) as ventasHoy FROM ventas WHERE DATE(fechaVenta) = ?");
            $stmtTotal->execute([$hoy]);
            $resTotal = $stmtTotal->fetch(PDO::FETCH_ASSOC);

            // Pedidos Pendientes (Total global)
            $stmtPend = $this->pdo->query("SELECT COUNT(*) as pendientes FROM pedidos WHERE estado = 'pendiente'");
            $resPend = $stmtPend->fetch(PDO::FETCH_ASSOC);

            return [
                'success' => true,
                'data' => [
                    'ventasHoy' => $resTotal['ventasHoy'] ?? 0,
                    'totalHoy'  => $resTotal['totalHoy'] ?? 0.00,
                    'pendientes'=> $resPend['pendientes'] ?? 0
                ]
            ];
        } catch (PDOException $e) {
            return ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()];
        }
    }

    // 3. Eliminar Venta (Opcional, requiere cuidado por integridad referencial)
    public function deleteSale($id) {
        // Por seguridad, en sistemas reales las ventas no se borran, se cancelan.
        // Pero para tu proyecto escolar, permitiremos borrar.
        try {
            $stmt = $this->pdo->prepare("DELETE FROM ventas WHERE idVenta = ?");
            $stmt->execute([$id]);
            return ['success' => true, 'message' => 'Venta eliminada.'];
        } catch (PDOException $e) {
            return ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()];
        }
    }
}
?>