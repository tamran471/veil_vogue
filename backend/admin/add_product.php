<?php
session_start();
require_once "../config/db.php";

$name = $_POST['name'];
$price = $_POST['price'];
$main = $_POST['mainCategory'];
$sub = $_POST['subCategory'];
$desc = $_POST['description'];
$stock = $_POST['stock'];
$material = $_POST['material'];
$image = $_POST['image'];

$stmt = $conn->prepare("INSERT INTO products(name,price,main_category,sub_category,description,stock,material,image)
VALUES (?,?,?,?,?,?,?,?)");

$stmt->bind_param("sdsssiss", $name, $price, $main, $sub, $desc, $stock, $material, $image);

if ($stmt->execute()) {
    echo "success";
} else {
    echo "error";
}
?>
