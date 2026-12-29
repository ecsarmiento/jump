// 🌻 Sunflower Learning Games — Grades 1–5
// Complete Final Version — 2026-12-29

// ========== CONFIG ==========
const COLORS = {
    yellow: 0xFFDD44,
    brown: 0x7B4B17,
    cream: 0xFFFDF7,
    gold: 0xFFC125,
    green: 0x86D460,
    red: 0xFF7777
};

let speechEnabled = true;
let currentGame = "menu";
let selectedGrade = 1;
let spellingIndex = 0;
let targetLetter = "";

// 🗣️ BUILT-IN BROWSER SPEECH
function speak(text) {
    if (!speechEnabled) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.75;
    utter.pitch = 1.2;
    window.speechSynthesis.speak(utter);
}

// 📚 GRADE WORD LISTS
const wordBank = {
    1: ["cat", "dog", "sun", "hat", "ball", "pen", "book", "tree"],
    2: ["flower", "table", "happy", "water", "house", "bird"],
    3: ["beautiful", "garden", "jumping", "butterfly", "rainbow"],
    4: ["adventure", "sunshine", "wonderful", "mountain"],
    5: ["imagination", "celebration", "knowledge", "exploration"]
};

// 🧩 WORD SCRAMBLE STATE
let scrambleWord = "";
let scrambledLetters = [];
let selectedLetters = [];
let letterBoxes = [];
let answerBoxes = [];

// ========== THREE.JS SCENE SETUP ==========
const canvas = document.getElementById('gameCanvas');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0xFFFDF7, 1);
renderer.shadowMap.enabled = true;

// Lighting
const ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.7);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xFFF8C8, 1.0);
sunLight.position.set(10, 15, 10);
sunLight.castShadow = true;
scene.add(sunLight);

camera.position.set(0, 5, 12);
camera.lookAt(0, 0, 0);

// ========== CREATE LETTER CUBE ==========
function createLetterCube(letter, x, y, isAnswerSlot = false) {
    const textCanvas = document.createElement('canvas');
    textCanvas.width = 256;
    textCanvas.height = 256;
    const ctx = textCanvas.getContext('2d');
    
    const bgColor = isAnswerSlot ? '#E8E4D8' : '#FFDD44';
    const borderColor = '#7B4B17';
    const textColor = '#7B4B17';
    
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = textColor;
    ctx.font = 'bold 160px Arial Rounded MT Bold, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, 128, 135);
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 240, 240);

    const texture = new THREE.CanvasTexture(textCanvas);
    const geometry = new THREE.BoxGeometry(1.4, 1.4, 0.4);
    
    let matColor = COLORS.yellow;
    if (isAnswerSlot) matColor = 0xE8E4D8;
    
    const materials = [
        new THREE.MeshLambertMaterial({ color: COLORS.brown }),
        new THREE.MeshLambertMaterial({ color: COLORS.brown }),
        new THREE.MeshLambertMaterial({ color: matColor }),
        new THREE.MeshLambertMaterial({ color: COLORS.brown }),
        new THREE.MeshLambertMaterial({ map: texture }),
        new THREE.MeshLambertMaterial({ color: COLORS.brown })
    ];

    const mesh = new THREE.Mesh(geometry, materials);
    mesh.position.set(x, y, 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    
    mesh.userData = {
        letter: letter,
        isAnswerSlot: isAnswerSlot,
        isUsed: false,
        originalX: x,
        originalY: y,
        state: 'idle'
    };
    return mesh;
}

// ========== CLEAR GRID ==========
function clearGrid() {
    letterBoxes.forEach(m => scene.remove(m));
    answerBoxes.forEach(m => scene.remove(m));
    letterBoxes = [];
    answerBoxes = [];
    selectedLetters = [];
}

// ========== BUILD SCRAMBLE GRID ==========
function buildScrambleGrid(word) {
    clearGrid();
    scrambleWord = word.toUpperCase();
    scrambledLetters = scrambleWord.split('').sort(() => Math.random() - 0.5);
    
    const len = scrambleWord.length;
    const totalWidth = len * 1.6;
    const startX = -totalWidth / 2 + 0.8;
    
    // Create answer slots (top row)
    for (let i = 0; i < len; i++) {
        const mesh = createLetterCube('', startX + i * 1.6, 2.5, true);
        scene.add(mesh);
        answerBoxes.push(mesh);
    }
    
    // Create shuffled letter options (bottom row)
    for (let i = 0; i < len; i++) {
        const mesh = createLetterCube(scrambledLetters[i], startX + i * 1.6, 0);
        scene.add(mesh);
        letterBoxes.push(mesh);
    }
    
    speak(`Unscramble the letters to make: ${word}`);
}

// ========== CHECK ANSWER ==========
function checkAnswer() {
    const builtWord = selectedLetters.join('');
    if (builtWord === scrambleWord) {
        speak("Correct! Well done!");
        answerBoxes.forEach((box, i) => {
            setTimeout(() => highlightBox(box, 'correct'), i * 150);
        });
        return true;
    }
    return false;
}

function highlightBox(mesh, state) {
    mesh.userData.state = state;
    if (state === 'correct') {
        mesh.material[2].color.setHex(COLORS.green);
    } else if (state === 'wrong') {
        mesh.material[2].color.setHex(COLORS.red);
        setTimeout(() => {
            mesh.material[2].color.setHex(0xE8E4D8);
            mesh.userData.state = 'idle';
        }, 600);
    }
}

// ========== SUNFLOWER DECORATIONS ==========
function createSunflower(x, z) {
    const group = new THREE.Group();
    const stemGeo = new THREE.CylinderGeometry(0.06, 0.1, 4, 8);
    const stemMat = new THREE.MeshLambertMaterial({ color: 0x5A8F3C });
    const stem = new THREE.Mesh(stemGeo, stemMat);
    stem.position.y = -1.5;
    group.add(stem);
    
    const centerGeo = new THREE.SphereGeometry(0.35, 16, 16);
    const centerMat = new THREE.MeshLambertMaterial({ color: COLORS.brown });
    const center = new THREE.Mesh(centerGeo, centerMat);
    center.position.y = 0.5;
    group.add(center);
    
    for (let i = 0; i < 10; i++) {
        const angle = (i / 10) * Math.PI * 2;
        const petalGeo = new THREE.SphereGeometry(0.25, 8, 8);
        const petalMat = new THREE.MeshLambertMaterial({ color: COLORS.yellow });
        const petal = new THREE.Mesh(petalGeo, petalMat);
        petal.position.set(Math.cos(angle) * 0.5, 0.5, Math.sin(angle) * 0.5);
        petal.scale.set(1.3, 0.5, 0.4);
        group.add(petal);
    }
    group.position.set(x, 0, z);
    group.scale.set(0.6, 0.6, 0.6);
    scene.add(group);
}

function createSunflowerGarden() {
    createSunflower(-6, -3);
    createSunflower(6, -3);
    createSunflower(-5, 4);
    createSunflower(5, 4);
}

// ========== GAME START / MENU ==========
function startGame(gameType) {
    currentGame = gameType;
    clearGrid();
    document.getElementById("mainMenu").style.display = "none";
    document.getElementById("gameHeader").style.display = "block";
    document.getElementById("gameBottomInstructions").style.display = "block";

    const titleEl = document.getElementById("gameTitle");
    const instrEl = document.getElementById("gameInstruction");
    const gradeSel = document.getElementById("gradeSelector");

    letterBoxes = [];
    answerBoxes = [];

    if(gameType === "letters") {
        titleEl.textContent = "Jumping Letters A–Z";
        instrEl.textContent = "Click or type a letter to make it jump!";
        gradeSel.style.display = "none";
        createFullAlphabetGrid();
    }
    else if(gameType === "spelling") {
        titleEl.textContent = "Spelling Challenge";
        gradeSel.style.display = "block";
        selectedGrade = Number(document.getElementById("gradeLevel").value);
        spellingIndex = 0;
        createFullAlphabetGrid();
        const word = wordBank[selectedGrade][spellingIndex];
        instrEl.textContent = `Spell the word: ${word}`;
        speak(`Spell the word: ${word}`);
    }
    else if(gameType === "scramble") {
        titleEl.textContent = "Word Scramble Puzzle";
        gradeSel.style.display = "block";
        selectedGrade = Number(document.getElementById("gradeLevel").value);
        instrEl.textContent = "Click the shuffled letters to build the word!";
        speak("Click the shuffled letters to build the word!");
        spellingIndex = 0;
        buildScrambleGrid(wordBank[selectedGrade][spellingIndex]);
    }
    else if(gameType === "findletter") {
        titleEl.textContent = "Find the Letter!";
        gradeSel.style.display = "none";
        createFullAlphabetGrid();
        pickRandomLetter();
    }
}

// Create full A-Z grid
function createFullAlphabetGrid() {
    const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
    const cols = 9;
    const spacing = 2.2;
    const totalWidth = (cols - 1) * spacing;
    
    ALPHABET.forEach((char, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = col * spacing - totalWidth / 2;
        const z = -row * spacing * 1.2 - 3;
        
        const mesh = createLetterCube(char, x, z);
        mesh.userData.bobOffset = Math.random() * Math.PI * 2;
        mesh.userData.rotationSpeed = 0.003 + Math.random() * 0.003;
        scene.add(mesh);
        letterBoxes.push(mesh);
    });
}

function pickRandomLetter() {
    targetLetter = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[Math.floor(Math.random() * 26)];
    document.getElementById("gameInstruction").textContent = `Find the letter ${targetLetter}!`;
    speak(`Find the letter ${targetLetter}!`);
}

function backToMenu() {
    currentGame = "menu";
    clearGrid();
    document.getElementById("mainMenu").style.display = "flex";
    document.getElementById("gameHeader").style.display = "none";
    document.getElementById("gameBottomInstructions").style.display = "none";
}

function nextWord() {
    selectedGrade = Number(document.getElementById("gradeLevel").value);
    spellingIndex++;
    if(spellingIndex >= wordBank[selectedGrade].length) spellingIndex = 0;
    
    if(currentGame === "scramble") {
        buildScrambleGrid(wordBank[selectedGrade][spellingIndex]);
    } else if(currentGame === "spelling") {
        const word = wordBank[selectedGrade][spellingIndex];
        document.getElementById("gameInstruction").textContent = `Spell the word: ${word}`;
        speak(`Spell the word: ${word}`);
    }
}

// ========== INPUT & INTERACTION ==========
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

canvas.addEventListener('click', (event) => {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    
    const allClickables = letterBoxes.filter(b => !b.userData.isAnswerSlot && !b.userData.isUsed);
    const intersects = raycaster.intersectObjects(allClickables);
    
    if (intersects.length > 0) {
        handleLetterClick(intersects[0].object);
    }
});

function handleLetterClick(mesh) {
    const letter = mesh.userData.letter;
    
    if(currentGame === "scramble") {
        const emptySlot = answerBoxes.find(b => !b.userData.letterPlaced);
        if (!emptySlot) return;
        
        mesh.userData.isUsed = true;
        mesh.visible = false;
        
        emptySlot.userData.letterPlaced = letter;
        selectedLetters.push(letter);
        updateAnswerSlotTexture(emptySlot, letter);
        
        if (selectedLetters.length === scrambleWord.length) {
            setTimeout(() => {
                const correct = checkAnswer();
                if (!correct) {
                    speak("Not quite right. Try again!");
                    resetScrambleRow();
                }
            }, 400);
        }
    }
    else if(currentGame === "findletter") {
        if (letter === targetLetter) {
            speak("Correct! Well done!");
            mesh.scale.setScalar(1.3);
            setTimeout(() => mesh.scale.setScalar(1), 400);
            setTimeout(() => pickRandomLetter(), 1200);
        } else {
            speak(`That's ${letter}. Try again!`);
        }
    }
    else {
        speak(letter);
    }
}

function updateAnswerSlotTexture(mesh, letter) {
    const textCanvas = document.createElement('canvas');
    textCanvas.width = 256;
    textCanvas.height = 256;
    const ctx = textCanvas.getContext('2d');
    
    ctx.fillStyle = '#FFDD44';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#7B4B17';
    ctx.font = 'bold 160px Arial Rounded MT Bold, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, 128, 135);
    ctx.strokeStyle = '#7B4B17';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 240, 240);
    
    mesh.material[4].map = new THREE.CanvasTexture(textCanvas);
    mesh.material[4].needsUpdate = true;
    mesh.material[2].color.setHex(COLORS.yellow);
    mesh.material[2].needsUpdate = true;
}

function resetScrambleRow() {
    selectedLetters = [];
    answerBoxes.forEach(box => {
        box.userData.letterPlaced = null;
        const textCanvas = document.createElement('canvas');
        textCanvas.width = 256;
        textCanvas.height = 256;
        const ctx = textCanvas.getContext('2d');
        ctx.fillStyle = '#E8E4D8';
        ctx.fillRect(0, 0, 256, 256);
        ctx.strokeStyle = '#7B4B17';
        ctx.lineWidth = 10;
        ctx.strokeRect(8, 8, 240, 240);
        box.material[4].map = new THREE.CanvasTexture(textCanvas);
        box.material[4].needsUpdate = true;
        box.material[2].color.setHex(0xE8E4D8);
        box.material[2].needsUpdate = true;
    });
    letterBoxes.forEach(box => {
        box.userData.isUsed = false;
        box.visible = true;
    });
}

document.getElementById('backToMenuBtn').addEventListener('click', backToMenu);
document.getElementById('nextWordBtn').addEventListener('click', nextWord);
document.getElementById('soundToggle').addEventListener('click', () => {
    speechEnabled = !speechEnabled;
    document.getElementById('soundToggle').textContent = speechEnabled ? '🔊 Speech: ON' : '🔇 Speech: OFF';
});
document.getElementById('resetBtn').addEventListener('click', () => {
    if (currentGame === 'scramble') {
        resetScrambleRow();
    }
    letterBoxes.forEach(m => {
        if (m.userData) m.userData.isJumping = false;
        m.position.y = 0;
        m.scale.setScalar(1);
    });
});

document.addEventListener('keydown', (e) => {
    const key = e.key.toUpperCase();
    if(currentGame === "scramble") return;
    
    const mesh = letterBoxes.find(m => !m.userData.isAnswerSlot && m.userData.letter === key);
   
