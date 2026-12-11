<?php
require_once '../../config/database.php';
require_once '../../config/session.php';
$userId=require_login();

$pdo->exec('UPDATE borrowings SET status="overdue", fine_amount=GREATEST(0,DATEDIFF(CURDATE(),due_date)*5) WHERE status="issued" AND due_date<CURDATE()');

$stmt=$pdo->prepare('SELECT br.*,b.title,b.author,b.category FROM borrowings br JOIN books b ON b.id=br.book_id WHERE br.user_id=? ORDER BY br.created_at DESC');
$stmt->execute([$userId]);
json_response(['success'=>true,'borrowings'=>$stmt->fetchAll()]);
