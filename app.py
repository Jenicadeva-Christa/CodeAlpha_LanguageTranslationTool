"""
CodeAlpha Language Translation Tool
==================================
A clean, professional, Flask-based desktop/web translation application.
Uses deep-translator for stable, free, and robust translation service.

Author: Antigravity AI
Date: June 2026
"""

import os
from flask import Flask, render_template, request, jsonify
from deep_translator import GoogleTranslator
from deep_translator.exceptions import LanguageNotSupportedException, TranslationNotFound

app = Flask(__name__)

# Fallback dictionary of common languages in case the dynamic fetch fails (e.g., offline mode)
FALLBACK_LANGUAGES = {
    "arabic": "ar",
    "bengali": "bn",
    "chinese (simplified)": "zh-CN",
    "chinese (traditional)": "zh-TW",
    "dutch": "nl",
    "english": "en",
    "french": "fr",
    "german": "de",
    "greek": "el",
    "hindi": "hi",
    "italian": "it",
    "japanese": "ja",
    "korean": "ko",
    "portuguese": "pt",
    "russian": "ru",
    "spanish": "es",
    "turkish": "tr",
    "vietnamese": "vi"
}


def get_supported_languages_list():
    """
    Fetch supported languages from deep-translator dynamically.
    Returns a sorted list of dictionaries with 'name' and 'code' keys.
    """
    try:
        # Try fetching the dynamically updated list of languages
        langs_dict = GoogleTranslator().get_supported_languages(as_dict=True)
    except Exception as e:
        # Fallback to local copy if network fails during startup
        print(f"Error fetching languages dynamically: {e}. Using fallback list.")
        langs_dict = FALLBACK_LANGUAGES

    # Format language names for display (Title Case) and sort alphabetically
    formatted_languages = []
    for name, code in langs_dict.items():
        formatted_languages.append({
            "name": name.title(),
            "code": code
        })

    # Sort alphabetically by language name
    formatted_languages.sort(key=lambda x: x["name"])
    return formatted_languages


@app.route("/")
def index():
    """
    Renders the main translation tool page with dynamic dropdown lists.
    """
    languages = get_supported_languages_list()
    return render_template("index.html", languages=languages)


@app.route("/translate", methods=["POST"])
def translate_text():
    """
    Handles translation requests. Receives JSON with text, source, and target language.
    Returns translated text or an error message.
    """
    data = request.get_json()
    
    # Validation: check request payload
    if not data:
        return jsonify({"error": "Invalid payload provided"}), 400

    text = data.get("text", "").strip()
    source_lang = data.get("source_lang", "auto").strip()
    target_lang = data.get("target_lang", "en").strip()

    # Validation: check empty translation input
    if not text:
        return jsonify({"error": "Please enter some text to translate"}), 400

    if not target_lang or target_lang == "auto":
        return jsonify({"error": "Please select a valid target language"}), 400

    try:
        # Initialize GoogleTranslator from deep-translator
        # Auto detect is handled automatically if source_lang is 'auto'
        translator = GoogleTranslator(source=source_lang, target=target_lang)
        translated_text = translator.translate(text)

        # Return translation result
        return jsonify({
            "translation": translated_text,
            "detected_lang": source_lang  # Auto-detection info can be returned if supported
        })

    except LanguageNotSupportedException as e:
        return jsonify({"error": f"Supported language error: {str(e)}"}), 400
    except TranslationNotFound as e:
        return jsonify({"error": f"Translation search found no results: {str(e)}"}), 404
    except Exception as e:
        # General error fallback
        return jsonify({"error": f"Server encountered an error during translation: {str(e)}"}), 500


if __name__ == "__main__":
    # Host on all interfaces (localhost and local network)
    # Debug mode is enabled for development ease
    app.run(host="127.0.0.1", port=5000, debug=True)
