<?php
require_once 'db-connection.php';
require_once 'classes/ClientService.php';
header('Content-Type: application/json');

$id = $_GET['id'] ?? 0;
$pdo = getConnection();
$service = new ClientService($pdo);
echo json_encode($service->getClientById($id));
?>