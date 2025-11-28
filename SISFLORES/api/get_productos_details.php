<?php
require_once 'db-connection.php';
require_once 'classes/InventoryService.php';
header('Content-Type: application/json');

$id = $_GET['id'] ?? 0;
$pdo = getConnection();
$service = new InventoryService($pdo);
echo json_encode($service->getProductById($id));
?>