<?php
require_once 'db-connection.php';
require_once 'classes/UserService.php';
header('Content-Type: application/json');

$data = json_decode(file_get_contents('php://input'));
$pdo = getConnection();
$service = new UserService($pdo);
echo json_encode($service->deleteUser($data->id ?? 0));
?>