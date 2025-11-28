<?php
session_start();
require_once 'db-connection.php';
require_once 'classes/AuthService.php'; // Importamos la clase

header('Content-Type: application/json');

try {
    $data = json_decode(file_get_contents('php://input'));
    $email = $data->email ?? '';
    $password = $data->password ?? '';

    // 1. Instanciamos la clase con la conexión real
    $pdo = getConnection();
    $authService = new AuthService($pdo);

    // 2. Ejecutamos la lógica
    $resultado = $authService->login($email, $password);

    // 3. Manejo de Sesión (esto se queda en el controlador)
    if ($resultado['success']) {
        $_SESSION['user_id'] = $resultado['user_data']['id'];
        $_SESSION['user_email'] = $resultado['user_data']['email'];
        $_SESSION['user_role'] = $resultado['user_data']['role'];
        // Quitamos datos sensibles antes de enviar al front
        unset($resultado['user_data']); 
    }

    echo json_encode($resultado);

} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>