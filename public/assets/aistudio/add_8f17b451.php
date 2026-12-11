<?php
require_once '../../config/database.php';
require_once '../../config/session.php';
$id=require_login();

$stmt=$pdo->prepare('SELECT role FROM users WHERE id=?');
$stmt->execute([$id]);
$role=$stmt->fetchColumn();
if (!in_array($role,['admin','librarian'],true)) json_response(['success'=>false,'message'=>'Permission denied.'],403);

$title=trim($_POST['title']??'');
$author=trim($_POST['author']??'');
$category=trim($_POST['category']??'');
$copies=max(1,(int)($_POST['copies']??1));
if($title===''||$author==='') json_response(['success'=>false,'message'=>'Title and author are required.'],422);

$stmt=$pdo->prepare('INSERT INTO books(title,author,category,description,rating,pages,publication_year,language,total_copies,available_copies,cover_class,cover_icon,status) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)');
$stmt->execute([$title,$author,$category,$_POST['description']??'',(float)($_POST['rating']??0),(int)($_POST['pages']??0),(int)($_POST['year']??0),$_POST['language']??'English',$copies,$copies,$_POST['cover_class']??'c1',$_POST['cover_icon']??'fa-book','active']);
json_response(['success'=>true,'message'=>'Book added.','id'=>(int)$pdo->lastInsertId()]);
