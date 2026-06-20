/**
 * PolyGlot - Language Translation Tool Frontend Script
 * Handles UI interactions, API communications, and speech synthesis.
 * Pure Vanilla JavaScript implementation.
 */

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements - Using exact requested IDs
    const sourceLangSelect = document.getElementById('source-lang');
    const targetLangSelect = document.getElementById('target-lang');
    const swapBtn = document.getElementById('swap-btn');
    const sourceText = document.getElementById('source-text');
    const outputText = document.getElementById('output-text');
    const charCountSpan = document.getElementById('char-count');
    const clearBtn = document.getElementById('clear-btn');
    const ttsBtn = document.getElementById('tts-btn');
    const copyBtn = document.getElementById('copy-btn');
    const translateBtn = document.getElementById('translate-btn');
    const errorBox = document.getElementById('error-box');
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');

    // Constants
    const PLACEHOLDER_HTML = '<span class="placeholder-text">Translation will appear here...</span>';
    
    let isTranslating = false;
    let toastTimeout = null;
    let ttsUtterance = null;

    // Helper functions for output text handling
    function getOutputValue() {
        const hasPlaceholder = outputText.querySelector('.placeholder-text');
        return hasPlaceholder ? '' : outputText.textContent.trim();
    }

    function setOutputValue(value) {
        if (!value || value.trim() === '') {
            outputText.innerHTML = PLACEHOLDER_HTML;
            toggleOutputActionButtons(false);
        } else {
            outputText.textContent = value.trim();
            toggleOutputActionButtons(true);
        }
    }

    // Toggle Copy and TTS button states
    function toggleOutputActionButtons(enable) {
        copyBtn.disabled = !enable;
        ttsBtn.disabled = !enable;
    }

    // Show/Hide Error Message Box
    function showError(message) {
        if (message) {
            errorBox.textContent = message;
            errorBox.classList.remove('hidden');
        } else {
            errorBox.textContent = '';
            errorBox.classList.add('hidden');
        }
    }

    // Toast Notification System
    function showToast(message) {
        toastMessage.textContent = message;
        toast.classList.remove('hidden');

        if (toastTimeout) {
            clearTimeout(toastTimeout);
        }

        // Hide toast after 2 seconds
        toastTimeout = setTimeout(() => {
            toast.classList.add('hidden');
        }, 2000);
    }

    // Character Counter Utility
    function updateCharCounter() {
        const textLength = sourceText.value.length;
        charCountSpan.textContent = `${textLength} / 5000`;
        
        // Red color warning if near limit (4500+)
        if (textLength >= 4500) {
            charCountSpan.classList.add('limit-warning');
        } else {
            charCountSpan.classList.remove('limit-warning');
        }
    }

    // Input text field listeners
    sourceText.addEventListener('input', () => {
        updateCharCounter();
        // If input is empty, clear output box and errors
        if (sourceText.value.trim() === '') {
            setOutputValue('');
            showError(null);
        }
    });

    // Clear / Reset Functionality
    clearBtn.addEventListener('click', () => {
        sourceText.value = '';
        setOutputValue('');
        showError(null);
        updateCharCounter();

        // Speech Cancellation
        if (window.speechSynthesis && window.speechSynthesis.speaking) {
            window.speechSynthesis.cancel();
            resetTTSBtnIcon();
        }
        showToast('All fields cleared');
    });

    // Copy Translation to Clipboard
    copyBtn.addEventListener('click', async () => {
        const textToCopy = getOutputValue();
        if (!textToCopy) return;

        try {
            await navigator.clipboard.writeText(textToCopy);
            showToast('Copied to clipboard!');
        } catch (err) {
            // Fallback selection copy for older environments
            try {
                const range = document.createRange();
                range.selectNodeContents(outputText);
                const selection = window.getSelection();
                selection.removeAllRanges();
                selection.addRange(range);
                document.execCommand('copy');
                selection.removeAllRanges();
                showToast('Copied to clipboard!');
            } catch (fallbackErr) {
                showToast('Failed to copy text');
            }
        }
    });

    // Swap Languages & Text Content
    swapBtn.addEventListener('click', () => {
        const sourceVal = sourceLangSelect.value;
        const targetVal = targetLangSelect.value;

        // Swapping dropdowns - Auto-detect edge case handling
        if (sourceVal === 'auto') {
            sourceLangSelect.value = targetVal;
            targetLangSelect.value = (targetVal === 'en') ? 'es' : 'en';
        } else {
            sourceLangSelect.value = targetVal;
            targetLangSelect.value = sourceVal;
        }

        // Swapping Text content
        const sourceTextVal = sourceText.value;
        const targetTextVal = getOutputValue();

        sourceText.value = targetTextVal;
        setOutputValue(sourceTextVal);

        updateCharCounter();
        showError(null); // Clear errors on swap
        showToast('Languages and text swapped');
    });

    // Text to Speech using Web Speech API
    ttsBtn.addEventListener('click', () => {
        const text = getOutputValue();
        const langCode = targetLangSelect.value;

        if (!text) return;

        // Browser support check
        if (!('speechSynthesis' in window)) {
            showToast('Speech synthesis not supported in this browser');
            return;
        }

        // Toggle playback
        if (window.speechSynthesis.speaking) {
            window.speechSynthesis.cancel();
            resetTTSBtnIcon();
            return;
        }

        ttsUtterance = new SpeechSynthesisUtterance(text);
        ttsUtterance.lang = langCode;

        // Toggle icon visual
        ttsBtn.innerHTML = '<i class="fa-solid fa-circle-stop"></i> Stop';
        ttsBtn.style.color = 'var(--accent-secondary)';

        ttsUtterance.onend = () => {
            resetTTSBtnIcon();
        };

        ttsUtterance.onerror = (e) => {
            console.error('Speech Synthesis Error:', e);
            resetTTSBtnIcon();
            showToast('Speech playback encountered an error');
        };

        window.speechSynthesis.speak(ttsUtterance);
    });

    function resetTTSBtnIcon() {
        ttsBtn.innerHTML = '<i class="fa-solid fa-volume-high"></i> Listen';
        ttsBtn.style.color = '';
    }

    // Call Backend API to Translate
    async function translate() {
        const text = sourceText.value.trim();
        const sourceLang = sourceLangSelect.value;
        const targetLang = targetLangSelect.value;

        // Clean previous errors
        showError(null);

        // Validation check
        if (!text) {
            showError('Please enter some text to translate.');
            return;
        }

        if (isTranslating) return;

        // Set Loading State
        isTranslating = true;
        translateBtn.disabled = true;
        translateBtn.innerHTML = '<div class="loading-spinner"></div> Translating...';
        setOutputValue('');

        try {
            const response = await fetch('/translate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    text: text,
                    source_lang: sourceLang,
                    target_lang: targetLang
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Server error occurred during translation');
            }

            // Success output
            setOutputValue(result.translation);

        } catch (error) {
            console.error('Translation error:', error);
            setOutputValue('');
            showError(error.message || 'API connection failed. Please check your network connection.');
        } finally {
            // Reset state
            isTranslating = false;
            translateBtn.disabled = false;
            translateBtn.innerHTML = '<i class="fa-solid fa-wand-magic-sparkles"></i> Translate Text';
        }
    }

    // Trigger translate listeners
    translateBtn.addEventListener('click', translate);

    // Support keyboard shortcut (Ctrl + Enter) inside input box
    sourceText.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.key === 'Enter') {
            e.preventDefault();
            translate();
        }
    });

    // Initialize character counter
    updateCharCounter();
});
