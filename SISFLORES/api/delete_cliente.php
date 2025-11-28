<?php
require_once 'db-connection.php';
require_once 'classes/ClientService.php';
header('Content-Type: application/json');

$data = json_decode(file_get_contents('php://input'));
$pdo = getConnection();
$service = new ClientService($pdo);
echo json_encode($service->deleteClient($data->idCliente ?? 0));
?>