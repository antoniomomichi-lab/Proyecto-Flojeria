<?php
class ClientService {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    // 1. Obtener todos los clientes
    public function getAllClients() {
        try {
            $stmt = $this->pdo->prepare("SELECT idCliente, nombre, telefono FROM clientes ORDER BY nombre ASC");
            $stmt->execute();
            return ['success' => true, 'data' => $stmt->fetchAll(PDO::FETCH_ASSOC)];
        } catch (PDOException $e) {
            return ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()];
        }
    }

    // 2. Obtener un cliente por ID
    public function getClientById($id) {
        try {
            $stmt = $this->pdo->prepare("SELECT idCliente, nombre, telefono FROM clientes WHERE idCliente = ?");
            $stmt->execute([$id]);
            $cliente = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($cliente) {
                return ['success' => true, 'data' => $cliente];
            }
            return ['success' => false, 'message' => 'Cliente no encontrado.'];
        } catch (PDOException $e) {
            return ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()];
        }
    }

    // 3. Crear Cliente
    public function createClient($data) {
        // Validaciones
        if (empty($data->nombre) || empty($data->telefono)) {
            return ['success' => false, 'message' => 'El nombre y el teléfono son obligatorios.'];
        }

        try {
            $stmt = $this->pdo->prepare("INSERT INTO clientes (nombre, telefono) VALUES (?, ?)");
            $stmt->execute([$data->nombre, $data->telefono]);
            
            return ['success' => true, 'message' => 'Cliente agregado correctamente.'];
        } catch (PDOException $e) {
            return ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()];
        }
    }

    // 4. Actualizar Cliente
    public function updateClient($data) {
        if (empty($data->idCliente)) {
            return ['success' => false, 'message' => 'ID de cliente requerido.'];
        }
        if (empty($data->nombre) || empty($data->telefono)) {
            return ['success' => false, 'message' => 'El nombre y el teléfono son obligatorios.'];
        }

        try {
            $stmt = $this->pdo->prepare("UPDATE clientes SET nombre = ?, telefono = ? WHERE idCliente = ?");
            $stmt->execute([$data->nombre, $data->telefono, $data->idCliente]);
            
            return ['success' => true, 'message' => 'Cliente actualizado.'];
        } catch (PDOException $e) {
            return ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()];
        }
    }

    // 5. Eliminar Cliente
    public function deleteClient($id) {
        if (empty($id)) return ['success' => false, 'message' => 'ID requerido.'];

        try {
            $stmt = $this->pdo->prepare("DELETE FROM clientes WHERE idCliente = ?");
            $stmt->execute([$id]);
            return ['success' => true, 'message' => 'Cliente eliminado.'];
        } catch (PDOException $e) {
            // Error común: intentar borrar un cliente que tiene pedidos
            if ($e->errorInfo[1] == 1451) { 
                return ['success' => false, 'message' => 'No se puede eliminar: El cliente tiene pedidos asociados.'];
            }
            return ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()];
        }
    }
}
?>