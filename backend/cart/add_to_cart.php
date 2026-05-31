<?php
session_start();
require_once "../config/db.php";

$user = $_SESSION['user_id'];
$product = $_POST['product_id'];
$qty = $_POST['qty'];

$q = $conn->query("SELECT * FROM carts WHERE user_id=$user");

if ($q->num_rows == 0) {
    $conn->query("INSERT INTO carts(user_id) VALUES ($user)");
    $cartId = $conn->insert_id;
} else {
    $cartId = $q->fetch_assoc()['id'];
}

$stmt = $conn->prepare("INSERT INTO cart_items(cart_id,product_id,qty) VALUES (?,?,?)");
$stmt->bind_param("iii", $cartId, $product, $qty);
$stmt->execute();

echo "success";
?>
