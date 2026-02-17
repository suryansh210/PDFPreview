document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const loadingEl = document.getElementById('loading');
    const errorContainer = document.getElementById('error-container');
    const errorMessage = document.getElementById('error-message');
    const pdfContainer = document.getElementById('pdf-container');
    const pdfViewer = document.getElementById('pdf-viewer');
    const downloadBtn = document.getElementById('download-btn');

    // Generator Elements
    const generatorContainer = document.getElementById('generator-container');
    const s3Input = document.getElementById('s3-input');
    const generateBtn = document.getElementById('generate-btn');
    const resultArea = document.getElementById('result-area');
    const shareLinkInput = document.getElementById('share-link');
    const copyBtn = document.getElementById('copy-btn');
    const previewLink = document.getElementById('preview-link');
    const showGeneratorBtn = document.getElementById('show-generator-btn');

    // Helper: Show Error
    const showError = (message, showGenBtn = false) => {
        loadingEl.classList.add('hidden');
        pdfContainer.classList.add('hidden');
        generatorContainer.classList.add('hidden');

        errorContainer.classList.remove('hidden');
        errorMessage.textContent = message;
        downloadBtn.style.pointerEvents = 'none';
        downloadBtn.style.opacity = '0.5';

        if (showGenBtn && showGeneratorBtn) {
            showGeneratorBtn.classList.remove('hidden');
            showGeneratorBtn.onclick = showGenerator;
        } else if (showGeneratorBtn) {
            showGeneratorBtn.classList.add('hidden');
        }
    };

    // Helper: Show Generator
    const showGenerator = () => {
        loadingEl.classList.add('hidden');
        pdfContainer.classList.add('hidden');
        errorContainer.classList.add('hidden');
        generatorContainer.classList.remove('hidden');
        downloadBtn.style.display = 'none'; // Hide header download button in generator mode
    };

    // Helper: Safe Base64 Decode
    const safeAtob = (str) => {
        try {
            return atob(str);
        } catch (e) {
            return null;
        }
    };

    // Helper: Safe Base64 Encode
    const safeBtoa = (str) => {
        try {
            return btoa(str);
        } catch (e) {
            return null;
        }
    };

    // --- Generator Logic ---
    if (generateBtn) {
        generateBtn.addEventListener('click', () => {
            const rawUrl = s3Input.value.trim();
            if (!rawUrl) return;

            const base64Url = safeBtoa(rawUrl);
            if (!base64Url) {
                alert("Failed to encode URL.");
                return;
            }

            const currentOrigin = window.location.origin + window.location.pathname;
            const finalLink = `${currentOrigin}?s3Url=${base64Url}`;

            shareLinkInput.value = finalLink;
            previewLink.href = finalLink;
            resultArea.classList.remove('hidden');
        });
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            shareLinkInput.select();
            document.execCommand('copy');
            const originalText = copyBtn.textContent;
            copyBtn.textContent = 'Copied!';
            setTimeout(() => {
                copyBtn.textContent = originalText;
            }, 2000);
        });
    }

    // --- Main Viewer Logic ---
    try {
        const urlParams = new URLSearchParams(window.location.search);
        const s3UrlBase64 = urlParams.get('s3Url');

        // Case 1: No URL provided -> Show Generator
        if (!s3UrlBase64) {
            showGenerator();
            return;
        }

        // Case 2: URL provided -> Try to load
        const pdfUrl = safeAtob(s3UrlBase64);

        if (!pdfUrl) {
            // Check if user possibly passed a raw URL that got broken
            if (s3UrlBase64.startsWith('http')) {
                showError("It looks like you passed a raw URL. Please use the generator to create a valid link.", true);
            } else {
                showError("Invalid link format. Please create a new link.", true);
            }
            return;
        }

        // Validate protocol
        if (!pdfUrl.startsWith('http')) {
            console.warn("Decoded URL does not start with http/https:", pdfUrl);
        }

        // Proceed to load
        pdfViewer.src = pdfUrl;
        downloadBtn.href = pdfUrl;

        // Extract filename
        try {
            const urlPath = new URL(pdfUrl).pathname;
            const fileName = urlPath.split('/').pop();
            if (fileName && fileName.toLowerCase().endsWith('.pdf')) {
                downloadBtn.download = fileName;
            }
        } catch (e) { }

        // Handle iframe load
        pdfViewer.onload = () => {
            loadingEl.classList.add('hidden');
            pdfContainer.classList.remove('hidden');
        };

        pdfViewer.onerror = () => {
            showError("Failed to load PDF preview.", true);
        };

        // Fallback for load detection
        setTimeout(() => {
            if (!pdfContainer.classList.contains('hidden')) return;
            if (!errorContainer.classList.contains('hidden')) return;
            if (!generatorContainer.classList.contains('hidden')) return;

            loadingEl.classList.add('hidden');
            pdfContainer.classList.remove('hidden');
        }, 2000);

    } catch (err) {
        console.error(err);
        showError("An unexpected error occurred.", true);
    }
});
