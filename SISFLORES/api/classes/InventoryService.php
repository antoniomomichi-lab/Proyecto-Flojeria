<?php
class InventoryService {
    private $pdo;

    public function __construct($pdo) {
        $this->pdo = $pdo;
    }

    // 1. Obtener todos los productos
    public function getAllProducts() {
        try {
            $stmt = $this->pdo->prepare("SELECT * FROM inventario ORDER BY nombre ASC");
            $stmt->execute();
            return ['success' => true, 'data' => $stmt->fetchAll(PDO::FETCH_ASSOC)];
        } catch (PDOException $e) {
            return ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()];
        }
    }

    // 2. Obtener un producto por ID
    public function getProductById($id) {
        try {
            $stmt = $this->pdo->prepare("SELECT * FROM inventario WHERE idInventario = ?");
            $stmt->execute([$id]);
            $producto = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($producto) {
                return ['success' => true, 'data' => $producto];
            }
            return ['success' => false, 'message' => 'Producto no encontrado.'];
        } catch (PDOException $e) {
            return ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()];
        }
    }

    // 3. Crear Producto
    public function createProduct($data) {
        // Validaciones de negocio
        if (empty($data->nombre) || !isset($data->cantidadDisponible) || !isset($data->precio)) {
            return ['success' => false, 'message' => 'Nombre, cantidad y precio son obligatorios.'];
        }
        if ($data->precio < 0) {
            return ['success' => false, 'message' => 'El precio no puede ser negativo.'];
        }
        if ($data->cantidadDisponible < 0) {
            return ['success' => false, 'message' => 'El stock no puede ser negativo.'];
        }

        try {
            $sql = "INSERT INTO inventario (nombre, descripcion, categoria, precio, activo, cantidadDisponible) 
                    VALUES (?, ?, ?, ?, ?, ?)";
            $stmt = $this->pdo->prepare($sql);
            $stmt->execute([
                $data->nombre,
                $data->descripcion ?? null,
                $data->categoria ?? null,
                $data->precio,
                $data->activo ?? 'activo',
                $data->cantidadDisponible
            ]);
            
            return ['success' => true, 'message' => 'Producto agregado correctamente.'];
        } catch (PDOException $e) {
            return ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()];
        }
    }

    // 4. Actualizar Producto
    public function updateProduct($data) {
        if (empty($data->idInventario)) {
            return ['success' => false, 'message' => 'ID de producto requerido.'];
        }
        if (empty($data->nombre) || !isset($data->cantidadDisponible) || !isset($data->precio)) {
            return ['success' => false, 'message' => 'Faltan campos obligatorios.'];
        }
        if ($data->precio < 0 || $data->cantidadDisponible < 0) {
            return ['success' => false, 'message' => 'Precio y cantidad deben ser positivos.'];
        }

        try {
            $sql = "UPDATE inventario SET 
                        nombre = ?, 
                        descripcion = ?, 
                        categoria = ?, 
                        precio = ?, 
                        activo = ?, 
                        cantidadDisponible = ? 
                    WHERE idInventario = ?";
            
            $stmt = $this->pdo->prepare($sql);
            $stmt->execute([
                $data->nombre,
                $data->descripcion ?? null,
                $data->categoria ?? null,
                $data->precio,
                $data->activo,
                $data->cantidadDisponible,
                $data->idInventario
            ]);
            
            return ['success' => true, 'message' => 'Producto actualizado.'];
        } catch (PDOException $e) {
            return ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()];
        }
    }

    // 5. Eliminar Producto
    public function deleteProduct($id) {
        if (empty($id)) return ['success' => false, 'message' => 'ID requerido.'];

        try {
            $stmt = $this->pdo->prepare("DELETE FROM inventario WHERE idInventario = ?");
            $stmt->execute([$id]);
            return ['success' => true, 'message' => 'Producto eliminado.'];
        } catch (PDOException $e) {
            // Error común: intentar borrar un producto que ya tiene ventas
            if ($e->errorInfo[1] == 1451) {
                return ['success' => false, 'message' => 'No se puede borrar: Este producto está en pedidos/ventas existentes.'];
            }
            return ['success' => false, 'message' => 'Error BD: ' . $e->getMessage()];
        }
    }
}
?>