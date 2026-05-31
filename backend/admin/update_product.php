<?php
require_once "../config/db.php";

$id = $_POST['id'];
$name = $_POST['name'];
$price = $_POST['price'];
$main = $_POST['mainCategory'];
$sub = $_POST['subCategory'];
$desc = $_POST['description'];
$stock = $_POST['stock'];
$material = $_POST['material'];
$image = $_POST['image'];

$stmt = $conn->prepare("UPDATE products 
SET name=?, price=?, main_category=?, sub_category=?, description=?, stock=?, material=?, image=? 
WHERE id=?");

$stmt->bind_param("sdsssissi", 
    $name, $price, $main, $sub, $desc, $stock, $material, $image, $id
);

if ($stmt->execute()) {
    echo "success";
} else {
    echo "error";
}
?>
