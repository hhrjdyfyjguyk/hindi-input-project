(function() {
    'use strict';

    const hindiInput = document.getElementById('hindiInput');
    const livePreview = document.getElementById('livePreview');
    const charCount = document.getElementById('charCount');
    const clearBtn = document.getElementById('clearBtn');
    const submitBtn = document.getElementById('submitBtn');
    const serverResult = document.getElementById('serverResult');
    const serverText = document.getElementById('serverText');
    const serverTimestamp = document.getElementById('serverTimestamp');

    function updatePreview() {
        const text = hindiInput.value;
        livePreview.textContent = text;
        charCount.textContent = text.length;
    }

    function clearInput() {
        hindiInput.value = '';
        updatePreview();
        serverResult.style.display = 'none';
        hindiInput.focus();
    }

    async function submitToServer() {
        const text = hindiInput.value.trim();
        
        if (!text) {
            alert('कृपया पहले कुछ टेक्स्ट दर्ज करें');
            return;
        }

        const originalText = submitBtn.innerHTML;
        submitBtn.innerHTML = '<span class="loading"></span> प्रोसेसिंग...';
        submitBtn.disabled = true;

        try {
            const formData = new FormData();
            formData.append('hindiText', text);

            const response = await fetch('process.php', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) {
                throw new Error('Server error');
            }

            const result = await response.json();

            if (result.success) {
                serverText.textContent = result.text;
                serverTimestamp.textContent = `संसाधित: ${result.timestamp}`;
                serverResult.style.display = 'block';
                serverResult.classList.add('fade-in');
            } else {
                throw new Error(result.error || 'Unknown error');
            }
        } catch (error) {
            console.error('Error:', error);
            
            serverText.textContent = text;
            serverTimestamp.textContent = `क्लाइंट से (PHP सर्वर उपलब्ध नहीं): ${new Date().toLocaleString('hi-IN')}`;
            serverResult.style.display = 'block';
            serverResult.classList.add('fade-in');
        } finally {
            submitBtn.innerHTML = originalText;
            submitBtn.disabled = false;
        }
    }

    function sanitizeInput(text) {
        const temp = document.createElement('div');
        temp.textContent = text;
        return temp.innerHTML;
    }

    hindiInput.addEventListener('input', updatePreview);
    clearBtn.addEventListener('click', clearInput);
    submitBtn.addEventListener('click', submitToServer);

    hindiInput.addEventListener('paste', function(e) {
        setTimeout(updatePreview, 0);
    });

    function init() {
        updatePreview();
        hindiInput.focus();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    window.addEventListener('DOMContentLoaded', function() {
        if (typeof FontFace !== 'undefined') {
            console.log('Font loading API available');
        }
    });
})();
