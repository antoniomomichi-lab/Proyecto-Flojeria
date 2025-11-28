<?php
class UserService {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    // 1. Obtener todos los usuarios
    public function getAllUsers() {
        try {
            // Solo pedimos los campos que SÍ existen
            $stmt = $this->pdo->prepare("SELECT id, nombre, email, role FROM empleados");
            $stmt->execute();
            return ['success' => true, 'data' => $stmt->fetchAll(PDO::FETCH_ASSOC)];
        } catch (PDOException $e) {
            return ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()];
        }
    }

    // 2. Obtener un usuario por ID
    public function getUserById($id) {
        try {
            $stmt = $this->pdo->prepare("SELECT id, nombre, email, role FROM empleados WHERE id = ?");
            $stmt->execute([$id]);
            $user = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($user) {
                return ['success' => true, 'data' => $user];
            }
            return ['success' => false, 'message' => 'Usuario no encontrado.'];
        } catch (PDOException $e) {
            return ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()];
        }
    }

    // 3. Crear Usuario
    public function createUser($data) {
        // Validación estricta solo de campos existentes
        if (empty($data->nombre) || empty($data->email) || empty($data->password) || empty($data->role)) {
            return ['success' => false, 'message' => 'Faltan campos obligatorios.'];
        }

        $password_hash = password_hash($data->password, PASSWORD_DEFAULT);

        try {
            $sql = "INSERT INTO empleados (nombre, email, password_hash, role) VALUES (?, ?, ?, ?)";
            $stmt = $this->pdo->prepare($sql);
            $stmt->execute([
                $data->nombre, 
                $data->email, 
                $password_hash, 
                $data->role
            ]);
            
            return ['success' => true, 'message' => 'Usuario creado correctamente.'];
        } catch (PDOException $e) {
            if ($e->errorInfo[1] == 1062) return ['success' => false, 'message' => 'El email ya existe.'];
            return ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()];
        }
    }

    // 4. Actualizar Usuario
    public function updateUser($data) {
        if (empty($data->id) || empty($data->nombre) || empty($data->email) || empty($data->role)) {
            return ['success' => false, 'message' => 'Faltan datos obligatorios para editar.'];
        }

        try {
            if (!empty($data->password)) {
                // Si cambiaron contraseña
                $password_hash = password_hash($data->password, PASSWORD_DEFAULT);
                $sql = "UPDATE empleados SET nombre=?, email=?, role=?, password_hash=? WHERE id=?";
                $params = [$data->nombre, $data->email, $data->role, $password_hash, $data->id];
            } else {
                // Si NO cambiaron contraseña
                $sql = "UPDATE empleados SET nombre=?, email=?, role=? WHERE id=?";
                $params = [$data->nombre, $data->email, $data->role, $data->id];
            }

            $stmt = $this->pdo->prepare($sql);
            $stmt->execute($params);

            return ['success' => true, 'message' => 'Usuario actualizado.'];
        } catch (PDOException $e) {
            return ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()];
        }
    }

    // 5. Eliminar Usuario
    public function deleteUser($id) {
        if (empty($id)) return ['success' => false, 'message' => 'ID requerido.'];

        try {
            $stmt = $this->pdo->prepare("DELETE FROM empleados WHERE id = ?");
            $stmt->execute([$id]);
            return ['success' => true, 'message' => 'Usuario eliminado.'];
        } catch (PDOException $e) {
            return ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()];
        }
    }
}
?>