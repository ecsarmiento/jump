// 🌻 Sunflower Learning Games — COMPLETE VERSION
const COLORS = { yellow: 0xFFDD44, brown: 0x7B4B17, cream: 0xFFFDF7, gold: 0xFFC125, green: 0x86D460, red: 0xFF7777 };

let speechEnabled = true, currentGame = "menu", selectedGrade = 1, spellingIndex = 0, targetLetter = "";
let scrambleWord = "", scrambledLetters = [], selectedLetters = [], letterBoxes = [], answerBoxes = [];

function speak(t) {
    if (!speechEnabled) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t);
    u.rate = 0.75; u.pitch = 1.2;
    speechSynthesis.speak(u);
}

const wordBank = {
    1: [
        "ant", "ball", "bear", "bird", "book", "cat", "cow", "day", "dog", "duck",
        "egg", "fish", "fox", "frog", "girl", "goat", "hat", "hen", "hill", "home",
        "horse", "house", "kite", "lake", "lion", "man", "moon", "nest", "pen", "pig",
        "pond", "rain", "rat", "rock", "rose", "ship", "sky", "snake", "sun", "tree",
        "truck", "wagon", "water", "wolf", "wood", "yellow", "zoo", "star", "fish", "leaf"
    ],
    2: [
        "apple", "baby", "back", "balloon", "beach", "bear", "beauty", "bed", "bell", "bird",
        "black", "blue", "board", "boat", "box", "bread", "break", "brush", "bus", "cake",
        "car", "card", "chair", "chicken", "child", "cloud", "coat", "corn", "cow", "cup",
        "dance", "deer", "desk", "door", "dream", "dress", "drink", "ear", "egg", "eye",
        "farm", "fire", "fish", "floor", "flower", "game", "garden", "girl", "glass", "grass"
    ],
    3: [
        "beautiful", "because", "before", "better", "birds", "birthday", "blackbird", "bluejay", "breeze", "bridge",
        "bright", "build", "butterfly", "carpet", "castle", "caterpillar", "cave", "ceiling", "center", "champion",
        "chocolate", "citizen", "clever", "climb", "clouds", "coast", "colorful", "corner", "cottage", "country",
        "crystal", "curtain", "dancing", "dolphin", "dragon", "dreams", "earth", "engine", "evening", "family",
        "feather", "forest", "freedom", "garden", "gentle", "glad", "golden", "harvest", "heaven", "honest"
    ],
    4: [
        "absolute", "adventure", "amazing", "ancient", "announce", "anywhere", "awesome", "balance", "battery", "beauty",
        "believe", "beneath", "bicycle", "boundary", "bravery", "breakfast", "capture", "carefully", "cascade", "celebrate",
        "challenge", "champion", "chapter", "charms", "cheerful", "citizen", "climate", "comfort", "combine", "comfort",
        "compass", "complex", "concert", "connect", "courage", "creative", "crystal", "curiosity", "dangerous", "delicious",
        "delight", "diamond", "distant", "eagerly", "elegant", "emerald", "energy", "explore", "fantastic", "freedom"
    ],
    5: [
        "accomplish", "achievement", "adventure", "appreciate", "beautifully", "brilliant", "celebration", "challenge", "character", "citizenship",
        "comfortable", "communication", "community", "compassion", "confidence", "connection", "consequence", "consider", "courage", "creative",
        "creativity", "curiosity", "dedicated", "determine", "difference", "discovery", "education", "encourage", "enthusiasm", "environment",
        "excellence", "exploration", "friendship", "generosity", "gratitude", "happiness", "imagination", "importance", "inspiration", "integrity",
        "intelligence", "journey", "knowledge", "leadership", "opportunity", "persevere", "respect", "strength", "treasure", "wisdom"
    ]
};


// Replaced old renderer setup with this
const canvas = document.getElementById('gameCanvas');
const dpr = window.devicePixelRatio || 1; // Fix blurry letters on high-res screens
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(dpr, 2)); // Cap at 2x for performance
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0xFFFDF7, 1);
renderer.shadowMap.enabled = true;


scene.add(new THREE.AmbientLight(0xFFFFFF, 0.7));
const sunLight = new THREE.DirectionalLight(0xFFF8C8, 1.0);
sunLight.position.set(10, 15, 10);
sunLight.castShadow = true;
scene.add(sunLight);
camera.position.set(0, 5, 12);
camera.lookAt(0, 0, 0);

function createLetterCube(letter, x, y, isAnswerSlot=false) {
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const ctx = c.getContext('2d');
    
    const bgColor = isAnswerSlot ? '#E8E4D8' : '#FFDD44';
    const borderColor = '#7B4B17';
    
    ctx.clearRect(0, 0, 512, 512);
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, 512, 512);
    
    ctx.fillStyle = borderColor;
    ctx.font = 'bold 320px Arial Rounded MT Bold, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(letter, 256, 270);
    
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = 20;
    ctx.strokeRect(15, 15, 482, 482);

    const texture = new THREE.CanvasTexture(c);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    
    const matColor = isAnswerSlot ? 0xE8E4D8 : COLORS.yellow;
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.4, 1.4, 0.4),
        [
            new THREE.MeshLambertMaterial({color:COLORS.brown}),
            new THREE.MeshLambertMaterial({color:COLORS.brown}),
            new THREE.MeshLambertMaterial({color:matColor}),
            new THREE.MeshLambertMaterial({color:COLORS.brown}),
            new THREE.MeshLambertMaterial({map: texture}),
            new THREE.MeshLambertMaterial({color:COLORS.brown})
        ]
    );

    mesh.position.set(x,y,0);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.userData = { letter, isAnswerSlot, isUsed:false, state:'idle' };
    return mesh;
}

function clearGrid() {
    letterBoxes.forEach(m=>scene.remove(m));
    answerBoxes.forEach(m=>scene.remove(m));
    letterBoxes = []; answerBoxes = []; selectedLetters = [];
}

function buildScrambleGrid(word) {
    clearGrid();
    scrambleWord = word.toUpperCase();
    scrambledLetters = scrambleWord.split('').sort(()=>Math.random()-0.5);
    const len = scrambleWord.length, w = len*1.6, sx = -w/2 + 0.8;
    for(let i=0;i<len;i++){
        const m = createLetterCube('', sx+i*1.6, 2.5, true);
        scene.add(m); answerBoxes.push(m);
    }
    for(let i=0;i<len;i++){
        const m = createLetterCube(scrambledLetters[i], sx+i*1.6, 0);
        scene.add(m); letterBoxes.push(m);
    }
    speak(`Unscramble the letters to make: ${word}`);
}

function checkAnswer() {
    if(selectedLetters.join('') === scrambleWord) {
        speak("Correct! Well done!");
        answerBoxes.forEach((b,i)=>setTimeout(()=>{
            b.material[2].color.setHex(COLORS.green);
        },i*150));
        return true;
    }
    return false;
}

function createSunflower(x,z){
    const g = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.1,4,8), new THREE.MeshLambertMaterial({color:0x5A8F3C}));
    stem.position.y = -1.5; g.add(stem);
    const center = new THREE.Mesh(new THREE.SphereGeometry(0.35,16,16), new THREE.MeshLambertMaterial({color:COLORS.brown}));
    center.position.y = 0.5; g.add(center);
    for(let i=0;i<10;i++){
        const a = (i/10)*Math.PI*2;
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.25,8,8), new THREE.MeshLambertMaterial({color:COLORS.yellow}));
        p.position.set(Math.cos(a)*0.5,0.5,Math.sin(a)*0.5);
        p.scale.set(1.3,0.5,0.4); g.add(p);
    }
    g.position.set(x,0,z); g.scale.set(0.6,0.6,0.6); scene.add(g);
}

function createSunflowerGarden(){
    createSunflower(-6,-3); createSunflower(6,-3);
    createSunflower(-5,4); createSunflower(5,4);
}

function createFullAlphabetGrid(){
    const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''), cols=9, sp=2.2, w=(cols-1)*sp;
    A.forEach((c,i)=>{
        const col=i%cols, row=Math.floor(i/cols), x=col*sp-w/2, z=-row*sp*1.2-3;
        const m=createLetterCube(c,x,z);
        m.userData.bobOffset=Math.random()*Math.PI*2;
        m.userData.rotationSpeed=0.003+Math.random()*0.003;
        scene.add(m); letterBoxes.push(m);
    });
}

function startGame(gameType) {
    currentGame = gameType; clearGrid();
    document.getElementById("mainMenu").style.display = "none";
    document.getElementById("gameHeader").style.display = "block";
    document.getElementById("gameBottomInstructions").style.display = "block";
    const titleEl = document.getElementById("gameTitle");
    const instrEl = document.getElementById("gameInstruction");
    const gradeSel = document.getElementById("gradeSelector");
    letterBoxes = []; answerBoxes = [];

    if(gameType === "letters") {
        titleEl.textContent = "Jumping Letters A–Z";
        instrEl.textContent = "Click or type a letter to make it jump!";
        gradeSel.style.display = "none";
        createFullAlphabetGrid();
    } else if(gameType === "spelling") {
        titleEl.textContent = "Spelling Challenge";
        gradeSel.style.display = "block";
        selectedGrade = +document.getElementById("gradeLevel").value;
        spellingIndex = 0;
        createFullAlphabetGrid();
        const w = wordBank[selectedGrade][spellingIndex];
        instrEl.textContent = `Spell the word: ${w}`;
        speak(`Spell the word: ${w}`);
    } else if(gameType === "scramble") {
        titleEl.textContent = "Word Scramble Puzzle";
        gradeSel.style.display = "block";
        selectedGrade = +document.getElementById("gradeLevel").value;
        instrEl.textContent = "Click the shuffled letters to build the word!";
        speak("Click the shuffled letters to build the word!");
        spellingIndex = 0;
        buildScrambleGrid(wordBank[selectedGrade][spellingIndex]);
    } else if(gameType === "findletter") {
        titleEl.textContent = "Find the Letter!";
        gradeSel.style.display = "none";
        createFullAlphabetGrid();
        pickRandomLetter();
    }
}

function pickRandomLetter() {
    const A='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    targetLetter = A[Math.floor(Math.random()*26)];
    document.getElementById("gameInstruction").textContent = `Find the letter ${targetLetter}!`;
    speak(`Find the letter ${targetLetter}!`);
}

function backToMenu() {
    currentGame = "menu"; clearGrid();
    document.getElementById("mainMenu").style.display = "flex";
    document.getElementById("gameHeader").style.display = "none";
    document.getElementById("gameBottomInstructions").style.display = "none";
}

function nextWord() {
    selectedGrade = +document.getElementById("gradeLevel").value;
    spellingIndex++;
    if(spellingIndex >= wordBank[selectedGrade].length) spellingIndex = 0;
    if(currentGame === "scramble") buildScrambleGrid(wordBank[selectedGrade][spellingIndex]);
    else if(currentGame === "spelling") {
        const w = wordBank[selectedGrade][spellingIndex];
        document.getElementById("gameInstruction").textContent = `Spell the word: ${w}`;
        speak(`Spell the word: ${w}`);
    }
}

function updateAnswerSlotTexture(mesh, letter) {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#FFDD44'; ctx.fillRect(0,0,256,256);
    ctx.fillStyle = '#7B4B17';
    ctx.font = 'bold 160px Arial Rounded MT Bold';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(letter, 128, 135);
    ctx.strokeStyle = '#7B4B17'; ctx.lineWidth = 10;
    ctx.strokeRect(8,8,240,240);
    mesh.material[4].map = new THREE.CanvasTexture(c);
    mesh.material[4].needsUpdate = true;
    mesh.material[2].color.setHex(COLORS.yellow);
    mesh.material[2].needsUpdate = true;
}

function resetScrambleRow() {
    selectedLetters = [];
    answerBoxes.forEach(box=>{
        box.userData.letterPlaced = null;
        const c = document.createElement('canvas'); c.width = c.height = 256;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#E8E4D8'; ctx.fillRect(0,0,256,256);
        ctx.strokeStyle = '#7B4B17'; ctx.lineWidth = 10;
        ctx.strokeRect(8,8,240,240);
        box.material[4].map = new THREE.CanvasTexture(c);
        box.material[4].needsUpdate = true;
        box.material[2].color.setHex(0xE8E4D8);
        box.material[2].needsUpdate = true;
    });
    letterBoxes.forEach(b=>{b.userData.isUsed=false; b.visible=true;});
}

function handleLetterClick(mesh) {
    const letter = mesh.userData.letter;
    if(currentGame === "scramble") {
        const slot = answerBoxes.find(b=>!b.userData.letterPlaced);
        if(!slot) return;
        mesh.userData.isUsed = true; mesh.visible = false;
        slot.userData.letterPlaced = letter;
        selectedLetters.push(letter);
        updateAnswerSlotTexture(slot, letter);
        if(selectedLetters.length === scrambleWord.length) {
            setTimeout(()=>{
                if(!checkAnswer()) {
                    speak("Not quite right. Try again!");
                    resetScrambleRow();
                }
            },400);
        }
    } else if(currentGame === "findletter") {
        if(letter === targetLetter) {
            speak("Correct! Well done!");
            mesh.scale.setScalar(1.3);
            setTimeout(()=>mesh.scale.setScalar(1),400);
            setTimeout(pickRandomLetter,1200);
        } else speak(`That's ${letter}. Try again!`);
    } else speak(letter);
}

const raycaster = new THREE.Raycaster(), mouse = new THREE.Vector2();
canvas.addEventListener('click', e=>{
    mouse.x = (e.clientX/innerWidth)*2-1;
    mouse.y = -(e.clientY/innerHeight)*2+1;
    raycaster.setFromCamera(mouse, camera);
    const list = letterBoxes.filter(b=>!b.userData.isAnswerSlot && !b.userData.isUsed);
    const hit = raycaster.intersectObjects(list);
    if(hit.length) handleLetterClick(hit[0].object);
});

document.addEventListener('keydown', e=>{
    if(currentGame === "scramble") return;
    const key = e.key.toUpperCase();
    const m = letterBoxes.find(x=>!x.userData.isAnswerSlot && x.userData.letter===key);
    if(m) handleLetterClick(m);
});

document.getElementById('backToMenuBtn').onclick = backToMenu;
document.getElementById('nextWordBtn').onclick = nextWord;
document.getElementById('soundToggle').onclick = function(){
    speechEnabled = !speechEnabled;
    this.textContent = speechEnabled ? '🔊 Speech: ON' : '🔇 Speech: OFF';
};
document.getElementById('resetBtn').onclick = function(){
    if(currentGame==='scramble') resetScrambleRow();
    letterBoxes.forEach(m=>{if(m.userData)m.userData.isJumping=false; m.position.y=0; m.scale.setScalar(1);});
};

let startTime=null;
function animate(ts){
    requestAnimationFrame(animate);
    if(!startTime) startTime=ts;
    const el=ts-startTime;
    letterBoxes.forEach(m=>{
        if(!m.userData.isAnswerSlot && m.userData.bobOffset!==undefined){
            m.position.y = Math.sin(el*0.001 + m.userData.bobOffset)*0.15;
            m.rotation.y += m.userData.rotationSpeed;
        }
    });
    renderer.render(scene,camera);
}

window.addEventListener('load',()=>{
    createSunflowerGarden();
    setTimeout(()=>{
        const ld=document.getElementById('loading');
        if(ld){ld.style.opacity='0'; setTimeout(()=>ld.style.display='none',500);}
    },600);
    document.getElementById("gameHeader").style.display="none";
    document.getElementById("gameBottomInstructions").style.display="none";
    animate(0);
});

window.addEventListener('resize',()=>{
    camera.aspect=innerWidth/innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth,innerHeight);
});
