<?php
require_once 'db-connection.php';
require_once 'classes/InventoryService.php';
header('Content-Type: application/json');

$pdo = getConnection();
$service = new InventoryService($pdo);
echo json_encode($service->getAllProducts());
?>