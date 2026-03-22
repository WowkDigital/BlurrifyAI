/**
 * Blurrify AI - Core Application Logic v2.2
 * Global English Edition - Ultra Scan System
 */

const MODEL_URL = 'https://vladmandic.github.io/face-api/model/';
let isModelLoaded = false;
let stopProcessing = false;

// Application State
const state = {
    images: [], // List of { file, img, detections, cardEl, imgEl, name }
    isBulkProcessing: false
};

// DOM Elements
const folderInput = document.getElementById('folder-input');
const selectBtn = document.getElementById('select-btn');
const dropZone = document.getElementById('drop-zone');
const statusText = document.getElementById('status-text');
const modelStatus = document.getElementById('model-status');
const processingSection = document.getElementById('processing-section');
const setupSection = document.getElementById('setup-section');
const resultsSection = document.getElementById('results-section');
const progressBar = document.getElementById('progress-bar');
const progressCount = document.getElementById('progress-count');
const cancelBtn = document.getElementById('cancel-btn');
const downloadAllBtn = document.getElementById('download-all-btn');

// Sliders and Filters
const blurSlider = document.getElementById('blur-intensity');
const globalSlider = document.getElementById('global-blur');
const confidenceSlider = document.getElementById('detection-confidence');
const filterCheckbox = document.getElementById('show-only-blurred');

// Report elements
const reportSummary = document.getElementById('report-summary');
const reportTotalEl = document.getElementById('report-total');
const reportFacesEl = document.getElementById('report-faces');
const reportAnonymizedEl = document.getElementById('report-anonymized');

/**
 * Initialize AI models
 */
async function init() {
    try {
        updateStatus('Loading Ultra Scan models (SSD + Tiny)...', 'loading');
        
        await Promise.all([
            faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
            faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL)
        ]);
        
        setupSliders();
        isModelLoaded = true;
        updateStatus('Ultra Scan System Ready!', 'ready');
        selectBtn.disabled = false;
        selectBtn.innerHTML = '<i data-lucide="shield-check"></i> Choose Folder (Ultra Mode)';
        lucide.createIcons();
    } catch (err) {
        console.error('Initialization error:', err);
        updateStatus('Error loading models. Please refresh.', 'error');
    }
}

/**
 * Slider configuration and Reactive Redrawing
 */
function setupSliders() {
    const sliders = [
        { el: blurSlider, id: 'blur-intensity', suffix: 'px' },
        { el: globalSlider, id: 'global-blur', suffix: 'px' },
        { el: confidenceSlider, id: 'detection-confidence', suffix: '%' }
    ];

    sliders.forEach(slider => {
        const badge = document.getElementById(`${slider.id}-val`);
        slider.el.addEventListener('input', () => {
            badge.innerText = `${slider.el.value}${slider.suffix}`;
            if (state.images.length > 0 && slider.id !== 'detection-confidence') {
                updateGalleryInRealTime();
            }
        });

        if (slider.id === 'detection-confidence') {
            slider.el.addEventListener('change', () => {
                if (state.images.length > 0) reRunFaceDetectionForAll();
            });
        }
    });

    filterCheckbox.addEventListener('change', applyFilters);
}

function applyFilters() {
    const onlyBlurred = filterCheckbox.checked;
    state.images.forEach(imgObj => {
        const hasFaces = imgObj.detections.length > 0;
        imgObj.cardEl.classList.toggle('hidden', onlyBlurred && !hasFaces);
    });
}

function updateGalleryInRealTime() {
    state.images.forEach(imgObj => {
        const { dataUrl } = renderImageBuffer(imgObj.img, imgObj.detections);
        imgObj.imgEl.src = dataUrl;
        imgObj.currentDataUrl = dataUrl;
    });
}

async function reRunFaceDetectionForAll() {
    const confidence = parseInt(confidenceSlider.value) / 100;
    updateStatus(`Deep Scanning (Threshold ${confidenceSlider.value}%)...`, 'loading');
    
    for (const imgObj of state.images) {
        imgObj.detections = await performEnsembleDetection(imgObj.img, confidence);
        const badge = imgObj.cardEl.querySelector('.face-badge');
        badge.innerText = `${imgObj.detections.length} ${imgObj.detections.length === 1 ? 'face' : 'faces'}`;
        
        const { dataUrl } = renderImageBuffer(imgObj.img, imgObj.detections);
        imgObj.imgEl.src = dataUrl;
        imgObj.currentDataUrl = dataUrl;
    }
    
    updateStatus('Ultra Scan System Ready!', 'ready');
    updateReport();
}

/**
 * Perform Ensemble Detection: SSD + Tiny + Merging
 */
async function performEnsembleDetection(img, confidence) {
    const enhancedCanvas = document.createElement('canvas');
    const eCtx = enhancedCanvas.getContext('2d');
    enhancedCanvas.width = img.width;
    enhancedCanvas.height = img.height;
    
    // Internal lightning boost for AI confidence
    eCtx.filter = 'brightness(1.15) contrast(1.25)';
    eCtx.drawImage(img, 0, 0);

    const ssdResults = await faceapi.detectAllFaces(enhancedCanvas, new faceapi.SsdMobilenetv1Options({ minConfidence: confidence }));
    const tinyResults = await faceapi.detectAllFaces(enhancedCanvas, new faceapi.TinyFaceDetectorOptions({ inputSize: 608, scoreThreshold: confidence }));

    return mergeDetections([...ssdResults, ...tinyResults]);
}

function mergeDetections(detections) {
    if (detections.length <= 1) return detections;
    const sorted = [...detections].sort((a, b) => b.score - a.score);
    const results = [];
    while (sorted.length > 0) {
        const best = sorted.shift();
        results.push(best);
        for (let i = sorted.length - 1; i >= 0; i--) {
            if (calculateIoU(best.box, sorted[i].box) > 0.45) sorted.splice(i, 1);
        }
    }
    return results;
}

function calculateIoU(box1, box2) {
    const xA = Math.max(box1.x, box2.x);
    const yA = Math.max(box1.y, box2.y);
    const xB = Math.min(box1.x + box1.width, box2.x + box2.width);
    const yB = Math.min(box1.y + box1.height, box2.y + box2.height);
    const interArea = Math.max(0, xB - xA) * Math.max(0, yB - yA);
    if (interArea === 0) return 0;
    const box1Area = box1.width * box1.height;
    const box2Area = box2.width * box2.height;
    return interArea / (box1Area + box2Area - interArea);
}

function renderImageBuffer(img, detections) {
    const faceBlurFactor = parseInt(blurSlider.value);
    const globalBlurRadius = parseFloat(globalSlider.value);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = img.width;
    canvas.height = img.height;

    if (globalBlurRadius > 0) ctx.filter = `blur(${globalBlurRadius}px)`;
    ctx.drawImage(img, 0, 0);
    ctx.filter = 'none';

    if (detections.length > 0 && faceBlurFactor > 0) {
        detections.forEach(det => {
            const { x, y, width, height } = det.box;
            const scaledBlur = (faceBlurFactor / 200) * width;
            const marginX = width * 0.25;
            const marginY = height * 0.25;
            const bx = Math.max(0, x - marginX);
            const by = Math.max(0, y - marginY);
            const bw = Math.min(canvas.width - bx, width + marginX * 2);
            const bh = Math.min(canvas.height - by, height + marginY * 2);

            ctx.save();
            ctx.filter = `blur(${scaledBlur}px)`;
            ctx.drawImage(canvas, bx, by, bw, bh, bx, by, bw, bh);
            ctx.restore();
        });
    }

    return { dataUrl: canvas.toDataURL('image/jpeg', 0.85), count: detections.length };
}

folderInput.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files).filter(file => file.type.startsWith('image/'));
    if (files.length === 0) return;
    state.images = [];
    resultsSection.innerHTML = '';
    startBulkProcessing(files);
});

async function startBulkProcessing(files) {
    setupSection.classList.add('hidden');
    processingSection.classList.remove('hidden');
    resultsSection.classList.remove('hidden');
    stopProcessing = false;
    downloadAllBtn.classList.add('hidden');
    
    let current = 0;
    const total = files.length;
    const confidence = parseInt(confidenceSlider.value) / 100;

    for (const file of files) {
        if (stopProcessing) break;
        current++;
        updateProgress(current, total);
        try {
            const imgObj = await loadImageAndDetect(file, confidence);
            state.images.push(imgObj);
            renderResultCard(imgObj);
        } catch (err) { console.error(`Error: ${file.name}`, err); }
    }
    if (!stopProcessing) finishProcessing();
}

async function loadImageAndDetect(file, confidence) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = async () => {
                const detections = await performEnsembleDetection(img, confidence);
                const { dataUrl } = renderImageBuffer(img, detections);
                resolve({ file, img, detections, currentDataUrl: dataUrl, name: `anon_${file.name}` });
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

function renderResultCard(imgObj) {
    const card = document.createElement('div');
    card.className = 'img-card';
    card.innerHTML = `
        <div class="preview-container">
            <img src="${imgObj.currentDataUrl}" class="preview-image" alt="${imgObj.name}">
        </div>
        <div class="card-info">
            <p class="card-title">${imgObj.name}</p>
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <span class="face-badge" style="background: rgba(255,255,255,0.1); padding: 2px 8px; border-radius: 4px; font-size: 0.75rem;">
                    ${imgObj.detections.length} ${imgObj.detections.length === 1 ? 'face' : 'faces'}
                </span>
                <a href="${imgObj.currentDataUrl}" download="${imgObj.name}" class="btn primary-btn download-single" style="padding: 0.4rem 0.8rem; font-size: 0.8rem;">
                    Download
                </a>
            </div>
        </div>
    `;
    imgObj.cardEl = card;
    imgObj.imgEl = card.querySelector('.preview-image');
    resultsSection.appendChild(card);
    if (filterCheckbox.checked && imgObj.detections.length === 0) card.classList.add('hidden');
}

function updateStatus(text, type) {
    statusText.innerText = text;
    const pulse = modelStatus.querySelector('.pulse');
    if (type === 'ready') pulse.style.background = 'var(--secondary-accent)';
    else if (type === 'error') pulse.style.background = 'var(--error-color)';
    else pulse.style.background = 'var(--accent-color)';
}

function updateProgress(current, total) {
    const percent = (current / total) * 100;
    progressBar.style.width = `${percent}%`;
    progressCount.innerText = `${current}/${total}`;
}

function finishProcessing() {
    updateReport();
    downloadAllBtn.classList.remove('hidden');
    cancelBtn.innerText = 'New Import';
    cancelBtn.onclick = () => location.reload();
}

function updateReport() {
    const total = state.images.length;
    const totalFaces = state.images.reduce((acc, img) => acc + img.detections.length, 0);
    const anonymizedCount = state.images.filter(img => img.detections.length > 0).length;
    reportTotalEl.innerText = total;
    reportFacesEl.innerText = totalFaces;
    reportAnonymizedEl.innerText = anonymizedCount;
    reportSummary.classList.remove('hidden');
}

downloadAllBtn.addEventListener('click', async () => {
    const zip = new JSZip();
    state.images.forEach(imgObj => {
        const base64Data = imgObj.currentDataUrl.split(',')[1];
        zip.file(imgObj.name, base64Data, { base64: true });
    });
    const content = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(content);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'anonymized_photos.zip';
    link.click();
});

cancelBtn.addEventListener('click', () => { stopProcessing = true; location.reload(); });

dropZone.addEventListener('click', () => folderInput.click());
dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('active'); });
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('active'));
dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('active');
    const files = Array.from(e.dataTransfer.files).filter(file => file.type.startsWith('image/'));
    if (files.length > 0) startBulkProcessing(files);
});

init();
