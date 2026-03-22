<?php
/**
 * Optional save.php script
 * Allows saving anonymized images to the server filesystem.
 */

// Target directory
$upload_dir = 'results/';

// Create folder if it doesn't exist
if (!file_exists($upload_dir)) {
    mkdir($upload_dir, 0777, true);
}

// Check for JSON input
$post_data = json_decode(file_get_contents('php://input'), true);

if (isset($post_data['image']) && isset($post_data['name'])) {
    $img_data = $post_data['image'];
    $img_name = $post_data['name'];
    
    // Remove data:image/jpeg;base64, header
    $img_data = str_replace('data:image/jpeg;base64,', '', $img_data);
    $img_data = str_replace(' ', '+', $img_data);
    $data = base64_decode($img_data);
    
    // Sanitize filename (e.g. anon_image01.jpg)
    $file_path = $upload_dir . preg_replace('/[^a-zA-Z0-9_-]/', '', $img_name) . '.jpg';
    
    if (file_put_contents($file_path, $data)) {
        header('Content-Type: application/json');
        echo json_encode(['status' => 'success', 'path' => $file_path]);
    } else {
        http_response_code(500);
        header('Content-Type: application/json');
        echo json_encode(['status' => 'error', 'message' => 'Failed to write file to disk.']);
    }
} else {
    http_response_code(400);
    header('Content-Type: application/json');
    echo json_encode(['status' => 'error', 'message' => 'Invalid data provided.']);
}
