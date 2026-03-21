// Key Mappings Configuration
const defaultKeyMap = [
    // Octave 2
    { note: 'C2', key: '1' }, { note: 'C#2', key: '!' }, { note: 'D2', key: '2' }, { note: 'D#2', key: '@' },
    { note: 'E2', key: '3' }, { note: 'F2', key: '4' }, { note: 'F#2', key: '$' }, { note: 'G2', key: '5' },
    { note: 'G#2', key: '%' }, { note: 'A2', key: '6' }, { note: 'A#2', key: '^' }, { note: 'B2', key: '7' },

    // Octave 3
    { note: 'C3', key: '8' }, { note: 'C#3', key: '*' }, { note: 'D3', key: '9' }, { note: 'D#3', key: '(' },
    { note: 'E3', key: '0' }, { note: 'F3', key: 'q' }, { note: 'F#3', key: 'Q' }, { note: 'G3', key: 'w' },
    { note: 'G#3', key: 'W' }, { note: 'A3', key: 'e' }, { note: 'A#3', key: 'E' }, { note: 'B3', key: 'r' },

    // Octave 4
    { note: 'C4', key: 't' }, { note: 'C#4', key: 'T' }, { note: 'D4', key: 'y' }, { note: 'D#4', key: 'Y' },
    { note: 'E4', key: 'u' }, { note: 'F4', key: 'i' }, { note: 'F#4', key: 'I' }, { note: 'G4', key: 'o' },
    { note: 'G#4', key: 'O' }, { note: 'A4', key: 'p' }, { note: 'A#4', key: 'P' }, { note: 'B4', key: 'a' },

    // Octave 5
    { note: 'C5', key: 's' }, { note: 'C#5', key: 'S' }, { note: 'D5', key: 'd' }, { note: 'D#5', key: 'D' },
    { note: 'E5', key: 'f' }, { note: 'F5', key: 'g' }, { note: 'F#5', key: 'G' }, { note: 'G5', key: 'h' },
    { note: 'G#5', key: 'H' }, { note: 'A5', key: 'j' }, { note: 'A#5', key: 'J' }, { note: 'B5', key: 'k' },

    // Octave 6
    { note: 'C6', key: 'l' }, { note: 'C#6', key: 'L' }, { note: 'D6', key: 'z' }, { note: 'D#6', key: 'Z' },
    { note: 'E6', key: 'x' }, { note: 'F6', key: 'c' }, { note: 'F#6', key: 'C' }, { note: 'G6', key: 'v' },
    { note: 'G#6', key: 'V' }, { note: 'A6', key: 'b' }, { note: 'A#6', key: 'B' }, { note: 'B6', key: 'n' },

    // Top
    { note: 'C7', key: 'm' }
];

// Initialize currentKeyMap from localStorage or use default
let currentKeyMap = JSON.parse(localStorage.getItem('pianoKeyMap')) || JSON.parse(JSON.stringify(defaultKeyMap));

// Tone.js Setup
let synth;
let sustain = false;
let audioContextStarted = false;

// DOM Elements
// DOM Elements
const pianoContainer = document.getElementById('piano-keys');
const sustainToggle = document.getElementById('sustain-toggle');
const noteLabelsToggle = document.getElementById('note-labels-toggle');
const keyLabelsToggle = document.getElementById('key-labels-toggle');
const solfaggioToggle = document.getElementById('solfaggio-toggle');
const displayModeToggle = null; // Removed
const highlightToggle = null; // Removed
const startBtn = document.getElementById('start-btn');
const overlay = document.getElementById('start-overlay');

// Remap UI Elements
const remapBtn = document.getElementById('remap-btn');
const remapOverlay = document.getElementById('remap-overlay');
const remapList = document.getElementById('remap-list');
const remapSaveBtn = document.getElementById('remap-save-btn');
const remapCancelBtn = document.getElementById('remap-cancel-btn');
const remapResetBtn = document.getElementById('remap-reset-btn');
const remapClearBtn = document.getElementById('remap-clear-btn');
const remapLoadBtn = document.getElementById('remap-load-btn');
const remapSaveDropdownBtn = document.getElementById('remap-save-dropdown-btn');
const saveDropdownMenu = document.getElementById('save-dropdown-menu');
const saveJsonBtn = document.getElementById('save-json-btn');
const loadMappingInput = document.getElementById('load-mapping-input');
const toastNotification = document.getElementById('toast-notification');

// Map for quick lookup
let keyToNoteMap = {};
function rebuildKeyMap() {
    keyToNoteMap = {};
    currentKeyMap.forEach(item => {
        if (item.key) keyToNoteMap[item.key] = item.note;
    });
}
rebuildKeyMap();

// UI State
let showNoteLabels = true;
let showKeyLabels = true;
let showSolfaggio = false;
let orangeMode = false;
let displayShowKey = true; // true = show key (e.g. 't'), false = show note (e.g. 'C4')

// Settings Management
function saveSettings() {
    const settings = {
        sustain,
        showNoteLabels,
        showKeyLabels,
        showSolfaggio,
        orangeMode,
        displayShowKey
    };
    localStorage.setItem('pianoSettings', JSON.stringify(settings));
}

function loadSettings() {
    const saved = localStorage.getItem('pianoSettings');
    if (saved) {
        try {
            const settings = JSON.parse(saved);
            if (typeof settings.sustain === 'boolean') sustain = settings.sustain;
            if (typeof settings.showNoteLabels === 'boolean') showNoteLabels = settings.showNoteLabels;
            if (typeof settings.showKeyLabels === 'boolean') showKeyLabels = settings.showKeyLabels;
            if (typeof settings.showSolfaggio === 'boolean') showSolfaggio = settings.showSolfaggio;
            if (typeof settings.orangeMode === 'boolean') orangeMode = settings.orangeMode;
            if (typeof settings.displayShowKey === 'boolean') displayShowKey = settings.displayShowKey;
        } catch (e) {
            console.error('Failed to load settings', e);
        }
    }
}

// Initialize UI
// Helper to get consistent key ID
function getKeyId(e) {
    // If it's a Numpad key, use code (e.g., "Numpad1") to be independent of NumLock
    if (e.location === 3) {
        return e.code;
    }
    return e.key;
}

// Helper to format key for display
function formatKeyDisplay(keyId) {
    if (!keyId) return '';

    // Numpad Handling
    if (keyId.startsWith('Numpad')) {
        const map = {
            'NumpadDivide': 'Num /',
            'NumpadMultiply': 'Num *',
            'NumpadSubtract': 'Num -',
            'NumpadAdd': 'Num +',
            'NumpadEnter': 'Num Ent',
            'NumpadDecimal': 'Num .',
            'Numpad0': 'Num 0',
            'Numpad1': 'Num 1',
            'Numpad2': 'Num 2',
            'Numpad3': 'Num 3',
            'Numpad4': 'Num 4',
            'Numpad5': 'Num 5',
            'Numpad6': 'Num 6',
            'Numpad7': 'Num 7',
            'Numpad8': 'Num 8',
            'Numpad9': 'Num 9'
        };
        return map[keyId] || keyId.replace('Numpad', 'Num ');
    }

    if (keyId === ' ') return 'Space';
    return keyId;
}

// Initialize UI
function initUI() {
    pianoContainer.innerHTML = ''; // Clear existing keys
    currentKeyMap.forEach(item => {
        const isSharp = item.note.includes('#');
        const keyEl = document.createElement('div');
        keyEl.className = `key ${isSharp ? 'black' : 'white'}`;
        keyEl.dataset.note = item.note;
        keyEl.dataset.key = item.key || ''; // Handle empty keys

        // Labels
        const labelContainer = document.createElement('div');
        labelContainer.className = 'key-label-container';

        const noteLabel = document.createElement('div');
        noteLabel.className = 'note-label';
        noteLabel.textContent = item.note;

        const solfaggioLabel = document.createElement('div');
        solfaggioLabel.className = 'solfaggio-label';
        solfaggioLabel.textContent = getSolfaggioName(item.note);

        const bindingSpan = document.createElement('span');
        bindingSpan.className = 'key-binding-label';

        // Use formatter for display
        bindingSpan.textContent = formatKeyDisplay(item.key);

        labelContainer.appendChild(noteLabel);
        labelContainer.appendChild(solfaggioLabel);
        labelContainer.appendChild(bindingSpan);
        keyEl.appendChild(labelContainer);

        // Mouse/Touch events for this key
        keyEl.addEventListener('mousedown', () => playNote(item.note));
        keyEl.addEventListener('mouseup', () => releaseNote(item.note));
        keyEl.addEventListener('mouseleave', () => releaseNote(item.note));

        pianoContainer.appendChild(keyEl);
    });
}

// Initialize Sampler Logic
function initSampler() {
    // Disable start button initially
    startBtn.disabled = true;
    startBtn.textContent = 'Loading Samples...';

    synth = new Tone.Sampler({
        urls: {
            "A0": "A0.mp3",
            "C1": "C1.mp3",
            "D#1": "Ds1.mp3",
            "F#1": "Fs1.mp3",
            "A1": "A1.mp3",
            "C2": "C2.mp3",
            "D#2": "Ds2.mp3",
            "F#2": "Fs2.mp3",
            "A2": "A2.mp3",
            "C3": "C3.mp3",
            "D#3": "Ds3.mp3",
            "F#3": "Fs3.mp3",
            "A3": "A3.mp3",
            "C4": "C4.mp3",
            "D#4": "Ds4.mp3",
            "F#4": "Fs4.mp3",
            "A4": "A4.mp3",
            "C5": "C5.mp3",
            "D#5": "Ds5.mp3",
            "F#5": "Fs5.mp3",
            "A5": "A5.mp3",
            "C6": "C6.mp3",
            "D#6": "Ds6.mp3",
            "F#6": "Fs6.mp3",
            "A6": "A6.mp3",
            "C7": "C7.mp3"
        },
        baseUrl: "https://tonejs.github.io/audio/salamander/",
        onload: () => {
            startBtn.disabled = false;
            startBtn.textContent = 'Start Playing';
            console.log('Samples loaded');
        }
    }).toDestination();

    // Sound Refinement
    synth.volume.value = -10;
}

// Start Audio Context
async function initAudio() {
    if (audioContextStarted) return;
    await Tone.start();
    audioContextStarted = true;
    overlay.classList.add('hidden');
    // Ensure sustain state is applied correctly after context start
    updateSustainState();
}

function playNote(note) {
    if (!audioContextStarted || !synth) return;
    const keyEl = document.querySelector(`.key[data-note="${note}"]`);
    if (keyEl) keyEl.classList.add('active');

    // Add to history
    addRecentNote(note);

    // Sampler triggerAttack
    synth.triggerAttack(note);
}

function releaseNote(note) {
    if (!audioContextStarted || !synth) return;
    const keyEl = document.querySelector(`.key[data-note="${note}"]`);
    if (keyEl) keyEl.classList.remove('active');

    // Sampler triggerRelease
    synth.triggerRelease(note);
}

// Recent Notes Logic
let recentNotes = [];
let recentNotesTimeout; // Timer variable
const recentNotesList = document.getElementById('recent-notes-list');

function addRecentNote(note) {
    if (recentNotes.length >= 10) {
        recentNotes = []; // Clear batch on 11th note
    }
    recentNotes.push(note);
    updateRecentNotesUI();

    // Reset Timer
    clearTimeout(recentNotesTimeout);
    recentNotesTimeout = setTimeout(() => {
        recentNotes = [];
        updateRecentNotesUI();
    }, 5000); // 5 seconds
}

function updateRecentNotesUI() {
    recentNotesList.innerHTML = '';
    recentNotes.forEach(note => {
        const noteEl = document.createElement('div');
        noteEl.className = 'recent-note';
        if (note.includes('#')) {
            noteEl.classList.add('sharp');
        }
        noteEl.textContent = note;
        recentNotesList.appendChild(noteEl);
    });
}

function updateSustainState() {
    if (!synth) return;
    if (sustain) {
        // For Sampler, we control release time. 2.5s is a good long sustain.
        synth.release = 2.5;
        sustainToggle.classList.add('active');
        sustainToggle.setAttribute('aria-pressed', 'true');
    } else {
        // Standard release
        synth.release = 0.8;
        sustainToggle.classList.remove('active');
        sustainToggle.setAttribute('aria-pressed', 'false');
    }
}

// Global Event Listeners
window.addEventListener('keydown', (e) => {
    if (e.repeat) return;

    // Use the robust key ID
    const key = getKeyId(e);
    const note = keyToNoteMap[key];

    if (note) {
        playNote(note);
        // Display update removed
    }
});

window.addEventListener('keyup', (e) => {
    // Use the robust key ID
    const key = getKeyId(e);
    const note = keyToNoteMap[key];
    if (note) releaseNote(note);
});

// UI Controls
startBtn.addEventListener('click', initAudio);

sustainToggle.addEventListener('click', () => {
    sustain = !sustain;
    updateSustainState();
    saveSettings();
});

noteLabelsToggle.addEventListener('click', () => {
    showNoteLabels = !showNoteLabels;
    updateToggleBtn(noteLabelsToggle, showNoteLabels);
    if (showNoteLabels) pianoContainer.classList.remove('hide-note-labels');
    else pianoContainer.classList.add('hide-note-labels');
    saveSettings();
});

keyLabelsToggle.addEventListener('click', () => {
    showKeyLabels = !showKeyLabels;
    updateToggleBtn(keyLabelsToggle, showKeyLabels);
    if (showKeyLabels) pianoContainer.classList.remove('hide-key-labels');
    else pianoContainer.classList.add('hide-key-labels');
    saveSettings();
});

solfaggioToggle.addEventListener('click', () => {
    showSolfaggio = !showSolfaggio;
    updateToggleBtn(solfaggioToggle, showSolfaggio);
    if (showSolfaggio) pianoContainer.classList.remove('hide-solfaggio-labels');
    else pianoContainer.classList.add('hide-solfaggio-labels');
    saveSettings();
});

function updateToggleBtn(btn, isActive) {
    if (isActive) {
        btn.classList.add('active');
        btn.setAttribute('aria-pressed', 'true');
    } else {
        btn.classList.remove('active');
        btn.setAttribute('aria-pressed', 'false');
    }
}

// Init
loadSettings();
initUI();
initSampler(); // Start loading samples immediately
// Set initial states
updateSustainState();

updateToggleBtn(solfaggioToggle, showSolfaggio);
// Apply initial visual state for solfaggio labels
if (showSolfaggio) pianoContainer.classList.remove('hide-solfaggio-labels');
else pianoContainer.classList.add('hide-solfaggio-labels');

// --- Sheet Music Viewer Logic ---
const toggleVisualizerBtn = document.getElementById('toggle-visualizer-btn');
const computerKeyboardDisplay = document.getElementById('computer-keyboard');
const sheetMusicViewer = document.getElementById('pdf-viewer-container');

const sheetUpload = document.getElementById('sheet-upload');
const sheetUrlInput = document.getElementById('sheet-url-input');
const loadUrlBtn = document.getElementById('load-url-btn');

const prevPageBtn = document.getElementById('prev-page-btn');
const nextPageBtn = document.getElementById('next-page-btn');
const pageNumSpan = document.getElementById('page-num');
const zoomOutBtn = document.getElementById('zoom-out-btn');
const zoomInBtn = document.getElementById('zoom-in-btn');

const canvas = document.getElementById('pdf-render');
const ctx = canvas.getContext('2d');
const imgRender = document.getElementById('img-render');
const sheetPlaceholder = document.querySelector('.sheet-placeholder');

let pdfDoc = null;
let pageNum = 1;
let pageRendering = false;
let pageNumPending = null;
let scale = 1.0;

// Toggle Mode
if (toggleVisualizerBtn) {
    toggleVisualizerBtn.addEventListener('click', () => {
        if (computerKeyboardDisplay.classList.contains('hidden')) { // If sheet music is visible
            computerKeyboardDisplay.classList.remove('hidden');
            sheetMusicViewer.classList.add('hidden');
        } else { // If keyboard is visible
            computerKeyboardDisplay.classList.add('hidden');
            sheetMusicViewer.classList.remove('hidden');
        }
    });
}

// PDF.js Rendering
function renderPage(num) {
    pageRendering = true;

    // Fetch page
    pdfDoc.getPage(num).then(function (page) {
        let viewport = page.getViewport({ scale: scale });

        canvas.height = viewport.height;
        canvas.width = viewport.width;

        const renderContext = {
            canvasContext: ctx,
            viewport: viewport
        };
        const renderTask = page.render(renderContext);

        // Wait for render to finish
        renderTask.promise.then(function () {
            pageRendering = false;
            if (pageNumPending !== null) {
                renderPage(pageNumPending);
                pageNumPending = null;
            }
            // Update page counters
            pageNumSpan.textContent = `Page ${num} / ${pdfDoc.numPages}`;

            // Update button states
            prevPageBtn.disabled = num <= 1;
            nextPageBtn.disabled = num >= pdfDoc.numPages;
        });
    });
}

function queueRenderPage(num) {
    if (pageRendering) {
        pageNumPending = num;
    } else {
        renderPage(num);
    }
}

function onPrevPage() {
    if (pageNum <= 1) return;
    pageNum--;
    queueRenderPage(pageNum);
}

function onNextPage() {
    if (pageNum >= pdfDoc.numPages) return;
    pageNum++;
    queueRenderPage(pageNum);
}

function onZoomIn() {
    scale += 0.2;
    if (pdfDoc) queueRenderPage(pageNum);
    if (!imgRender.classList.contains('hidden') && imgRender.src) {
        imgRender.style.transform = `scale(${scale})`; // Simple image zoom
    }
}

function onZoomOut() {
    if (scale <= 0.4) return;
    scale -= 0.2;
    if (pdfDoc) queueRenderPage(pageNum);
    if (!imgRender.classList.contains('hidden') && imgRender.src) {
        imgRender.style.transform = `scale(${scale})`;
    }
}

// Event Listeners for PDF Controls
prevPageBtn.addEventListener('click', onPrevPage);
nextPageBtn.addEventListener('click', onNextPage);
zoomInBtn.addEventListener('click', onZoomIn);
zoomOutBtn.addEventListener('click', onZoomOut);

// File Upload Handler
sheetUpload.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const fileReader = new FileReader();

    if (file.type === 'application/pdf') {
        fileReader.onload = function () {
            const typedarray = new Uint8Array(this.result);

            // Hide image, show canvas
            imgRender.classList.add('hidden');
            canvas.classList.remove('hidden');
            sheetPlaceholder.classList.add('hidden');

            pdfjsLib.getDocument(typedarray).promise.then(function (pdfDoc_) {
                pdfDoc = pdfDoc_;
                pageNum = 1;
                renderPage(pageNum);
                showToast("PDF Loaded!");
            });
        };
        fileReader.readAsArrayBuffer(file);
    } else if (file.type.startsWith('image/')) {
        fileReader.onload = function () {
            // Hide canvas, show image
            canvas.classList.add('hidden');
            imgRender.classList.remove('hidden');
            sheetPlaceholder.classList.add('hidden');

            imgRender.src = this.result;
            showToast("Image Loaded!");

            // Allow Zoom for image
            imgRender.style.transformOrigin = "top center";
            scale = 1.0;
            imgRender.style.transform = `scale(${scale})`;
        };
        fileReader.readAsDataURL(file);
    } else {
        alert("Unsupported file type. Please upload PDF or Image.");
    }
});

// URL Handler
loadUrlBtn.addEventListener('click', () => {
    const url = sheetUrlInput.value.trim();
    if (!url) return;

    const isPdf = url.toLowerCase().endsWith('.pdf');

    if (isPdf) {
        // Hide image, show canvas
        imgRender.classList.add('hidden');
        canvas.classList.remove('hidden');
        sheetPlaceholder.classList.add('hidden');

        pdfjsLib.getDocument(url).promise.then(function (pdfDoc_) {
            pdfDoc = pdfDoc_;
            pageNum = 1;
            renderPage(pageNum);
            showToast("PDF Loaded from URL!");
        }).catch(err => {
            console.error(err);
            alert("Unable to load PDF from URL. This website (CORS) blocks direct access.\n\nPlease DOWNLOAD the PDF to your computer and use the 'Upload File' button instead.");
        });
    } else {
        // Assume image
        canvas.classList.add('hidden');
        imgRender.classList.remove('hidden');
        sheetPlaceholder.classList.add('hidden');

        imgRender.src = url;
        imgRender.onerror = () => {
            alert("Error loading image. Check URL or CORS settings. Try downloading it first.");
        };

        // Reset Zoom
        imgRender.style.transformOrigin = "top center";
        scale = 1.0;
        imgRender.style.transform = `scale(${scale})`;

        showToast("Image Loaded from URL!");
    }
});


/* --- Remap Modal Logic --- */

let tempKeyMap = [];

function openRemapModal() {
    tempKeyMap = JSON.parse(JSON.stringify(currentKeyMap)); // Deep copy
    renderRemapList();
    remapOverlay.classList.remove('hidden');
}

function closeRemapModal() {
    remapOverlay.classList.add('hidden');
}

function renderRemapList() {
    remapList.innerHTML = '';
    tempKeyMap.forEach((item, index) => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'remap-item';

        const label = document.createElement('label');
        label.textContent = item.note;

        const inputWrapper = document.createElement('div');
        inputWrapper.className = 'input-wrapper';

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'remap-input';

        // Use formatter for display value
        input.value = formatKeyDisplay(item.key);

        input.readOnly = true; // Prevent typing, capture keydown instead
        input.dataset.index = index;

        // Event listener for capturing key
        input.addEventListener('keydown', (e) => {
            e.preventDefault();
            e.stopPropagation();

            // Allow 'Tab' to move focus, everything else is captured
            if (e.key === 'Tab') return;

            const blacklist = ['Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab', 'Escape', 'Enter', 'Backspace', 'Delete'];
            if (blacklist.includes(e.key)) return;

            // Use generic key ID (code for Numpad, key for others)
            const newKey = getKeyId(e);

            tempKeyMap[index].key = newKey;

            input.value = formatKeyDisplay(newKey);
            input.blur(); // Remove focus after setting

            validateConflicts();
        });

        // Clear Button
        const clearBtn = document.createElement('button');
        clearBtn.className = 'clear-key-btn';
        clearBtn.innerHTML = '&#10005;'; // X symbol
        clearBtn.title = 'Clear Key';
        clearBtn.addEventListener('click', () => {
            tempKeyMap[index].key = '';
            input.value = '';
            validateConflicts();
        });

        inputWrapper.appendChild(input);
        inputWrapper.appendChild(clearBtn);

        itemDiv.appendChild(label);
        itemDiv.appendChild(inputWrapper);
        remapList.appendChild(itemDiv);
    });
}

function validateConflicts() {
    const inputs = document.querySelectorAll('.remap-input');
    // Clear all conflicts first
    inputs.forEach(inp => inp.classList.remove('conflict'));

    const keyCounts = {};
    // Count occurrences
    inputs.forEach(inp => {
        const val = inp.value;
        if (val) { // Ignore empty keys
            keyCounts[val] = (keyCounts[val] || 0) + 1;
        }
    });

    // Mark conflicts
    inputs.forEach(inp => {
        const val = inp.value;
        if (val && keyCounts[val] > 1) {
            inp.classList.add('conflict');
        }
    });
}

remapBtn.addEventListener('click', openRemapModal);

remapCancelBtn.addEventListener('click', closeRemapModal);

// Dropdown Toggle
remapSaveDropdownBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    saveDropdownMenu.classList.toggle('hidden');
});

// Close dropdown when clicking elsewhere
document.addEventListener('click', (e) => {
    if (!saveDropdownMenu.classList.contains('hidden') && !e.target.closest('#remap-save-dropdown-btn')) {
        saveDropdownMenu.classList.add('hidden');
    }
});

function showToast(message) {
    toastNotification.textContent = message;
    toastNotification.classList.remove('hidden');
    setTimeout(() => {
        toastNotification.classList.add('hidden');
    }, 3000);
}

function saveToStorage() {
    // Check conflicts
    const conflicts = document.querySelectorAll('.remap-input.conflict');
    if (conflicts.length > 0) {
        alert("Please resolve duplicate keys before saving.");
        return;
    }

    currentKeyMap = JSON.parse(JSON.stringify(tempKeyMap));
    localStorage.setItem('pianoKeyMap', JSON.stringify(currentKeyMap));
    rebuildKeyMap();
    initUI(); // Refresh main piano UI
    closeRemapModal();
    showToast("Changes saved successfully!");
}

remapSaveBtn.addEventListener('click', saveToStorage);

saveJsonBtn.addEventListener('click', () => {
    // Check conflicts
    const conflicts = document.querySelectorAll('.remap-input.conflict');
    if (conflicts.length > 0) {
        alert("Please resolve duplicate keys before saving.");
        return;
    }

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(tempKeyMap, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "virtual-piano-keybindings.json");
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();

    // Also save to storage to keep state valid
    saveToStorage();
    // Toast logic is inside saveToStorage, but we can override or let it emit.
    // Since saveToStorage calls showToast, we are good.
});

remapLoadBtn.addEventListener('click', () => {
    loadMappingInput.click();
});

loadMappingInput.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const loadedMap = JSON.parse(e.target.result);
            if (Array.isArray(loadedMap) && loadedMap.every(item => 'note' in item && 'key' in item)) {
                tempKeyMap = loadedMap;
                renderRemapList();
                showToast("Mapping loaded successfully!");
            } else {
                alert("Invalid key mapping file.");
            }
        } catch (error) {
            console.error("Error parsing JSON:", error);
            alert("Error parsing JSON file.");
        }
    };
    reader.readAsText(file);
    // Reset input so same file can be selected again
    event.target.value = '';
});

remapResetBtn.addEventListener('click', () => {
    if (confirm('Reset all key bindings to default?')) {
        tempKeyMap = JSON.parse(JSON.stringify(defaultKeyMap));
        renderRemapList();
    }
});

remapClearBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear ALL key bindings? Keys will produce no sound until remapped.')) {
        tempKeyMap.forEach(item => item.key = '');
        renderRemapList();
    }
});



// "Press to Find" Logic
window.addEventListener('keydown', (e) => {
    // Only run if modal is open
    if (remapOverlay.classList.contains('hidden')) return;

    // Safety Guard: Don't interfere if user is typing in an input
    if (document.activeElement.tagName === 'INPUT') return;

    const pressedKey = e.key;

    // Find the input with this value
    const inputs = document.querySelectorAll('.remap-input');
    let foundInput = null;

    // Simple loop to find exact match
    for (let inp of inputs) {
        if (inp.value === pressedKey) {
            foundInput = inp;
            break;
        }
    }

    if (foundInput) {
        e.preventDefault();
        const row = foundInput.closest('.remap-item');

        // Scroll into view
        row.scrollIntoView({ behavior: 'smooth', block: 'center' });

        // Highlight visual feedback
        // Remove class first to reset animation if triggered rapidly
        row.classList.remove('search-highlight');
        void row.offsetWidth; // Trigger reflow
        row.classList.add('search-highlight');

        // Clean up class after animation (optional, but good practice)
        setTimeout(() => {
            row.classList.remove('search-highlight');
        }, 1500);
    }
});


function getSolfaggioName(note) {
    // Note format: "C4", "F#3", etc.
    const base = note.replace(/[0-9]/g, ''); // Remove octave number

    const map = {
        'C': 'Do', 'C#': 'Do#',
        'D': 'Re', 'D#': 'Re#',
        'E': 'Mi',
        'F': 'Fa', 'F#': 'Fa#',
        'G': 'Sol', 'G#': 'Sol#',
        'A': 'La', 'A#': 'La#',
        'B': 'Si'
    };

    return map[base] || '';
}

// --- Viewer Toggle Logic ---

function switchViewer(mode) {
    const pdfContainer = document.getElementById('pdf-viewer-container');
    const videoContainer = document.getElementById('video-viewer-container');
    const btnPdf = document.getElementById('btn-pdf');
    const btnVideo = document.getElementById('btn-video');

    if (mode === 'pdf') {
        pdfContainer.style.display = '';   // revert to flex (set by .viewer-panel)
        videoContainer.style.display = 'none';
        btnPdf.classList.add('active');
        btnVideo.classList.remove('active');
    } else if (mode === 'video') {
        pdfContainer.style.display = 'none';
        videoContainer.style.display = '';  // revert to flex
        btnVideo.classList.add('active');
        btnPdf.classList.remove('active');
    }

    // Persist choice
    localStorage.setItem('viewerMode', mode);
}

// Restore saved viewer mode on load
(function restoreViewerMode() {
    const saved = localStorage.getItem('viewerMode');
    if (saved === 'video') switchViewer('video');
})();

// YouTube URL Parser
function extractYouTubeId(input) {
    const patterns = [
        /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
        /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
        /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
        /^([a-zA-Z0-9_-]{11})$/   // Raw video ID
    ];
    for (const pattern of patterns) {
        const match = input.match(pattern);
        if (match) return match[1];
    }
    return null;
}

// Load YouTube video into the iframe
function loadYouTubeVideo() {
    const input = document.getElementById('youtube-url-input').value.trim();
    const videoId = extractYouTubeId(input);

    if (!videoId) {
        showToast('❌ Invalid YouTube URL or Video ID.');
        return;
    }

    const iframe = document.getElementById('youtube-iframe');
    const placeholder = document.getElementById('youtube-placeholder');

    // Use privacy-enhanced domain
    iframe.src = `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`;
    iframe.classList.remove('hidden');
    if (placeholder) placeholder.classList.add('hidden');

    showToast('🎥 Video loaded!');
}

// Wire up the "Load Video" button
document.getElementById('load-youtube-btn').addEventListener('click', loadYouTubeVideo);

// Also allow pressing Enter in the URL input
document.getElementById('youtube-url-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') loadYouTubeVideo();
});
