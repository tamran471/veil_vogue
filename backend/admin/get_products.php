<?php
session_start();
require_once "../config/db.php";
header("Content-Type: application/json");

$q = $conn->query("SELECT * FROM products ORDER BY id DESC");
$data = [];
while ($row = $q->fetch_assoc()) $data[] = $row;

echo json_encode($data);
?>
