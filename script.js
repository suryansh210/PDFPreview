document.addEventListener('DOMContentLoaded', () => {
    const loadingEl = document.getElementById('loading');
    const errorContainer = document.getElementById('error-container');
    const pdfContainer = document.getElementById('pdf-container');
    const pdfViewer = document.getElementById('pdf-viewer');
    const downloadBtn = document.getElementById('download-btn');
    const errorMessage = document.getElementById('error-message');

    // Helper to show error
    const showError = (message) => {
        loadingEl.classList.add('hidden');
        pdfContainer.classList.add('hidden');
        errorContainer.classList.remove('hidden');
        errorMessage.textContent = message;
        downloadBtn.style.pointerEvents = 'none';
        downloadBtn.style.opacity = '0.5';
    };

    // Helper to decode Base64 safely
    const safeAtob = (str) => {
        try {
            return atob(str);
        } catch (e) {
            return null;
        }
    };

    // Main logic
    try {
        // Get query params
        const urlParams = new URLSearchParams(window.location.search);
        const s3UrlBase64 = urlParams.get('s3Url');

        if (!s3UrlBase64) {
            showError("No document URL provided.");
            return;
        }

        // Decode URL
        const pdfUrl = safeAtob(s3UrlBase64);

        if (!pdfUrl) {
            showError("Invalid document URL format.");
            return;
        }

        // Validate if it looks like a URL (basic check)
        if (!pdfUrl.startsWith('http')) {
             console.warn("Decoded URL does not start with http/https:", pdfUrl);
             // Proceeding anyway as it might be a relative path or other protocol, but logging warning
        }

        // Set iframe source
        // Google Docs Viewer could be used as fallback for mobile compatibility if needed, 
        // but direct embedding is requested.
        pdfViewer.src = pdfUrl;

        // Setup download button
        downloadBtn.href = pdfUrl;
        
        // Attempt to extract filename from URL for download attribute
        try {
            const urlPath = new URL(pdfUrl).pathname;
            const fileName = urlPath.split('/').pop();
            if (fileName && fileName.toLowerCase().endsWith('.pdf')) {
                downloadBtn.download = fileName;
            }
        } catch (e) {
            // Fallback to default 'document.pdf' already set in HTML
        }

        // Handle iframe load
        pdfViewer.onload = () => {
            loadingEl.classList.add('hidden');
            pdfContainer.classList.remove('hidden');
        };

        // Handle iframe error (limited due to cross-origin, but we can try)
        pdfViewer.onerror = () => {
            showError("Failed to load PDF preview.");
        };

        // Fallback: If iframe doesn't trigger onload within reasonable time (e.g., 2s), show it anyway
        // This is because some browsers/extensions might block onload for PDF plugins
        setTimeout(() => {
            if (!pdfContainer.classList.contains('hidden')) return;
            if (!errorContainer.classList.contains('hidden')) return;
            
            loadingEl.classList.add('hidden');
            pdfContainer.classList.remove('hidden');
        }, 2000);

    } catch (err) {
        console.error(err);
        showError("An unexpected error occurred.");
    }
});
