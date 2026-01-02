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
const labelsToggle = document.getElementById('labels-toggle');
const lastKeyDisplay = document.getElementById('last-key-display');
const startBtn = document.getElementById('start-btn');
const overlay = document.getElementById('start-overlay');

// Map for quick lookup
const keyToNoteMap = {};
keyMap.forEach(item => {
    keyToNoteMap[item.key] = item.note;
});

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
        
        const bindingLabel = document.createElement('div');
        bindingLabel.className = 'keybinding-label';
        
        // Format binding label for display
        const displayKey = item.key === ' ' ? 'SPC' : item.key;
        const bindingSpan = document.createElement('span');
        bindingSpan.className = 'key-binding-label';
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

// Audio Logic
async function initAudio() {
    if (audioContextStarted) return;
    
    await Tone.start();
    
    // Create a polyphonic synth with a piano-like envelope
    synth = new Tone.PolySynth(Tone.Synth, {
        oscillator: {
            type: "triangle"
        },
        envelope: {
            attack: 0.005,
            decay: 0.1,
            sustain: 0.3,
            release: 1
        }
    }).toDestination();
    
    // Adjust volume
    synth.volume.value = -5;
    
    audioContextStarted = true;
    overlay.classList.add('hidden');
}

function playNote(note) {
    if (!audioContextStarted) return;
    
    // Visuals
    const keyEl = document.querySelector(`.key[data-note="${note}"]`);
    if (keyEl) keyEl.classList.add('active');
    
    // Audio
    synth.triggerAttack(note);
}

function releaseNote(note) {
    if (!audioContextStarted) return;
    
    // Visuals
    const keyEl = document.querySelector(`.key[data-note="${note}"]`);
    if (keyEl) keyEl.classList.remove('active');
    
    // Audio
    if (!sustain) {
        synth.triggerRelease(note);
    } else {
        // With sustain, we let the release envelope play out longer
        // However, Tone.PolySynth's triggerRelease uses the envelope release time
        // To simulate sustain pedal physically, we might delay the release call or extend release time dynamically
        // Implementation for simple sustain toggle:
        // We actually want the release to govern the fade out. 
        // If sustain is ON, we just don't call triggerRelease until sustain is OFF? 
        // No, standard piano sustain pedal holds the note until the string stops vibrating or pedal is lifted.
        // For digital synth simplicity: assume 'release' phase of envelope is effectively the decay
        // We can just lengthen the release time property of the synth when sustain is checked.
        synth.triggerRelease(note);
    }
}

// Handle Sustain Logic Better
// When sustain is ON, we want long release. When OFF, short release.
function updateSustainState() {
    if (!synth) return;
    if (sustain) {
        synth.set({
            envelope: { release: 2 } // Longer release
        });
        sustainToggle.classList.add('active');
        sustainToggle.setAttribute('aria-pressed', 'true');
    } else {
        synth.set({
            envelope: { release: 0.5 } // Standard release
        });
        sustainToggle.classList.remove('active');
        sustainToggle.setAttribute('aria-pressed', 'false');
    }
}

// Global Event Listeners
const activeNotes = new Set();

window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    
    const key = e.key;
    const note = keyToNoteMap[key];
    
    if (note) {
        activeNotes.add(note);
        playNote(note);
        updateDisplay(key);
    }
});

window.addEventListener('keyup', (e) => {
    const key = e.key;
    const note = keyToNoteMap[key];
    
    if (note) {
        activeNotes.delete(note);
        releaseNote(note);
    }
});

// UI Controls
startBtn.addEventListener('click', initAudio);

sustainToggle.addEventListener('click', () => {
    sustain = !sustain;
    updateSustainState();
});

labelsToggle.addEventListener('click', () => {
    const isShowing = pianoContainer.classList.toggle('hide-labels'); // Logic inverted in CSS check
    // Actually let's just toggle a class on the container that hides them
    if (labelsToggle.classList.contains('active')) {
        labelsToggle.classList.remove('active');
        labelsToggle.setAttribute('aria-pressed', 'false');
        pianoContainer.classList.add('hide-labels');
    } else {
        labelsToggle.classList.add('active');
        labelsToggle.setAttribute('aria-pressed', 'true');
        pianoContainer.classList.remove('hide-labels');
    }
});

function updateDisplay(key) {
    lastKeyDisplay.textContent = key;
    lastKeyDisplay.classList.add('active');
    setTimeout(() => {
        lastKeyDisplay.classList.remove('active');
    }, 100);
}

// Init
initUI();
updateSustainState(); 
