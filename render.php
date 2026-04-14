<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

function sanitizeInput($data) {
    $data = trim($data);
    $data = stripslashes($data);
    $data = htmlspecialchars($data, ENT_QUOTES, 'UTF-8');
    return $data;
}

function validateHindiText($text) {
    if (empty($text)) {
        return false;
    }
    
    if (mb_strlen($text, 'UTF-8') > 5000) {
        return false;
    }
    
    return true;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        $input = file_get_contents('php://input');
        
        if (!empty($input)) {
            $data = json_decode($input, true);
            $hindiText = isset($data['hindiText']) ? $data['hindiText'] : '';
        } else {
            $hindiText = isset($_POST['hindiText']) ? $_POST['hindiText'] : '';
        }
        
        $hindiText = trim($hindiText);
        
        if (empty($hindiText)) {
            echo json_encode([
                'success' => false,
                'error' => 'No text provided'
            ]);
            exit;
        }
        
        if (!validateHindiText($hindiText)) {
            echo json_encode([
                'success' => false,
                'error' => 'Invalid text length or format'
            ]);
            exit;
        }
        
        $sanitizedText = sanitizeInput($hindiText);
        
        $response = [
            'success' => true,
            'text' => $sanitizedText,
            'timestamp' => date('Y-m-d H:i:s'),
            'font' => 'Chanakya',
            'charCount' => mb_strlen($sanitizedText, 'UTF-8'),
            'wordCount' => count(preg_split('/\s+/', $sanitizedText, -1, PREG_SPLIT_NO_EMPTY))
        ];
        
        echo json_encode($response, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
        
    } catch (Exception $e) {
        echo json_encode([
            'success' => false,
            'error' => 'Server error: ' . $e->getMessage()
        ]);
    }
} else {
    echo json_encode([
        'success' => false,
        'error' => 'Invalid request method. Use POST.'
    ]);
}
?>
