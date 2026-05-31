<?php
session_start();
require_once "../config/db.php";

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $email = $_POST['email'];
    $password = $_POST['password'];

    $stmt = $conn->prepare("SELECT id, first_name, last_name, password, is_admin FROM users WHERE email=?");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $stmt->store_result();

    if ($stmt->num_rows === 1) {
        $stmt->bind_result($id, $first, $last, $hashed, $admin);
        $stmt->fetch();

        if (password_verify($password, $hashed)) {
            $_SESSION['user_id'] = $id;
            $_SESSION['user_name'] = $first . " " . $last;
            $_SESSION['is_admin'] = $admin;

            if ($admin == 1) {
                echo "<script>alert('Welcome Admin'); window.location.href='../../admin.html';</script>";
            } else {
                echo "<script>alert('Login Successful'); window.location.href='../../index.html';</script>";
            }
            exit;
        }
    }

    echo "<script>alert('Invalid credentials!'); window.location.href='../../login.html';</script>";
}
?>
