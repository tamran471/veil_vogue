<?php
session_start();
require_once "../config/db.php";
header("Content-Type: application/json");

$user = $_SESSION['user_id'];

// get user cart
$cart = $conn->query("SELECT id FROM carts WHERE user_id=$user");
if ($cart->num_rows == 0) {
    echo json_encode([]);
    exit;
}

$cart_id = $cart->fetch_assoc()['id'];

$sql = "SELECT cart_items.*, products.name, products.price, products.image
        FROM cart_items 
        JOIN products ON products.id = cart_items.product_id
        WHERE cart_items.cart_id=$cart_id";

$res = $conn->query($sql);

$data = [];
while ($r = $res->fetch_assoc()) {
    $data[] = $r;
}

echo json_encode($data);
?>
