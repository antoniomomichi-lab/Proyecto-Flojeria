<?php
require_once 'db-connection.php';
require_once 'classes/InventoryService.php';
header('Content-Type: application/json');

$data = json_decode(file_get_contents('php://input'));
$pdo = getConnection();
$service = new InventoryService($pdo);
echo json_encode($service->deleteProduct($data->idInventario ?? 0));
?>