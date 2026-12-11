<?php
require_once '../../config/database.php';
require_once '../../config/session.php';
$id=require_login();
$name=trim($_POST['name']??'');
$phone=trim($_POST['phone']??'');
if($name==='') json_response(['success'=>false,'message'=>'Name required.'],422);
$stmt=$pdo->prepare('UPDATE users SET name=?,phone=? WHERE id=?');
$stmt->execute([$name,$phone,$id]);
json_response(['success'=>true,'message'=>'Profile updated.']);
