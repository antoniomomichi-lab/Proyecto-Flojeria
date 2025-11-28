<?php
require_once 'db-connection.php';
require_once 'classes/ClientService.php';
header('Content-Type: application/json');

$pdo = getConnection();
$service = new ClientService($pdo);
echo json_encode($service->getAllClients());
?>