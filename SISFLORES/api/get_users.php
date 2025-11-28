<?php
require_once 'db-connection.php';
require_once 'classes/UserService.php';
header('Content-Type: application/json');

try {
    $pdo = getConnection();
    $service = new UserService($pdo);
    echo json_encode($service->getAllUsers());
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>