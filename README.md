# Blurrify AI v3.0 🛡️📷

**Blurrify AI** is a professional, privacy-first web application designed for high-performance bulk face anonymization. Powered by browser-based AI, it ensures that your photos never leave your computer.

## 🚀 Key Features

- **Ultra Scan Engine**: Combines `SsdMobilenetv1` and `TinyFaceDetector` for industry-leading accuracy (SSD for front faces, Tiny for profiles/angles).
- **Luminance Correction**: Intelligent image pre-processing to detect faces in shadows or with heavy makeup.
- **Privacy First**: 100% Client-side processing. No data is uploaded to any server.
- **Batch Processing**: Anonymize entire folders at once.
- **Dynamic Configuration**: Adjust blur strength and AI sensitivity in real-time with instant gallery updates.
- **Adaptive Blur**: Uniform face blurring regardless of face size or distance from the camera.

## 📦 Installation via Git

To get started with **Blurrify AI**, follow these simple steps:

### 1. Clone the repository
Open your terminal and run:
```bash
git clone https://your-repository-url/blurr_f_2.git
cd blurr_f_2
```

### 2. Launch Local Server
Due to browser security policies for AI models (CORS), the application needs to be served via HTTP. Pick one of the following methods:

#### Using PHP (Recommended):
```bash
php -S localhost:8000
```

#### Using Python:
```bash
python -m http.server 8000
```

#### Using PowerShell (Windows):
Simply right-click and run `start_app.ps1`.

### 3. Open in Browser
Visit [http://localhost:8000](http://localhost:8000) in your modern browser (Chrome, Edge, or Firefox).

## 🌍 Server Deployment (PHP)

To deploy on a standard PHP hosting (e.g., Apache):
1. Copy all files to your `public_html` or `www` directory.
2. Ensure the `.htaccess` file is present to optimize model loading.
3. (Optional) Create a `results/` folder with write permissions if you want to use `save.php`.

## 🛠️ Technology Stack
- **AI Core**: [face-api.js](https://github.com/vladmandic/face-api) (Ensemble Model)
- **UI Architecture**: Vanilla JS + CSS3 (Glassmorphism)
- **Utilities**: JSZip (Bulk Export), Lucide Icons
- **Backend**: Optional PHP Support

---
*Powered by Blurrify AI - Your privacy, our priority.*
