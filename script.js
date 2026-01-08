// script.js - The Complete Logic for PNG Date Changer
document.addEventListener('DOMContentLoaded', function() {
    // ========== DOM ELEMENTS ==========
    const fileInput = document.getElementById('file-input');
    const dropZone = document.getElementById('drop-zone');
    const fileInfo = document.getElementById('file-info');
    
    const uploadCard = document.getElementById('upload-card');
    const editorCard = document.getElementById('editor-card');
    const downloadCard = document.getElementById('download-card');
    
    const imageCanvas = document.getElementById('image-canvas');
    const resultCanvas = document.getElementById('result-canvas');
    const ctx = imageCanvas.getContext('2d');
    const resultCtx = resultCanvas.getContext('2d');
    
    const newDateInput = document.getElementById('new-date');
    const applyBtn = document.getElementById('apply-btn');
    const resetBtn = document.getElementById('reset-btn');
    const downloadLink = document.getElementById('download-link');
    const newEditBtn = document.getElementById('new-edit-btn');
    
    // ========== STATE VARIABLES ==========
    let originalImage = null;
    let editedImageData = null; // Stores the edited state
    let clickPosition = { x: 0, y: 0 };
    let isEditing = false;
    
    // ========== STEP 1: UPLOAD HANDLING ==========
    // Click on drop zone triggers file input
    dropZone.addEventListener('click', () => fileInput.click());
    
    // File input change event
    fileInput.addEventListener('change', handleFileSelect);
    
    // Drag and drop functionality
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = '#6c5ce7';
        dropZone.style.background = '#e9e7ff';
    });
    
    dropZone.addEventListener('dragleave', () => {
        dropZone.style.borderColor = '#a29bfe';
        dropZone.style.background = '#f1f0ff';
    });
    
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.style.borderColor = '#a29bfe';
        dropZone.style.background = '#f1f0ff';
        
        if (e.dataTransfer.files.length) {
            handleFile(e.dataTransfer.files[0]);
        }
    });
    
    function handleFileSelect(e) {
        if (e.target.files.length) {
            handleFile(e.target.files[0]);
        }
    }
    
    function handleFile(file) {
        // Validate file type
        if (!file.type.includes('png')) {
            alert('Please upload a PNG image file.');
            return;
        }
        
        // Validate file size (max 5MB)
        if (file.size > 5 * 1024 * 1024) {
            alert('File size must be less than 5MB.');
            return;
        }
        
        // Display file info
        fileInfo.textContent = `📄 ${file.name} (${(file.size / 1024).toFixed(1)} KB)`;
        fileInfo.style.color = '#2d3436';
        
        // Load the image
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = new Image();
            img.onload = function() {
                originalImage = img;
                setupEditor(img);
                // Move to editor step
                uploadCard.classList.add('hidden');
                editorCard.classList.remove('hidden');
                downloadCard.classList.add('hidden');
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
    
    // ========== STEP 2: EDITOR SETUP ==========
    function setupEditor(img) {
        // Set canvas dimensions to match image (with max constraints)
        const maxWidth = 800;
        const maxHeight = 500;
        let width = img.width;
        let height = img.height;
        
        // Scale down if too large
        if (width > maxWidth || height > maxHeight) {
            const ratio = Math.min(maxWidth / width, maxHeight / height);
            width *= ratio;
            height *= ratio;
        }
        
        imageCanvas.width = width;
        imageCanvas.height = height;
        resultCanvas.width = width;
        resultCanvas.height = height;
        
        // Draw image on canvas
        ctx.drawImage(img, 0, 0, width, height);
        resultCtx.drawImage(img, 0, 0, width, height);
        
        // Store the initial image data for reset
        editedImageData = ctx.getImageData(0, 0, width, height);
        
        // Reset input
        newDateInput.value = '';
        isEditing = false;
        
        // Setup canvas click listener
        imageCanvas.onclick = handleCanvasClick;
    }
    
    function handleCanvasClick(e) {
        const rect = imageCanvas.getBoundingClientRect();
        const scaleX = imageCanvas.width / rect.width;
        const scaleY = imageCanvas.height / rect.height;
        
        clickPosition.x = (e.clientX - rect.left) * scaleX;
        clickPosition.y = (e.clientY - rect.top) * scaleY;
        
        // Visual feedback: draw a circle where clicked
        ctx.putImageData(editedImageData, 0, 0); // Restore original
        ctx.beginPath();
        ctx.arc(clickPosition.x, clickPosition.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#ff3838';
        ctx.fill();
        ctx.strokeStyle = 'white';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        // Prompt for new date
        newDateInput.focus();
        newDateInput.placeholder = `Editing at (${Math.round(clickPosition.x)}, ${Math.round(clickPosition.y)})`;
        isEditing = true;
    }
    
    // ========== APPLY DATE CHANGE ==========
    applyBtn.addEventListener('click', applyDateChange);
    
    function applyDateChange() {
        if (!isEditing) {
            alert('Please click on a date in the image first.');
            return;
        }
        
        const newDate = newDateInput.value.trim();
        if (!newDate) {
            alert('Please enter the new date.');
            return;
        }
        
        // Save the current state (with the red dot) to editedImageData
        editedImageData = ctx.getImageData(0, 0, imageCanvas.width, imageCanvas.height);
        
        // Draw the new text on BOTH canvases
        drawTextOnCanvas(ctx, newDate);
        drawTextOnCanvas(resultCtx, newDate);
        
        // Move to download step
        editorCard.classList.add('hidden');
        downloadCard.classList.remove('hidden');
        
        // Update download link
        const dataUrl = resultCanvas.toDataURL('image/png');
        downloadLink.href = dataUrl;
    }
    
    function drawTextOnCanvas(context, text) {
        // Restore the image data (without the red dot)
        context.putImageData(editedImageData, 0, 0);
        
        // Draw the new text
        context.font = 'bold 24px Arial';
        context.fillStyle = '#2d3436';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        
        // Add a white background for readability
        context.fillStyle = 'rgba(255, 255, 255, 0.8)';
        const textWidth = context.measureText(text).width;
        context.fillRect(
            clickPosition.x - textWidth / 2 - 10,
            clickPosition.y - 20,
            textWidth + 20,
            40
        );
        
        // Draw the text
        context.fillStyle = '#2d3436';
        context.fillText(text, clickPosition.x, clickPosition.y);
    }
    
    // ========== RESET & NEW EDIT ==========
    resetBtn.addEventListener('click', resetEditor);
    
    function resetEditor() {
        if (!originalImage) return;
        
        // Restore original image
        ctx.drawImage(originalImage, 0, 0, imageCanvas.width, imageCanvas.height);
        editedImageData = ctx.getImageData(0, 0, imageCanvas.width, imageCanvas.height);
        resultCtx.drawImage(originalImage, 0, 0, imageCanvas.width, imageCanvas.height);
        
        // Clear input
        newDateInput.value = '';
        isEditing = false;
    }
    
    newEditBtn.addEventListener('click', () => {
        // Reset everything and go back to upload
        originalImage = null;
        editedImageData = null;
        fileInfo.textContent = '';
        newDateInput.value = '';
        
        uploadCard.classList.remove('hidden');
        editorCard.classList.add('hidden');
        downloadCard.classList.add('hidden');
        
        // Clear canvas
        ctx.clearRect(0, 0, imageCanvas.width, imageCanvas.height);
        resultCtx.clearRect(0, 0, resultCanvas.width, resultCanvas.height);
        
        // Reset file input
        fileInput.value = '';
    });
    
    // ========== INITIAL HELPERS ==========
    // Set current year as placeholder suggestion
    const currentYear = new Date().getFullYear();
    newDateInput.placeholder = `e.g., January 15, ${currentYear}`;
    
    console.log('Quick Date Edit tool loaded successfully!');
});
