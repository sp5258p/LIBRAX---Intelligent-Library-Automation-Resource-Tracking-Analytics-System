<?php
require_once '../../config/database.php';
$id=(int)($_GET['id'] ?? 0);
$stmt=$pdo->prepare('SELECT * FROM books WHERE id=? AND status="active" LIMIT 1');
$stmt->execute([$id]);
$book=$stmt->fetch();
if(!$book) json_response(['success'=>false,'message'=>'Book not found.'],404);
json_response(['success'=>true,'book'=>$book]);
