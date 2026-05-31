<?php
session_start();
require_once "../config/db.php";

$name = $_POST['name'] ?? '';

if ($name == '') {
    echo "error";
    exit;
}

$stmt = $conn->prepare("INSERT INTO categories(name) VALUES(?)");
$stmt->bind_param("s", $name);
$stmt->execute();

echo "success";
?>
