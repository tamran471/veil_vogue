<?php
session_start();
require_once "../config/db.php";

$user = $_SESSION['user_id'];
$total = $_POST['total'];

$conn->query("INSERT INTO orders (user_id, total, payment_method) VALUES ($user, $total, 'COD')");
$orderId = $conn->insert_id;

$cart = $conn->query("SELECT id FROM carts WHERE user_id=$user")->fetch_assoc()['id'];

$items = $conn->query("SELECT * FROM cart_items WHERE cart_id=$cart");

while ($i = $items->fetch_assoc()) {
    $p = $i['product_id'];
    $qty = $i['qty'];
    $price = $conn->query("SELECT price FROM products WHERE id=$p")->fetch_assoc()['price'];

    $conn->query("INSERT INTO order_items(order_id,product_id,qty,price)
                  VALUES ($orderId,$p,$qty,$price)");
}

$conn->query("DELETE FROM cart_items WHERE cart_id=$cart");

echo $orderId;
?>
