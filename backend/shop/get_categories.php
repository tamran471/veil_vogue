<?php
require_once "../config/db.php";
header("Content-Type: application/json");

$q = $conn->query("SELECT * FROM categories ORDER BY name ASC");
$cats = [];

while ($r = $q->fetch_assoc()) {
    $cats[] = $r;
}

echo json_encode($cats);
?>
