<?php
require_once '../../config/database.php';
require_once '../../config/session.php';

$id = current_user_id();
if (!$id) json_response(['success'=>true,'authenticated'=>false]);

$stmt=$pdo->prepare('SELECT id,name,email,phone,role,status,member_id,avatar FROM users WHERE id=? LIMIT 1');
$stmt->execute([$id]);
$user=$stmt->fetch();

json_response(['success'=>true,'authenticated'=>(bool)$user,'user'=>$user ?: null]);
