<?php
require_once '../../config/database.php';
require_once '../../config/session.php';
require_login();

$total=(int)$pdo->query('SELECT COUNT(*) FROM books WHERE status="active"')->fetchColumn();
$available=(int)$pdo->query('SELECT COALESCE(SUM(available_copies),0) FROM books WHERE status="active"')->fetchColumn();
$issued=(int)$pdo->query('SELECT COUNT(*) FROM borrowings WHERE status IN ("issued","overdue")')->fetchColumn();
$overdue=(int)$pdo->query('SELECT COUNT(*) FROM borrowings WHERE due_date<CURDATE() AND status IN ("issued","overdue")')->fetchColumn();
$members=(int)$pdo->query('SELECT COUNT(*) FROM users WHERE role="student"')->fetchColumn();

json_response(['success'=>true,'stats'=>[
    'total_books'=>$total,
    'available_copies'=>$available,
    'issued_books'=>$issued,
    'overdue_books'=>$overdue,
    'members'=>$members
]]);
