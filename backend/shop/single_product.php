<?php
require_once "../config/db.php";
header("Content-Type: application/json");

$id = $_GET['id'];
$q = $conn->query("SELECT * FROM products WHERE id=$id");
echo json_encode($q->fetch_assoc());
?>
