<?php
/**
 * Blurrify AI - PHP Entry Point
 * English Version for Global Hosting
 */

$server_status = "Online";
$last_update = date("Y-m-d H:i:s", filemtime(__FILE__));
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Blurrify AI - Face Anonymization Tool</title>
    <meta name="description" content="Secure and fast face anonymization in the browser. Detect and blur faces with one click.">
    <link rel="stylesheet" href="style.css">
    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&family=Outfit:wght@300;400;600;800&display=swap" rel="stylesheet">
    <!-- Lucide Icons -->
    <script src="https://cdn.jsdelivr.net/npm/lucide/dist/umd/lucide.js"></script>
    <!-- JSZip -->
    <script src="https://cdn.jsdelivr.net/npm/jszip/dist/jszip.min.js"></script>
    <!-- face-api.js -->
    <script src="https://cdn.jsdelivr.net/npm/@vladmandic/face-api/dist/face-api.js"></script>
</head>
<body class="dark-theme">
    <div class="blob blob-1"></div>
    <div class="blob blob-2"></div>

    <div class="container">
        <header>
            <div class="logo">
                <i data-lucide="shield-check" class="logo-icon"></i>
                <h1>Blurrify<span>AI</span></h1>
            </div>
            <p class="subtitle">Cloud Version. Last updated: <?php echo $last_update; ?></p>
        </header>

        <main>
            <!-- Setup Section -->
            <section id="setup-section" class="glass-card">
                <div class="status-indicator" id="model-status">
                    <span class="pulse"></span>
                    <span id="status-text">Initializing Ultra Scan system...</span>
                </div>

                <div class="settings-panel">
                    <h3>Privacy Settings</h3>
                    <div class="setting-item">
                        <label for="blur-intensity">Face Blur Strength</label>
                        <div class="slider-container">
                            <input type="range" id="blur-intensity" min="0" max="80" value="30">
                            <span class="value-badge" id="blur-intensity-val">30px</span>
                        </div>
                    </div>

                    <div class="setting-item">
                        <label for="global-blur">Global Image Softening</label>
                        <div class="slider-container">
                            <input type="range" id="global-blur" min="0" max="10" step="0.5" value="0">
                            <span class="value-badge" id="global-blur-val">0px</span>
                        </div>
                    </div>

                    <div class="setting-item">
                        <label for="detection-confidence">AI Sensitivity (Ultra Threshold)</label>
                        <div class="slider-container">
                            <input type="range" id="detection-confidence" min="5" max="95" value="25">
                            <span class="value-badge" id="detection-confidence-val">25%</span>
                        </div>
                    </div>
                </div>

                <div class="filter-panel">
                    <label class="checkbox-container">
                        <input type="checkbox" id="show-only-blurred">
                        <span class="checkmark"></span>
                        Show only images with detected faces
                    </label>
                </div>
                
                <div class="upload-area" id="drop-zone">
                    <i data-lucide="cloud-upload" class="upload-icon"></i>
                    <h2>Select Folder to Import</h2>
                    <p>Processed images never leave your browser. 100% Privacy-First.</p>
                    <input type="file" id="folder-input" webkitdirectory directory multiple hidden>
                    <button id="select-btn" class="btn primary-btn" disabled>
                        <i data-lucide="folder-open"></i> Start Ultra Scan
                    </button>
                </div>
            </section>

            <!-- Processing Info Section -->
            <section id="processing-section" class="glass-card hidden">
                <div class="progress-header">
                    <h3>Processing Gallery...</h3>
                    <span id="progress-count">0/0</span>
                </div>
                <div class="progress-bar-container">
                    <div id="progress-bar" class="progress-bar"></div>
                </div>
                <div class="processing-controls" style="margin-bottom: 1.5rem;">
                    <button id="cancel-btn" class="btn secondary-btn">Cancel</button>
                    <button id="download-all-btn" class="btn accent-btn hidden">
                        <i data-lucide="download"></i> Download All (.zip)
                    </button>
                </div>

                <div id="report-summary" class="report-summary hidden">
                    <h4>AI Processing Report</h4>
                    <div class="report-grid">
                        <div class="report-item">
                            <span class="report-label">Total Images:</span>
                            <span id="report-total" class="report-value">-</span>
                        </div>
                        <div class="report-item">
                            <span class="report-label">Faces Detected:</span>
                            <span id="report-faces" class="report-value">-</span>
                        </div>
                        <div class="report-item">
                            <span class="report-label">Anonymized:</span>
                            <span id="report-anonymized" class="report-value">-</span>
                        </div>
                    </div>
                </div>
            </section>

            <!-- Grid Section -->
            <section id="results-section" class="results-grid hidden">
                <!-- Image cards will be injected here -->
            </section>
        </main>

        <footer>
            <p>&copy; <?php echo date("Y"); ?> Blurrify AI. Securely hosted on PHP Server.</p>
        </footer>
    </div>

    <!-- Logic Hub -->
    <script src="app.js"></script>
    <script>
        lucide.createIcons();
    </script>
</body>
</html>
