<?php
// Copy this file to backend/config/db.php and fill in your local database credentials.
$host = "localhost";
$user = "root";
$pass = "your_database_password";
$dbname = "veil_vogue";

$conn = mysqli_connect($host, $user, $pass, $dbname);

if (!$conn) {
    die("Connection failed: " . mysqli_connect_error());
}

mysqli_set_charset($conn, "utf8");
?>
