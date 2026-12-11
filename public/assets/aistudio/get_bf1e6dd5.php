<?php
require_once '../../config/database.php';
require_once '../../config/session.php';
$id=require_login();
$stmt=$pdo->prepare('SELECT id,name,email,phone,role,status,member_id,avatar,created_at FROM users WHERE id=?');
$stmt->execute([$id]);
json_response(['success'=>true,'user'=>$stmt->fetch()]);
