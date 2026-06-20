# PolyGlot - Professional AI Language Translation Tool

PolyGlot is a complete, modern desktop/web language translation tool built with Python (Flask) and a high-fidelity glassmorphic web frontend. It allows users to write or paste text, select source and target languages (with intelligent Auto Detect support), and translate text instantly with zero paid API keys required.

## Features

- **Clean, Modern UI/UX**: Designed using a dark-mode glassmorphic interface with vibrant neon accents and floating background gradients.
- **Intelligent Auto Detection**: Dropdown option to automatically detect the source language.
- **Comprehensive Language Support**: Full access to 100+ translation languages powered by the stable `deep-translator` package.
- **Dynamic Character Counter**: A real-time counter keeping track of the typed character limit (max 5,000 characters).
- **Interactive Controls**:
  - **Translate Button**: Immediate conversion via a backend endpoint.
  - **Copy to Clipboard**: Quick copy button with a floating confirmation toast notification.
  - **Listen (Text-to-Speech)**: Local text-to-speech functionality to speak out the translated text using native Web Speech Synthesis in the browser.
  - **Swap Button**: Easily swap languages and text contents between inputs.
  - **Reset/Clear Button**: Clears all input, output, speech state, and counters.
- **Robust Error Handling**: Real-time alerts and toast notifications if the API request fails, or if empty values are submitted.

---

## Tech Stack

- **Backend Framework**: Python (Flask)
- **Translation Engine**: `deep-translator` (accesses free, stable Google Translate APIs)
- **Frontend Core**: Semantic HTML5 & Vanilla CSS3
- **Design Paradigm**: Glassmorphism, HSL tailormade palettes, flexbox/grid layout
- **Icons & Fonts**: FontAwesome v6, Google Fonts (Plus Jakarta Sans)
- **Speech Synthesis**: HTML5 Web Speech API (speechSynthesis)

---

## Folder Structure

```text
CodeAlpha_LanguageTranslationTool/
├── app.py
├── templates/
│   └── index.html
├── static/
│   ├── style.css
│   └── script.js
├── requirements.txt
└── README.md
```

---

## Installation & Setup

### Prerequisites
Make sure you have [Python 3.8+](https://www.python.org/downloads/) installed on your computer.

### Step 1: Clone or extract the repository
Navigate to the directory containing the project:
```bash
cd CodeAlpha_LanguageTranslationTool
```

### Step 2: Install dependencies
Install the required Python packages using `pip`:
```bash
pip install -r requirements.txt
```

### Step 3: Run the application
Run the Flask server:
```bash
python app.py
```

### Step 4: Access in browser
Open your web browser and go to:
```text
http://127.0.0.1:5000/
```

---

## Keyboard Shortcuts
- Press `Ctrl + Enter` in the input textarea to trigger the translation immediately without clicking the translate button.

---

## Screenshots Placeholder

Here is a preview of the clean glassmorphic translation interface:

| Desktop Dark Theme View | Mobile View |
|:---:|:---:|
| ![Desktop Screenshot Placeholder](https://via.placeholder.com/800x450/0a0e17/8b5cf6?text=PolyGlot+Desktop+View) | ![Mobile View Placeholder](https://via.placeholder.com/300x500/0a0e17/06b6d4?text=PolyGlot+Mobile+View) |
