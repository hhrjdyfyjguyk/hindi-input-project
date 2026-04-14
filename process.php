<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

date_default_timezone_set('Asia/Kolkata');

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
    
    if (strlen($text) > 10000) {
        return false;
    }
    
    return true;
}

function applyChanakyaStyling($text) {
    return $text;
}

function getTimestamp() {
    return date('d/m/Y h:i:s A');
}

$response = [
    'success' => false,
    'text' => '',
    'timestamp' => '',
    'error' => ''
];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        if (isset($_POST['hindiText'])) {
            $hindiText = $_POST['hindiText'];
            
            if (!validateHindiText($hindiText)) {
                throw new Exception('अमान्य टेक्स्ट। कृपया 10,000 वर्णों से कम टेक्स्ट दर्ज करें।');
            }
            
            $sanitizedText = sanitizeInput($hindiText);
            $styledText = applyChanakyaStyling($sanitizedText);
            
            $response['success'] = true;
            $response['text'] = $styledText;
            $response['timestamp'] = getTimestamp();
            $response['server_info'] = 'PHP सर्वर द्वारा संसाधित';
            $response['encoding'] = mb_detect_encoding($hindiText);
            $response['length'] = mb_strlen($hindiText, 'UTF-8');
            
        } else {
            throw new Exception('कोई टेक्स्ट प्राप्त नहीं हुआ');
        }
    } catch (Exception $e) {
        $response['error'] = $e->getMessage();
        $response['timestamp'] = getTimestamp();
    }
} else {
    $response['error'] = 'अमान्य अनुरोध विधि';
    $response['available_methods'] = ['POST'];
}

echo json_encode($response, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
?>
