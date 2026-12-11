<?php
require_once '../../config/database.php';
require_once '../../config/session.php';
$userId=require_login();
$borrowId=(int)($_POST['borrow_id']??0);

try {
    $pdo->beginTransaction();
    $stmt=$pdo->prepare('SELECT book_id,due_date FROM borrowings WHERE id=? AND user_id=? AND status IN ("issued","overdue") FOR UPDATE');
    $stmt->execute([$borrowId,$userId]);
    $row=$stmt->fetch();
    if(!$row) throw new RuntimeException('Borrowing record not found.');

    $overdue=max(0,(int)$pdo->query('SELECT DATEDIFF(CURDATE(),'. $pdo->quote($row['due_date']) .')')->fetchColumn());
    $fine=$overdue*5;

    $pdo->prepare('UPDATE borrowings SET return_date=CURDATE(),status="returned",fine_amount=? WHERE id=?')->execute([$fine,$borrowId]);
    $pdo->prepare('UPDATE books SET available_copies=available_copies+1 WHERE id=?')->execute([(int)$row['book_id']]);
    $pdo->commit();
    json_response(['success'=>true,'message'=>'Book returned.','fine'=>$fine]);
} catch(Throwable $e) {
    if($pdo->inTransaction()) $pdo->rollBack();
    json_response(['success'=>false,'message'=>$e->getMessage()],422);
}
