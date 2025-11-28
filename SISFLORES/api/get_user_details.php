<?php
require_once 'db-connection.php';
require_once 'classes/UserService.php';
header('Content-Type: application/json');

$id = $_GET['id'] ?? 0;
$pdo = getConnection();
$service = new UserService($pdo);
echo json_encode($service->getUserById($id));
?>