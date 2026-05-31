<?php

function sanitize($str) {
    return htmlspecialchars(trim($str), ENT_QUOTES, "UTF-8");
}

function isLoggedIn() {
    return isset($_SESSION['user_id']);
}

function isAdmin() {
    return isset($_SESSION['is_admin']) && $_SESSION['is_admin'] == 1;
}

?>
