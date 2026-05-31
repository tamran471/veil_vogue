<?php
require_once "../config/db.php";
header("Content-Type: application/json");

$q = $conn->query("SELECT * FROM products ORDER BY id DESC");
$rows = [];

while ($r = $q->fetch_assoc()) {
    $rows[] = $r;
}

echo json_encode($rows);
?>
