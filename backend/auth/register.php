<?php
require_once "../config/db.php";

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $firstName = $_POST['firstName'];
    $lastName = $_POST['lastName'];
    $email = $_POST['regEmail'];
    $password = $_POST['regPassword'];
    $confirm = $_POST['confirmPassword'];
    $phone = $_POST['phone'];

    if ($password !== $confirm) {
        echo "<script>alert('Passwords do not match!'); window.location.href='../../register.html';</script>";
        exit;
    }

    $check = $conn->prepare("SELECT id FROM users WHERE email=?");
    $check->bind_param("s", $email);
    $check->execute();
    $check->store_result();

    if ($check->num_rows > 0) {
        echo "<script>alert('Email already exists!'); window.location.href='../../register.html';</script>";
        exit;
    }

    $hashed = password_hash($password, PASSWORD_DEFAULT);

    $stmt = $conn->prepare("INSERT INTO users(first_name,last_name,email,phone,password) VALUES(?,?,?,?,?)");
    $stmt->bind_param("sssss", $firstName, $lastName, $email, $phone, $hashed);

    if ($stmt->execute()) {
        echo "<script>alert('Registration Successful!'); window.location.href='../../login.html';</script>";
    } else {
        echo "<script>alert('Error!'); window.location.href='../../register.html';</script>";
    }
}
?>
