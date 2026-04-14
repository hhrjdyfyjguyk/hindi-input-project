<?php
/**
 * Chanakya Hindi Input - Server Side Processing
 * Receives Hindi text and returns it with Chanakya font styling
 */

// Set headers for JSON response and CORS
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// Error handling
set_error_handler(function($errno, $errstr, $errfile, $errline) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Server error occurred'
    ]);
    exit;
});

// Check if request method is POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Method not allowed. Use POST request.'
    ]);
    exit;
}

// Get and validate input
$hindiText = isset($_POST['hindi_text']) ? $_POST['hindi_text'] : '';

// Trim whitespace
$hindiText = trim($hindiText);

// Validate input
if (empty($hindiText)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'No text provided. Please enter Hindi text.'
    ]);
    exit;
}

// Check for maximum length (prevent abuse)
$maxLength = 5000;
if (strlen($hindiText) > $maxLength) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Text too long. Maximum ' . $maxLength . ' characters allowed.'
    ]);
    exit;
}

// Sanitize input - remove potentially harmful content
// Keep Hindi Unicode range and basic punctuation
$sanitizedText = preg_replace('/[^ऀ-ॿ\s\p{P}]/u', '', $hindiText);

// If sanitization removed everything, use original with basic escaping
if (empty($sanitizedText)) {
    $sanitizedText = htmlspecialchars($hindiText, ENT_QUOTES, 'UTF-8');
} else {
    // Apply HTML escaping for safe output
    $sanitizedText = htmlspecialchars($sanitizedText, ENT_QUOTES, 'UTF-8');
}

// Convert newlines to <br> tags for display
$formattedText = nl2br($sanitizedText);

// Prepare response
$response = [
    'success' => true,
    'text' => $formattedText,
    'original_length' => strlen($hindiText),
    'processed_at' => date('Y-m-d H:i:s'),
    'font' => 'Chanakya'
];

// Send response
echo json_encode($response, JSON_UNESCAPED_UNICODE);
exit;
?>
