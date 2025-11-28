<?php
session_start(); 
require_once 'db-connection.php'; // Asegúrate que el nombre sea correcto (db_connection o db-connection)
header('Content-Type: application/json');

$response = ['success' => false, 'message' => ''];
$data = json_decode(file_get_contents('php://input'));

if (empty($_SESSION['user_id'])) {
    $response['message'] = 'Error de sesión.';
    echo json_encode($response);
    exit;
}
$empleado_id = $_SESSION['user_id'];

// Validación
if (empty($data->idCliente) || empty($data->fechaEntrega) || empty($data->productos)) {
    $response['message'] = 'Faltan datos.';
    echo json_encode($response);
    exit;
}

$pdo = getConnection();
try {
    $pdo->beginTransaction();

    // --- Verificar Stock ---
    $totalCalculado = 0;
    foreach ($data->productos as $prod) {
        $stmtCheck = $pdo->prepare("SELECT cantidadDisponible, precio FROM inventario WHERE idInventario = ? FOR UPDATE");
        $stmtCheck->execute([$prod->id]);
        $inventario = $stmtCheck->fetch();

        if (!$inventario || $inventario['cantidadDisponible'] < $prod->cantidad) {
            throw new Exception("Stock insuficiente para el producto ID " . $prod->id);
        }
        $totalCalculado += $inventario['precio'] * $prod->cantidad;
    }

    // --- Determinar Estado ---
    // Si viene en los datos, úsalo. Si no, es 'pendiente'.
    $estadoPedido = $data->estado ?? 'pendiente';

    // --- Crear Pedido ---
    $stmtPedido = $pdo->prepare(
        "INSERT INTO pedidos (idCliente, fechaEntrega, estado) VALUES (?, ?, ?)"
    );
    $stmtPedido->execute([$data->idCliente, $data->fechaEntrega, $estadoPedido]);
    $idPedido = $pdo->lastInsertId();

    // --- Crear Venta ---
    $stmtVenta = $pdo->prepare(
        "INSERT INTO ventas (idPedido, empleado_id, total, metodoPago) VALUES (?, ?, ?, ?)"
    );
    $stmtVenta->execute([$idPedido, $empleado_id, $totalCalculado, $data->metodoPago]);

    // --- Detalle y Stock ---
    $stmtDetalle = $pdo->prepare("INSERT INTO detalle_pedidos (idPedido, idInventario, cantidad, precioVenta) VALUES (?, ?, ?, ?)");
    $stmtStock = $pdo->prepare("UPDATE inventario SET cantidadDisponible = cantidadDisponible - ? WHERE idInventario = ?");

    foreach ($data->productos as $prod) {
        $stmtDetalle->execute([$idPedido, $prod->id, $prod->cantidad, $prod->precio]);
        $stmtStock->execute([$prod->cantidad, $prod->id]);
    }

    $pdo->commit();
    $response['success'] = true;
    $response['message'] = 'Operación exitosa.';

} catch (Exception $e) {
    $pdo->rollBack();
    $response['message'] = 'Error: ' . $e->getMessage();
}

echo json_encode($response);
?>