// 🌻 Sunflower Learning Games — Grades 1–5
// Built‑in Web Speech API — NO sound files needed!

// ========== CONFIG ==========
const COLORS = {
    yellow: 0xFFDD44,
    brown: 0x7B4B17,
    cream: 0xFFFDF7,
    gold: 0xFFC125,
    petal: 0xFFE55C
};

let speechEnabled = true;
let currentGame = "menu";
let selectedGrade = 1;

// 🗣️ BUILT‑IN BROWSER SPEECH (Replaces all MP3/WAV files!)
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

let spellingIndex = 0;
let targetLetter = "";

// ========== THREE.JS SCENE SETUP ==========
const canvas = document.getElementById('gameCanvas');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0xFFFDF7, 1);
renderer.shadowMap.enabled = true;

// Lighting
const ambientLight = new THREE.AmbientLight(0xFFFFFF, 0.6);
scene.add(ambientLight);

const sunLight = new THREE.DirectionalLight(0xFFF8C8, 1.0);
sunLight.position.set(15, 25, 15);
sunLight.castShadow = true;
scene.add(sunLight);

const fillLight = new THREE.DirectionalLight(0xFFE488, 0.4);
fillLight.position.set(-10, 8, -10);
scene.add(fillLight);

camera.position.set(0, 6, 16);
camera.lookAt(0, 1, 0);

const letterObjects = [];
const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

// ========== CREATE LETTER MESHES ==========
function createLetter(text, x, z) {
    const textCanvas = document.createElement('canvas');
    textCanvas.width = 256;
    textCanvas.height = 256;
    const ctx = textCanvas.getContext('2d');
    
    ctx.fillStyle = '#FFDD44';
    ctx.fillRect(0, 0, 256, 256);
    ctx.fillStyle = '#7B4B17';
    ctx.font = 'bold 180px Arial Rounded MT Bold, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 128, 140);
    ctx.strokeStyle = '#7B4B17';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 236, 236);

    const texture = new THREE.CanvasTexture(textCanvas);
    const geometry = new THREE.BoxGeometry(2.2, 2.2, 0.6);
    const materials = [
        new THREE.MeshLambertMaterial({ color: COLORS.brown }),
        new THREE.MeshLambertMaterial({ color: COLORS.brown }),
        new THREE.MeshLambertMaterial({ color: COLORS.yellow }),
        new THREE.MeshLambertMaterial({ color: COLORS.brown }),
        new THREE.MeshLambertMaterial({ map: texture }),
        new THREE.MeshLambertMaterial({ color: COLORS.brown })
    ];

    const mesh = new THREE.Mesh(geometry, materials);
    mesh.position.set(x, 0, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    
    mesh.userData = {
        letter: text,
        originalY: 0,
        isJumping: false,
        jumpStartTime: 0,
        bobOffset: Math.random() * Math.PI * 2,
        rotationSpeed: 0.005 + Math.random() * 0.005
    };
    return mesh;
}

function createAlphabetGrid() {
    const cols = 9;
    const spacing = 3.0;
    const totalWidth = (cols - 1) * spacing;
    
    ALPHABET.forEach((char, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = col * spacing - totalWidth / 2;
        const z = row * spacing * 1.3 - 5;
        
        const letterMesh = createLetter(char, x, z);
        scene.add(letterMesh);
        letterObjects.push(letterMesh);
    });
}

// ========== SUNFLOWER DECORATIONS ==========
function createSunflower(x, z) {
    const group = new THREE.Group();
    const stemGeo = new THREE.CylinderGeometry(0.08, 0.12, 6, 8);
    const stemMat = new THREE.MeshLambertMaterial({ color: 0x5A8F3C });
    const stem = new THREE.Mesh(stemGeo, stemMat);
    stem.position.y = -0.5;
    group.add(stem);
    
    const centerGeo = new THREE.SphereGeometry(0.45, 16, 16);
    const centerMat = new THREE.MeshLambertMaterial({ color: COLORS.brown });
    const center = new THREE.Mesh(centerGeo, centerMat);
    center.position.y = 2.8;
    group.add(center);
    
    for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2;
        const petalGeo = new THREE.SphereGeometry(0.35, 8, 8);
        const petalMat = new THREE.MeshLambertMaterial({ color: COLORS.yellow });
        const petal = new THREE.Mesh(petalGeo, petalMat);
        petal.position.set(Math.cos(angle) * 0.65, 2.8, Math.sin(angle) * 0.65);
        petal.scale.set(1.4, 0.6, 0.4);
        petal.rotation.z = Math.sin(angle) * 0.2;
        group.add(petal);
    }
    group.position.set(x, 0, z);
    group.scale.set(0.7, 0.7, 0.7);
    scene.add(group);
}

function createSunflowerGarden() {
    createSunflower(-14, 6);
    createSunflower(14, 6);
    createSunflower(-13, -8);
    createSunflower(13, -8);
    createSunflower(-15, -2);
    createSunflower(15, -2);
}

// ========== PETAL BURST EFFECT ==========
function createPetalBurst(position) {
    for (let i = 0; i < 12; i++) {
        const geo = new THREE.BoxGeometry(0.15, 0.05, 0.15);
        const mat = new THREE.MeshLambertMaterial({ color: COLORS.petal });
        const petal = new THREE.Mesh(geo, mat);
        petal.position.copy(position);
        petal.userData = {
            vx: (Math.random() - 0.5) * 0.15,
            vy: Math.random() * 0.12 + 0.05,
            vz: (Math.random() - 0.5) * 0.15,
            life: 1.0
        };
        scene.add(petal);
        setTimeout(() => scene.remove(petal), 1500);
    }
}

function triggerJump(mesh) {
    if (mesh.userData.isJumping) return;
    mesh.userData.isJumping = true;
    mesh.userData.jumpStartTime = performance.now();
    createPetalBurst(mesh.position.clone());
    speak(mesh.userData.letter);
}

// ========== GAME START / MENU ==========
function startGame(gameType) {
    currentGame = gameType;
    document.getElementById("mainMenu").style.display = "none";
    document.getElementById("gameHeader").style.display = "block";
    document.getElementById("gameBottomInstructions").style.display = "block";

    const titleEl = document.getElementById("gameTitle");
    const instrEl = document.getElementById("gameInstruction");
    const gradeSel = document.getElementById("gradeSelector");

    if(gameType === "letters") {
        titleEl.textContent = "Jumping Letters A–Z";
        instrEl.textContent = "Click or type a letter to make it jump!";
        gradeSel.style.display = "none";
    }
    else if(gameType === "spelling") {
        titleEl.textContent = "Spelling Challenge";
        gradeSel.style.display = "block";
        selectedGrade = Number(document.getElementById("gradeLevel").value);
        spellingIndex = 0;
        const word = wordBank[selectedGrade][spellingIndex];
        instrEl.textContent = `Spell the word: ${word}`;
        speak(`Spell the word: ${word}`);
    }
    else if(gameType === "scramble") {
        titleEl.textContent = "Word Scramble Puzzle";
        gradeSel.style.display = "block";
        selectedGrade = Number(document.getElementById("gradeLevel").value);
        instrEl.textContent = "Unscramble the letters to make the word!";
        speak("Unscramble the letters to make the word!");
    }
    else if(gameType === "findletter") {
        titleEl.textContent = "Find the Letter!";
        gradeSel.style.display = "none";
        pickRandomLetter();
    }
}

function pickRandomLetter() {
    targetLetter = ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
    document.getElementById("gameInstruction").textContent = `Find the letter ${targetLetter}!`;
    speak(`Find the letter ${targetLetter}!`);
}

function backToMenu() {
    currentGame = "menu";
    document.getElementById("mainMenu").style.display = "flex";
    document.getElementById("gameHeader").style.display = "none";
    document.getElementById("gameBottomInstructions").style.display = "none";
}

function nextWord() {
    selectedGrade = Number(document.getElementById("gradeLevel").value);
    spellingIndex++;
    if(spellingIndex >= wordBank[selectedGrade].length) spellingIndex = 0;
    const word = wordBank[selectedGrade][spellingIndex];
    document.getElementById("gameInstruction").textContent = `Spell the word: ${word}`;
    speak(`Spell the word: ${word}`);
}

// ========== INPUT & INTERACTION ==========
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

canvas.addEventListener('click', (event) => {
    mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(letterObjects);
    
    if (intersects.length > 0) {
        triggerJump(intersects[0].object);
    }
});

document.addEventListener('keydown', (e) => {
    const key = e.key.toUpperCase();
    const mesh = letterObjects.find(m => m.userData.letter === key);
    if (mesh) triggerJump(mesh);
});

document.getElementById('backToMenuBtn').addEventListener('click', backToMenu);
document.getElementById('nextWordBtn').addEventListener('click', nextWord);
document.getElementById('soundToggle').addEventListener('click', () => {
    speechEnabled = !speechEnabled;
    document.getElementById('soundToggle').textContent = speechEnabled ? '🔊 Speech: ON' : '🔇 Speech: OFF';
});
document.getElementById('resetBtn').addEventListener('click', () => {
    letterObjects.forEach(m => {
        m.userData.isJumping = false;
        m.position.y = m.userData.originalY;
    });
});

// ========== ANIMATION LOOP ==========
let startTime = null;
function animate(timestamp) {
    requestAnimationFrame(animate);
    if (!startTime) startTime = timestamp;
    const elapsed = timestamp - startTime;
    
    letterObjects.forEach(mesh => {
        const data = mesh.userData;
        mesh.position.y = data.originalY + Math.sin(elapsed * 0.001 + data.bobOffset) * 0.15;
        mesh.rotation.y += data.rotationSpeed;
        
        if (data.isJumping) {
            const jumpTime = timestamp - data.jumpStartTime;
            const duration = 600;
            const progress = jumpTime / duration;
            if (progress < 1) {
                mesh.position.y = data.originalY + Math.sin(progress * Math.PI) * 2.5;
                mesh.scale.setScalar(1 + Math.sin(progress * Math.PI) * 0.1);
            } else {
                data.isJumping = false;
                mesh.position.y = data.originalY;
                mesh.scale.setScalar(1);
            }
        }
    });
    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// ========== START ==========
window.addEventListener('load', () => {
    createAlphabetGrid();
    createSunflowerGarden();
    
    setTimeout(() => {
        document.getElementById('loading').style.opacity = '0';
        setTimeout(() => {
            document.getElementById('loading').style.display = 'none';
        }, 500);
    }, 800);
    
    document.getElementById("gameHeader").style.display = "none";
    document.getElementById("gameBottomInstructions").style.display = "none";
    
    animate(0);
});
