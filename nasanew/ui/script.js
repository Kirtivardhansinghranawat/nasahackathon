// ExoDiscover - AI-Powered Exoplanet Detection Dashboard
// JavaScript functionality for interactive features

// Global variables
let currentTheme = 'dark';
let uploadedFiles = [];
let mockDetectionData = [];
let charts = {};

// Mock data for demonstration
const mockData = {
    detections: [
        {
            id: 'EXO-001',
            name: 'Kepler-442b',
            confidence: 0.94,
            radius: 1.34,
            period: 112.3,
            distance: 1200,
            temperature: 233,
            status: 'Confirmed',
            discoveryDate: '2023-01-15'
        },
        {
            id: 'EXO-002',
            name: 'TESS-186f',
            confidence: 0.87,
            radius: 0.89,
            period: 45.2,
            distance: 890,
            temperature: 298,
            status: 'Candidate',
            discoveryDate: '2023-02-08'
        },
        {
            id: 'EXO-003',
            name: 'HD-40307g',
            confidence: 0.76,
            radius: 2.1,
            period: 198.6,
            distance: 42,
            temperature: 156,
            status: 'Confirmed',
            discoveryDate: '2023-01-22'
        },
        {
            id: 'EXO-004',
            name: 'GJ-1214b',
            confidence: 0.92,
            radius: 0.67,
            period: 1.58,
            distance: 40,
            temperature: 393,
            status: 'Confirmed',
            discoveryDate: '2023-03-12'
        },
        {
            id: 'EXO-005',
            name: 'K2-18b',
            confidence: 0.68,
            radius: 2.3,
            period: 33,
            distance: 124,
            temperature: 265,
            status: 'Candidate',
            discoveryDate: '2023-02-28'
        },
        {
            id: 'EXO-006',
            name: 'TRAPPIST-1e',
            confidence: 0.95,
            radius: 0.92,
            period: 6.1,
            distance: 39,
            temperature: 251,
            status: 'Confirmed',
            discoveryDate: '2023-01-05'
        }
    ],
    lightCurveData: {
        labels: Array.from({length: 100}, (_, i) => i),
        datasets: [{
            label: 'Light Intensity',
            data: Array.from({length: 100}, (_, i) => {
                const base = 1.0;
                const noise = (Math.random() - 0.5) * 0.02;
                const transit = i > 40 && i < 60 ? -0.05 : 0;
                return base + noise + transit;
            }),
            borderColor: '#00d4ff',
            backgroundColor: 'rgba(0, 212, 255, 0.1)',
            borderWidth: 2,
            fill: true
        }]
    },
    confidenceData: {
        labels: ['High (>90%)', 'Medium (70-90%)', 'Low (<70%)'],
        datasets: [{
            data: [3, 2, 1],
            backgroundColor: ['#22c55e', '#fbbf24', '#ef4444'],
            borderWidth: 0
        }]
    },
    trainingData: {
    labels: ['Epoch 1', 'Epoch 5', 'Epoch 10', 'Epoch 15', 'Epoch 20', 'Epoch 25', 'Epoch 30'],
    datasets: [{
        label: 'Training Accuracy',
        data: [0.65, 0.78, 0.85, 0.89, 0.92, 0.94, 0.96],
        borderColor: '#00d4ff',
        backgroundColor: 'rgba(0, 212, 255, 0.1)',
        borderWidth: 2,
        fill: true
    }, {
        label: 'Validation Accuracy',
        data: [0.62, 0.75, 0.82, 0.86, 0.88, 0.90, 0.91],
        borderColor: '#ffd700',
        backgroundColor: 'rgba(255, 215, 0, 0.1)',
        borderWidth: 2,
        fill: true
    }]
    },
    validationData: {
        labels: ['Precision', 'Recall', 'F1-Score', 'Specificity'],
        datasets: [{
            data: [0.94, 0.91, 0.92, 0.89],
            backgroundColor: ['#00d4ff', '#ffd700', '#9c27b0', '#22c55e'],
            borderWidth: 0
        }]
    }
};

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    // Add a small delay to ensure all elements are fully rendered
    setTimeout(() => {
        initializeApp();
    }, 100);
});

function initializeApp() {
    setupNavigation();
    setupThemeToggle();
    setupFileUpload();
    setupScrollAnimations();
    initializeCharts();
    populateMockData();
    setupSearchAndFilter();
    
    // Re-initialize charts after a short delay to ensure DOM is ready
    setTimeout(() => {
        if (!charts.training || !charts.validation) {
            console.log('Re-initializing missing charts...');
            initializeCharts();
        }
    }, 500);
}

// Navigation functionality
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section');
    
    // Smooth scrolling for navigation links
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);
            
            if (targetSection) {
                targetSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                
                // Update active nav link
                navLinks.forEach(l => l.classList.remove('active'));
                this.classList.add('active');
                
                // Initialize charts when Insights section is accessed
                if (targetId === 'insights') {
                    setTimeout(() => {
                        if (!charts.training || !charts.validation) {
                            console.log('Initializing charts for Insights section...');
                            initializeCharts();
                        }
                    }, 300);
                }
            }
        });
    });
    
    // Update active nav link on scroll
    window.addEventListener('scroll', function() {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            if (window.pageYOffset >= sectionTop) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    });
}

// Theme toggle functionality
function setupThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    const body = document.body;
    
    // Load saved theme or default to dark
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);
    
    themeToggle.addEventListener('click', function() {
        currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
        setTheme(currentTheme);
        localStorage.setItem('theme', currentTheme);
    });
}

function setTheme(theme) {
    const body = document.body;
    const themeToggle = document.getElementById('themeToggle');
    const icon = themeToggle.querySelector('i');
    
    body.setAttribute('data-theme', theme);
    currentTheme = theme;
    
    // Update icon
    if (theme === 'dark') {
        icon.className = 'fas fa-moon';
    } else {
        icon.className = 'fas fa-sun';
    }
}

// File upload functionality
function setupFileUpload() {
    const uploadArea = document.getElementById('uploadArea');
    const fileInput = document.getElementById('fileInput');
    const analyzeBtn = document.getElementById('analyzeBtn');
    const uploadProgress = document.getElementById('uploadProgress');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    
    // Click to upload
    uploadArea.addEventListener('click', () => fileInput.click());
    
    // File input change
    fileInput.addEventListener('change', handleFileSelect);
    
    // Drag and drop
    uploadArea.addEventListener('dragover', handleDragOver);
    uploadArea.addEventListener('dragleave', handleDragLeave);
    uploadArea.addEventListener('drop', handleDrop);
    
    // Analyze button
    analyzeBtn.addEventListener('click', startAnalysis);
}

function handleDragOver(e) {
    e.preventDefault();
    e.currentTarget.classList.add('dragover');
}

function handleDragLeave(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('dragover');
}

function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('dragover');
    const files = Array.from(e.dataTransfer.files);
    processFiles(files);
}

function handleFileSelect(e) {
    const files = Array.from(e.target.files);
    processFiles(files);
}

function processFiles(files) {
    const validFormats = ['.csv', '.fits', '.json'];
    const maxSize = 50 * 1024 * 1024; // 50MB
    
    uploadedFiles = files.filter(file => {
        const extension = '.' + file.name.split('.').pop().toLowerCase();
        return validFormats.includes(extension) && file.size <= maxSize;
    });
    
    if (uploadedFiles.length > 0) {
        document.getElementById('analyzeBtn').disabled = false;
        showFileInfo();
    } else {
        alert('Please select valid files (CSV, FITS, JSON) under 50MB');
    }
}

function showFileInfo() {
    const uploadArea = document.getElementById('uploadArea');
    const fileInfo = uploadedFiles.map(file => 
        `<div class="file-info">
            <i class="fas fa-file"></i>
            <span>${file.name}</span>
            <span class="file-size">${formatFileSize(file.size)}</span>
        </div>`
    ).join('');
    
    uploadArea.innerHTML = `
        <div class="upload-content">
            <i class="fas fa-check-circle upload-icon" style="color: #22c55e;"></i>
            <h3>Files Ready for Analysis</h3>
            <div class="file-list">${fileInfo}</div>
        </div>
    `;
}

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

function startAnalysis() {
    const analyzeBtn = document.getElementById('analyzeBtn');
    const uploadProgress = document.getElementById('uploadProgress');
    const progressFill = document.getElementById('progressFill');
    const progressText = document.getElementById('progressText');
    
    analyzeBtn.disabled = true;
    uploadProgress.style.display = 'block';
    
    // Simulate analysis progress
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            setTimeout(() => {
                uploadProgress.style.display = 'none';
                analyzeBtn.disabled = false;
                showResults();
            }, 500);
        }
        
        progressFill.style.width = progress + '%';
        progressText.textContent = `Processing... ${Math.round(progress)}%`;
    }, 200);
}

function showResults() {
    // Scroll to results section
    document.getElementById('results').scrollIntoView({
        behavior: 'smooth',
        block: 'start'
    });
    
    // Update summary cards
    updateSummaryCards();
    
    // Populate detection table
    populateDetectionTable();
    
    // Update charts
    updateCharts();
}

// Chart initialization and updates
// Get theme colors safely
const getThemeColor = (property) => {
    try {
        return getComputedStyle(document.body).getPropertyValue(property) || '#ffffff';
    } catch (e) {
        return '#ffffff';
    }
};

function initializeCharts() {
    try {
        // Check if Chart.js is loaded
        if (typeof Chart === 'undefined') {
            console.error('Chart.js is not loaded!');
            return;
        }
        console.log('Chart.js is loaded, initializing charts...');
        
        const textPrimary = getThemeColor('--text-primary');
        const textSecondary = getThemeColor('--text-secondary');
        const borderColor = getThemeColor('--border-color');

        // Light curve chart
        const lightCurveCtx = document.getElementById('lightCurveChart');
        if (lightCurveCtx) {
            charts.lightCurve = new Chart(lightCurveCtx, {
                type: 'line',
                data: mockData.lightCurveData,
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            labels: {
                                color: textPrimary
                            }
                        }
                    },
                    scales: {
                        x: {
                            ticks: { color: textSecondary },
                            grid: { color: borderColor }
                        },
                        y: {
                            ticks: { color: textSecondary },
                            grid: { color: borderColor }
                        }
                    }
                }
            });
        }
    } catch (error) {
        console.error('Error initializing light curve chart:', error);
    }
    
    try {
        // Confidence chart
        const confidenceCtx = document.getElementById('confidenceChart');
        if (confidenceCtx) {
            charts.confidence = new Chart(confidenceCtx, {
                type: 'doughnut',
                data: mockData.confidenceData,
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom',
                            labels: {
                                color: getThemeColor('--text-primary')
                            }
                        }
                    }
                }
            });
        }
    } catch (error) {
        console.error('Error initializing confidence chart:', error);
    }
    
    try {
        // Training chart
        const trainingCtx = document.getElementById('trainingChart');
        console.log('Training chart canvas found:', trainingCtx);
        if (trainingCtx) {
            console.log('Initializing training chart...');
            charts.training = new Chart(trainingCtx, {
                type: 'line',
                data: mockData.trainingData,
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            labels: {
                                color: getThemeColor('--text-primary')
                            }
                        }
                    },
                    scales: {
                        x: {
                            ticks: { color: getThemeColor('--text-secondary') },
                            grid: { color: getThemeColor('--border-color') }
                        },
                        y: {
                            ticks: { color: getThemeColor('--text-secondary') },
                            grid: { color: getThemeColor('--border-color') }
                        }
                    }
                }
            });
        }
    } catch (error) {
        console.error('Error initializing training chart:', error);
    }
    
    try {
        // Validation chart
        const validationCtx = document.getElementById('validationChart');
        console.log('Validation chart canvas found:', validationCtx);
        if (validationCtx) {
            console.log('Initializing validation chart...');
            charts.validation = new Chart(validationCtx, {
                type: 'bar',
                data: mockData.validationData,
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: false
                        }
                    },
                    scales: {
                        x: {
                            ticks: { color: getThemeColor('--text-secondary') },
                            grid: { color: getThemeColor('--border-color') }
                        },
                        y: {
                            ticks: { color: getThemeColor('--text-secondary') },
                            grid: { color: getThemeColor('--border-color') }
                        }
                    }
                }
            });
        }
    } catch (error) {
        console.error('Error initializing validation chart:', error);
    }
}

function updateCharts() {
    // Charts are already initialized with mock data
    // In a real application, this would update with actual analysis results
}

// Mock data population
function populateMockData() {
    mockDetectionData = mockData.detections;
    updateSummaryCards();
    populateDetectionTable();
}

function updateSummaryCards() {
    const totalDetections = mockDetectionData.length;
    const highConfidence = mockDetectionData.filter(d => d.confidence > 0.9).length;
    const falsePositives = mockDetectionData.filter(d => d.status === 'False Positive').length;
    const avgConfidence = Math.round(mockDetectionData.reduce((sum, d) => sum + d.confidence, 0) / totalDetections * 100);
    
    document.getElementById('totalDetections').textContent = totalDetections;
    document.getElementById('highConfidence').textContent = highConfidence;
    document.getElementById('falsePositives').textContent = falsePositives;
    document.getElementById('avgConfidence').textContent = avgConfidence + '%';
}

function populateDetectionTable() {
    const tableContainer = document.getElementById('detectionsTable');
    const tableHTML = `
        <table class="table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Confidence</th>
                    <th>Radius (R⊕)</th>
                    <th>Period (days)</th>
                    <th>Distance (ly)</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${mockDetectionData.map(detection => `
                    <tr>
                        <td>${detection.id}</td>
                        <td>${detection.name}</td>
                        <td>
                            <span class="confidence-badge ${getConfidenceClass(detection.confidence)}">
                                ${Math.round(detection.confidence * 100)}%
                            </span>
                        </td>
                        <td>${detection.radius}</td>
                        <td>${detection.period}</td>
                        <td>${detection.distance}</td>
                        <td>
                            <span class="status-badge ${detection.status.toLowerCase().replace(' ', '-')}">
                                ${detection.status}
                            </span>
                        </td>
                        <td>
                            <button class="btn btn-small" onclick="showDetectionDetails('${detection.id}')">
                                <i class="fas fa-eye"></i>
                            </button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    tableContainer.innerHTML = tableHTML;
}

function getConfidenceClass(confidence) {
    if (confidence >= 0.9) return 'confidence-high';
    if (confidence >= 0.7) return 'confidence-medium';
    return 'confidence-low';
}

// Search and filter functionality
function setupSearchAndFilter() {
    const searchInput = document.getElementById('searchInput');
    const filterSelect = document.getElementById('filterSelect');
    
    if (searchInput) {
        searchInput.addEventListener('input', filterTable);
    }
    
    if (filterSelect) {
        filterSelect.addEventListener('change', filterTable);
    }
}

function filterTable() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filterValue = document.getElementById('filterSelect').value;
    
    let filteredData = mockDetectionData;
    
    // Apply search filter
    if (searchTerm) {
        filteredData = filteredData.filter(detection => 
            detection.name.toLowerCase().includes(searchTerm) ||
            detection.id.toLowerCase().includes(searchTerm)
        );
    }
    
    // Apply confidence filter
    if (filterValue !== 'all') {
        filteredData = filteredData.filter(detection => {
            switch (filterValue) {
                case 'high':
                    return detection.confidence >= 0.9;
                case 'medium':
                    return detection.confidence >= 0.7 && detection.confidence < 0.9;
                case 'low':
                    return detection.confidence < 0.7;
                default:
                    return true;
            }
        });
    }
    
    // Update table with filtered data
    updateTableWithData(filteredData);
}

function updateTableWithData(data) {
    const tableContainer = document.getElementById('detectionsTable');
    const tableHTML = `
        <table class="table">
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Confidence</th>
                    <th>Radius (R⊕)</th>
                    <th>Period (days)</th>
                    <th>Distance (ly)</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${data.map(detection => `
                    <tr>
                        <td>${detection.id}</td>
                        <td>${detection.name}</td>
                        <td>
                            <span class="confidence-badge ${getConfidenceClass(detection.confidence)}">
                                ${Math.round(detection.confidence * 100)}%
                            </span>
                        </td>
                        <td>${detection.radius}</td>
                        <td>${detection.period}</td>
                        <td>${detection.distance}</td>
                        <td>
                            <span class="status-badge ${detection.status.toLowerCase().replace(' ', '-')}">
                                ${detection.status}
                            </span>
                        </td>
                        <td>
                            <button class="btn btn-small" onclick="showDetectionDetails('${detection.id}')">
                                <i class="fas fa-eye"></i>
                            </button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    tableContainer.innerHTML = tableHTML;
}

// Detection details modal
function showDetectionDetails(detectionId) {
    const detection = mockDetectionData.find(d => d.id === detectionId);
    if (!detection) return;
    
    const modalHTML = `
        <div class="modal-overlay" onclick="closeModal()">
            <div class="modal-content" onclick="event.stopPropagation()">
                <div class="modal-header">
                    <h3>${detection.name} Details</h3>
                    <button class="modal-close" onclick="closeModal()">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body">
                    <div class="detail-grid">
                        <div class="detail-item">
                            <label>Detection ID:</label>
                            <span>${detection.id}</span>
                        </div>
                        <div class="detail-item">
                            <label>Confidence Score:</label>
                            <span class="confidence-badge ${getConfidenceClass(detection.confidence)}">
                                ${Math.round(detection.confidence * 100)}%
                            </span>
                        </div>
                        <div class="detail-item">
                            <label>Planetary Radius:</label>
                            <span>${detection.radius} Earth radii</span>
                        </div>
                        <div class="detail-item">
                            <label>Orbital Period:</label>
                            <span>${detection.period} days</span>
                        </div>
                        <div class="detail-item">
                            <label>Distance:</label>
                            <span>${detection.distance} light years</span>
                        </div>
                        <div class="detail-item">
                            <label>Surface Temperature:</label>
                            <span>${detection.temperature} K</span>
                        </div>
                        <div class="detail-item">
                            <label>Discovery Date:</label>
                            <span>${detection.discoveryDate}</span>
                        </div>
                        <div class="detail-item">
                            <label>Status:</label>
                            <span class="status-badge ${detection.status.toLowerCase().replace(' ', '-')}">
                                ${detection.status}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function closeModal() {
    const modal = document.querySelector('.modal-overlay');
    if (modal) {
        modal.remove();
    }
}

// Scroll animations
function setupScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
            }
        });
    }, observerOptions);
    
    // Add animation classes to elements
    const animateElements = document.querySelectorAll('.summary-card, .chart-card, .info-card');
    animateElements.forEach(el => {
        el.classList.add('animate-on-scroll');
        observer.observe(el);
    });
}

// Utility functions
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}

// Add CSS for modal and additional styles
const additionalStyles = `
<style>
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 10000;
    padding: 2rem;
}

.modal-content {
    background: var(--bg-primary);
    border-radius: 15px;
    max-width: 600px;
    width: 100%;
    max-height: 80vh;
    overflow-y: auto;
    border: 1px solid var(--border-color);
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 2rem 2rem 1rem;
    border-bottom: 1px solid var(--border-color);
}

.modal-header h3 {
    color: var(--text-primary);
    margin: 0;
}

.modal-close {
    background: none;
    border: none;
    color: var(--text-secondary);
    font-size: 1.5rem;
    cursor: pointer;
    padding: 0.5rem;
    border-radius: 50%;
    transition: all 0.3s ease;
}

.modal-close:hover {
    background: var(--bg-secondary);
    color: var(--text-primary);
}

.modal-body {
    padding: 2rem;
}

.detail-grid {
    display: grid;
    gap: 1rem;
}

.detail-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 1rem;
    background: var(--bg-secondary);
    border-radius: 8px;
    border: 1px solid var(--border-color);
}

.detail-item label {
    color: var(--text-secondary);
    font-weight: 500;
}

.detail-item span {
    color: var(--text-primary);
    font-weight: 600;
}

.status-badge {
    padding: 0.25rem 0.75rem;
    border-radius: 20px;
    font-size: 0.8rem;
    font-weight: 600;
    text-transform: uppercase;
}

.status-confirmed {
    background: rgba(34, 197, 94, 0.2);
    color: #22c55e;
}

.status-candidate {
    background: rgba(251, 191, 36, 0.2);
    color: #fbbf24;
}

.btn-small {
    padding: 0.5rem;
    font-size: 0.9rem;
    min-width: auto;
}

.file-info {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.75rem;
    background: var(--bg-secondary);
    border-radius: 8px;
    margin-bottom: 0.5rem;
    border: 1px solid var(--border-color);
}

.file-info i {
    color: var(--accent-primary);
}

.file-size {
    color: var(--text-muted);
    font-size: 0.9rem;
    margin-left: auto;
}

.file-list {
    margin-top: 1rem;
}

@media (max-width: 768px) {
    .modal-overlay {
        padding: 1rem;
    }
    
    .modal-content {
        max-height: 90vh;
    }
    
    .modal-header,
    .modal-body {
        padding: 1.5rem;
    }
    
    .detail-item {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
    }
}
</style>
`;

// Inject additional styles
document.head.insertAdjacentHTML('beforeend', additionalStyles);
