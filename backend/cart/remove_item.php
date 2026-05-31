<?php
require_once "../config/db.php";

$id = $_POST['id'];  // cart_items.id

$stmt = $conn->prepare("DELETE FROM cart_items WHERE id=?");
$stmt->bind_param("i", $id);
$stmt->execute();

echo "success";
?>
