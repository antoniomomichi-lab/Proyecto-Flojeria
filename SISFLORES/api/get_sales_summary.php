<?php
require_once 'db-connection.php';
require_once 'classes/SaleService.php';
header('Content-Type: application/json');

$pdo = getConnection();
$service = new SaleService($pdo);
echo json_encode($service->getDailySummary());
?>