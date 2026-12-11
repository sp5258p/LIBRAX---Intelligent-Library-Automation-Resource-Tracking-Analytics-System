<?php
require_once '../../config/database.php';
require_once '../../config/session.php';
$userId=require_login();
$stmt=$pdo->prepare('SELECT b.* FROM wishlist w JOIN books b ON b.id=w.book_id WHERE w.user_id=? ORDER BY w.created_at DESC');
$stmt->execute([$userId]);
json_response(['success'=>true,'books'=>$stmt->fetchAll()]);
