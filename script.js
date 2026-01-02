// Key Mappings Configuration
const keyMap = [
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

// Tone.js Setup
let synth;
let sustain = false;
let audioContextStarted = false;

// DOM Elements
const pianoContainer = document.getElementById('piano-keys');
const sustainToggle = document.getElementById('sustain-toggle');
const noteLabelsToggle = document.getElementById('note-labels-toggle');
const keyLabelsToggle = document.getElementById('key-labels-toggle');
const highlightToggle = document.getElementById('highlight-toggle');
const displayModeToggle = document.getElementById('display-mode-toggle');
const lastKeyDisplay = document.getElementById('last-key-display');
const startBtn = document.getElementById('start-btn');
const overlay = document.getElementById('start-overlay');

// Map for quick lookup
const keyToNoteMap = {};
keyMap.forEach(item => {
    keyToNoteMap[item.key] = item.note;
});

// UI State
let showNoteLabels = true;
let showKeyLabels = true;
let orangeMode = false;
let displayShowKey = true; // true = show key (e.g. 't'), false = show note (e.g. 'C4')

// Initialize UI
function initUI() {
    keyMap.forEach(item => {
        const isSharp = item.note.includes('#');
        const keyEl = document.createElement('div');
        keyEl.className = `key ${isSharp ? 'black' : 'white'}`;
        keyEl.dataset.note = item.note;
        keyEl.dataset.key = item.key;

        // Labels
        const labelContainer = document.createElement('div');
        labelContainer.className = 'key-label-container';

        const noteLabel = document.createElement('div');
        noteLabel.className = 'note-label';
        noteLabel.textContent = item.note;

        const bindingSpan = document.createElement('span');
        bindingSpan.className = 'key-binding-label';
        const displayKey = item.key === ' ' ? 'SPC' : item.key;
        bindingSpan.textContent = displayKey;

        labelContainer.appendChild(noteLabel);
        labelContainer.appendChild(bindingSpan);
        keyEl.appendChild(labelContainer);

        // Mouse/Touch events for this key
        keyEl.addEventListener('mousedown', () => playNote(item.note));
        keyEl.addEventListener('mouseup', () => releaseNote(item.note));
        keyEl.addEventListener('mouseleave', () => releaseNote(item.note));

        pianoContainer.appendChild(keyEl);
    });
}

// Audio Logic initialization remains the same... 
// (We will reuse the Play/Release logic but need to ensure it's robust)

async function initAudio() {
    if (audioContextStarted) return;
    await Tone.start();
    synth = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: "triangle" },
        envelope: { attack: 0.005, decay: 0.1, sustain: 0.3, release: 1 }
    }).toDestination();
    synth.volume.value = -5;
    audioContextStarted = true;
    overlay.classList.add('hidden');
}

function playNote(note) {
    if (!audioContextStarted) return;
    const keyEl = document.querySelector(`.key[data-note="${note}"]`);
    if (keyEl) keyEl.classList.add('active');
    synth.triggerAttack(note);
}

function releaseNote(note) {
    if (!audioContextStarted) return;
    const keyEl = document.querySelector(`.key[data-note="${note}"]`);
    if (keyEl) keyEl.classList.remove('active');
    if (!sustain) {
        synth.triggerRelease(note);
    } else {
        synth.triggerRelease(note);
    }
}

function updateSustainState() {
    if (!synth) return;
    if (sustain) {
        synth.set({ envelope: { release: 2 } });
        sustainToggle.classList.add('active');
        sustainToggle.setAttribute('aria-pressed', 'true');
    } else {
        synth.set({ envelope: { release: 0.5 } });
        sustainToggle.classList.remove('active');
        sustainToggle.setAttribute('aria-pressed', 'false');
    }
}

// Global Event Listeners
window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const key = e.key;
    const note = keyToNoteMap[key];
    if (note) {
        playNote(note);
        updateDisplay(key, note);
    }
});

window.addEventListener('keyup', (e) => {
    const key = e.key;
    const note = keyToNoteMap[key];
    if (note) releaseNote(note);
});

// UI Controls
startBtn.addEventListener('click', initAudio);

sustainToggle.addEventListener('click', () => {
    sustain = !sustain;
    updateSustainState();
});

noteLabelsToggle.addEventListener('click', () => {
    showNoteLabels = !showNoteLabels;
    updateToggleBtn(noteLabelsToggle, showNoteLabels);
    if (showNoteLabels) pianoContainer.classList.remove('hide-note-labels');
    else pianoContainer.classList.add('hide-note-labels');
});

keyLabelsToggle.addEventListener('click', () => {
    showKeyLabels = !showKeyLabels;
    updateToggleBtn(keyLabelsToggle, showKeyLabels);
    if (showKeyLabels) pianoContainer.classList.remove('hide-key-labels');
    else pianoContainer.classList.add('hide-key-labels');
});

highlightToggle.addEventListener('click', () => {
    orangeMode = !orangeMode;
    updateToggleBtn(highlightToggle, orangeMode);
    if (orangeMode) document.body.classList.add('orange-mode');
    else document.body.classList.remove('orange-mode');
});

displayModeToggle.addEventListener('click', () => {
    displayShowKey = !displayShowKey;
    // visual state update
    if (displayShowKey) {
        displayModeToggle.innerHTML = '<span class="indicator"></span> Show: Key';
        displayModeToggle.classList.remove('active'); // Style choice? Or keep active logic consistent?
        // Let's treat 'active' as "Show Note" maybe? Or just use text.
        // Let's simpler: Toggle creates a boolean flip.
        // We can make the button look 'active' when it's "Show Note" mode for contrast
    } else {
        displayModeToggle.innerHTML = '<span class="indicator"></span> Show: Note';
    }
    // Update button visual state to reflect change - let's make it toggle style
    // Actually, user asked for toggle.
    // Let's say: OFF = Key (default), ON = Note
    updateToggleBtn(displayModeToggle, !displayShowKey); // Inverse logic for visual 'active' = 'Note Mode'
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

function updateDisplay(key, note) {
    // Logic: if displayShowKey is true, show key. Else show note.
    const text = displayShowKey ? key : note;
    lastKeyDisplay.textContent = text;
    lastKeyDisplay.classList.add('active');

    // Clear timeout if exists? fast typing might need it.
    // CSS transition handles smooth fade, but removing class needs delay.
    // Simple approach:
    setTimeout(() => {
        lastKeyDisplay.classList.remove('active');
    }, 100);
}

// Init
initUI();
// Set initial states
updateSustainState();
updateToggleBtn(noteLabelsToggle, showNoteLabels);
updateToggleBtn(keyLabelsToggle, showKeyLabels);
updateToggleBtn(highlightToggle, orangeMode);
// Initial text for display toggle
displayModeToggle.innerHTML = '<span class="indicator"></span> Show: Key';
updateToggleBtn(displayModeToggle, false); // Default is Key, so button inactive 
