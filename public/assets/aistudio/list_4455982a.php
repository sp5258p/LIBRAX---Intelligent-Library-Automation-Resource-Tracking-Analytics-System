<?php
require_once '../../config/database.php';
require_once '../../config/session.php';
$userId=require_login();
$stmt=$pdo->prepare('SELECT b.* FROM favorites f JOIN books b ON b.id=f.book_id WHERE f.user_id=? ORDER BY f.created_at DESC');
$stmt->execute([$userId]);
json_response(['success'=>true,'books'=>$stmt->fetchAll()]);
