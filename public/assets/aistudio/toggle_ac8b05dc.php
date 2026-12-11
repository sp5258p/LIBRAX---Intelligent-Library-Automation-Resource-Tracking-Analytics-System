<?php
require_once '../../config/database.php';
require_once '../../config/session.php';
$userId=require_login();
$bookId=(int)($_POST['book_id']??0);

$stmt=$pdo->prepare('SELECT id FROM favorites WHERE user_id=? AND book_id=?');
$stmt->execute([$userId,$bookId]);
if($stmt->fetch()){
    $pdo->prepare('DELETE FROM favorites WHERE user_id=? AND book_id=?')->execute([$userId,$bookId]);
    json_response(['success'=>true,'favorite'=>false]);
}
$pdo->prepare('INSERT INTO favorites(user_id,book_id) VALUES(?,?)')->execute([$userId,$bookId]);
json_response(['success'=>true,'favorite'=>true]);
