<?php
require_once '../../config/database.php';
header('Content-Type: application/json; charset=utf-8');

$q = trim($_GET['q'] ?? '');
$category = trim($_GET['category'] ?? '');

$sql = 'SELECT id,title,author,category,description,rating,pages,publication_year AS year,language,total_copies,available_copies,cover_class AS coverClass,cover_icon AS coverIcon FROM books WHERE status="active"';
$params=[];

if ($q !== '') {
    $sql .= ' AND (title LIKE ? OR author LIKE ? OR category LIKE ?)';
    $like="%{$q}%";
    array_push($params,$like,$like,$like);
}
if ($category !== '') {
    $sql .= ' AND category=?';
    $params[]=$category;
}
$sql .= ' ORDER BY rating DESC,title ASC';

$stmt=$pdo->prepare($sql);
$stmt->execute($params);
json_response(['success'=>true,'books'=>$stmt->fetchAll()]);
