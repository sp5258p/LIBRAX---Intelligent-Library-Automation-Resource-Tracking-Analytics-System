<?php
require_once '../../config/database.php';
require_once '../../config/session.php';
$userId=require_login();
$bookId=(int)($_POST['book_id']??0);
$days=max(1,(int)($_POST['days']??14));

try {
    $pdo->beginTransaction();
    $stmt=$pdo->prepare('SELECT available_copies FROM books WHERE id=? AND status="active" FOR UPDATE');
    $stmt->execute([$bookId]);
    $book=$stmt->fetch();
    if(!$book || (int)$book['available_copies']<1) throw new RuntimeException('Book is not available.');

    $stmt=$pdo->prepare('SELECT id FROM borrowings WHERE user_id=? AND book_id=? AND status IN ("issued","overdue") LIMIT 1');
    $stmt->execute([$userId,$bookId]);
    if($stmt->fetch()) throw new RuntimeException('You already borrowed this book.');

    $stmt=$pdo->prepare('INSERT INTO borrowings(user_id,book_id,issue_date,due_date,status,fine_amount) VALUES(?,?,CURDATE(),DATE_ADD(CURDATE(),INTERVAL ? DAY),"issued",0)');
    $stmt->execute([$userId,$bookId,$days]);

    $pdo->prepare('UPDATE books SET available_copies=available_copies-1 WHERE id=?')->execute([$bookId]);
    $pdo->commit();
    json_response(['success'=>true,'message'=>'Book issued successfully.']);
} catch(Throwable $e) {
    if($pdo->inTransaction()) $pdo->rollBack();
    json_response(['success'=>false,'message'=>$e->getMessage()],422);
}
