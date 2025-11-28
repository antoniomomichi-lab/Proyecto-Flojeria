<?php
class AuthService {
    private $pdo;

    // Inyectamos la conexión en el constructor (clave para testing)
    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    // Lógica de Login
    public function login($email, $password) {
        if (empty($email) || empty($password)) {
            return ['success' => false, 'message' => 'Email y contraseña son requeridos.'];
        }

        try {
            // Nota: Usamos 'empleados' como en tu código original
            $stmt = $this->pdo->prepare("SELECT * FROM empleados WHERE email = ?");
            $stmt->execute([$email]);
            $user = $stmt->fetch();

            if ($user && password_verify($password, $user['password_hash'])) {
                return [
                    'success' => true,
                    'message' => 'Login exitoso.',
                    'role' => $user['role'],
                    'user_data' => $user // Devolvemos todo el usuario para la sesión
                ];
            } else {
                return ['success' => false, 'message' => 'Email o contraseña incorrectos.'];
            }
        } catch (PDOException $e) {
            return ['success' => false, 'message' => 'Error de base de datos: ' . $e->getMessage()];
        }
    }

    // Lógica de Registro (Add User)
    public function register($nombre, $email, $password, $role) {
        if (empty($nombre) || empty($email) || empty($password) || empty($role)) {
            return ['success' => false, 'message' => 'Faltan campos obligatorios.'];
        }

        $password_hash = password_hash($password, PASSWORD_DEFAULT);

        try {
            $stmt = $this->pdo->prepare(
                "INSERT INTO empleados (nombre, email, password_hash, role) VALUES (?, ?, ?, ?)"
            );
            $stmt->execute([$nombre, $email, $password_hash, $role]);

            if ($stmt->rowCount() > 0) {
                return ['success' => true, 'message' => 'Usuario agregado correctamente.'];
            } else {
                return ['success' => false, 'message' => 'Error al agregar el usuario.'];
            }
        } catch (PDOException $e) {
            if ($e->errorInfo[1] == 1062) {
                return ['success' => false, 'message' => 'El email ya está registrado.'];
            }
            return ['success' => false, 'message' => 'Error de BD: ' . $e->getMessage()];
        }
    }
}
?>