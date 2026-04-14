document.addEventListener('DOMContentLoaded', function() {
    const hindiInput = document.getElementById('hindiInput');
    const liveDisplay = document.getElementById('liveDisplay');
    const textForm = document.getElementById('textForm');
    const hiddenText = document.getElementById('hiddenText');
    const serverResponse = document.getElementById('serverResponse');
    const submitBtn = document.getElementById('submitBtn');

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function updateLiveDisplay() {
        const text = hindiInput.value;
        if (text.trim()) {
            liveDisplay.innerHTML = escapeHtml(text);
        } else {
            liveDisplay.innerHTML = '';
        }
    }

    hindiInput.addEventListener('input', updateLiveDisplay);

    hindiInput.addEventListener('keydown', function(e) {
        if (e.key === 'Tab') {
            e.preventDefault();
            const start = this.selectionStart;
            const end = this.selectionEnd;
            this.value = this.value.substring(0, start) + '    ' + this.value.substring(end);
            this.selectionStart = this.selectionEnd = start + 4;
            updateLiveDisplay();
        }
    });

    textForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const text = hindiInput.value.trim();
        
        if (!text) {
            alert('Please enter some Hindi text before submitting.');
            return;
        }

        hiddenText.value = text;
        
        serverResponse.classList.add('show');
        serverResponse.innerHTML = '<p class="loading">Processing on server...</p>';

        const formData = new FormData(textForm);

        fetch('render.php', {
            method: 'POST',
            body: formData
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Server error: ' + response.status);
            }
            return response.json();
        })
        .then(data => {
            if (data.success) {
                serverResponse.innerHTML = `
                    <h3>Server Rendered Text (Chanakya Font):</h3>
                    <div class="server-text">${escapeHtml(data.text)}</div>
                    <p style="margin-top: 10px; font-size: 12px; color: #666;">
                        Timestamp: ${data.timestamp}
                    </p>
                `;
            } else {
                serverResponse.innerHTML = `<p style="color: red;">Error: ${escapeHtml(data.error)}</p>`;
            }
        })
        .catch(error => {
            serverResponse.innerHTML = `
                <p style="color: red;">Error connecting to server: ${escapeHtml(error.message)}</p>
                <p style="font-size: 12px; color: #666; margin-top: 10px;">
                    Note: PHP server is required for server-side rendering.
                </p>
            `;
        });
    });

    hindiInput.focus();
});
