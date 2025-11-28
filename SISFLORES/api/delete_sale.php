<?php
require_once 'db-connection.php';
require_once 'classes/SaleService.php';
header('Content-Type: application/json');

$data = json_decode(file_get_contents('php://input'));
$pdo = getConnection();
$service = new SaleService($pdo);
echo json_encode($service->deleteSale($data->idVenta ?? 0));
?>