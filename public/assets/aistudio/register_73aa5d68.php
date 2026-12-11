<?php
require_once '../../config/database.php';
require_once '../../config/session.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_response(['success'=>false,'message'=>'POST required.'],405);

$name = trim($_POST['name'] ?? '');
$email = strtolower(trim($_POST['email'] ?? ''));
$phone = trim($_POST['phone'] ?? '');
$password = $_POST['password'] ?? '';

if ($name === '' || !filter_var($email,FILTER_VALIDATE_EMAIL) || strlen($password) < 6) {
    json_response(['success'=>false,'message'=>'Name, valid email and password of at least 6 characters are required.'],422);
}

$check = $pdo->prepare('SELECT id FROM users WHERE email=? LIMIT 1');
$check->execute([$email]);
if ($check->fetch()) json_response(['success'=>false,'message'=>'Email is already registered.'],409);

$hash = password_hash($password, PASSWORD_DEFAULT);
$stmt = $pdo->prepare('INSERT INTO users (name,email,phone,password,role,status) VALUES (?,?,?,?,?,?)');
$stmt->execute([$name,$email,$phone,$hash,'student','active']);

json_response(['success'=>true,'message'=>'Registration successful.','user_id'=>(int)$pdo->lastInsertId()]);
