/**
 * Chanakya Hindi Input Application
 * JavaScript for handling user input and server communication
 */

document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const hindiInput = document.getElementById('hindiInput');
    const livePreview = document.getElementById('livePreview');
    const charCount = document.getElementById('charCount');
    const submitBtn = document.getElementById('submitBtn');
    const clearBtn = document.getElementById('clearBtn');
    const serverResponse = document.getElementById('serverResponse');
    const responseContent = document.getElementById('responseContent');

    /**
     * Update the live preview with user input
     */
    function updatePreview() {
        const text = hindiInput.value.trim();
        
        // Update character count
        charCount.textContent = hindiInput.value.length;
        
        // Update preview
        if (text === '') {
            livePreview.innerHTML = '<span class="placeholder">Your text will appear here...</span>';
        } else {
            // Escape HTML to prevent XSS
            const escapedText = escapeHtml(text);
            livePreview.innerHTML = escapedText;
        }
    }

    /**
     * Escape HTML special characters
     * @param {string} text - Raw text input
     * @returns {string} - Escaped text
     */
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Clear all input and preview
     */
    function clearAll() {
        hindiInput.value = '';
        updatePreview();
        serverResponse.classList.add('hidden');
        responseContent.innerHTML = '';
        hindiInput.focus();
    }

    /**
     * Submit text to server
     */
    async function submitToServer() {
        const text = hindiInput.value.trim();
        
        if (!text) {
            alert('Please enter some Hindi text before submitting.');
            hindiInput.focus();
            return;
        }

        // Show loading state
        submitBtn.classList.add('loading');
        submitBtn.disabled = true;

        try {
            const response = await fetch('process.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: 'hindi_text=' + encodeURIComponent(text)
            });

            if (!response.ok) {
                throw new Error('Server error: ' + response.status);
            }

            const data = await response.json();

            if (data.success) {
                // Display server response
                responseContent.innerHTML = escapeHtml(data.text);
                serverResponse.classList.remove('hidden');
                
                // Scroll to response
                serverResponse.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            } else {
                alert('Error: ' + (data.error || 'Unknown error occurred'));
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Failed to connect to server. Please try again later.');
        } finally {
            // Remove loading state
            submitBtn.classList.remove('loading');
            submitBtn.disabled = false;
        }
    }

    /**
     * Debounce function to limit rapid function calls
     * @param {Function} func - Function to debounce
     * @param {number} wait - Milliseconds to wait
     * @returns {Function} - Debounced function
     */
    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Event Listeners
    
    // Real-time preview with debounce for performance
    hindiInput.addEventListener('input', debounce(updatePreview, 100));
    
    // Immediate update for better responsiveness
    hindiInput.addEventListener('keyup', updatePreview);
    hindiInput.addEventListener('paste', function() {
        setTimeout(updatePreview, 0);
    });

    // Button actions
    submitBtn.addEventListener('click', submitToServer);
    clearBtn.addEventListener('click', clearAll);

    // Keyboard shortcuts
    hindiInput.addEventListener('keydown', function(e) {
        // Ctrl/Cmd + Enter to submit
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            submitToServer();
        }
        // Escape to clear
        if (e.key === 'Escape') {
            clearAll();
        }
    });

    // Initialize
    updatePreview();
    hindiInput.focus();

    // Log initialization
    console.log('Chanakya Hindi Input Application initialized');
});
