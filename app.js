// -----------------------------
// ELEMENT
// -----------------------------

const video = document.getElementById("video");

const countdown = document.getElementById("countdown");

const flash = document.getElementById("flash");

const captureCanvas = document.getElementById("captureCanvas");

const captureCtx = captureCanvas.getContext("2d");

const startBtn = document.getElementById("startBtn");

const retakeBtn = document.getElementById("retakeBtn");

const downloadBtn = document.getElementById("downloadBtn");

const newBtn = document.getElementById("newBtn");

const timerSelect = document.getElementById("timerSelect");

const filterSelect = document.getElementById("filterSelect");

const frameSelect = document.getElementById("frameSelect");

const shutter = document.getElementById("shutterSound");

downloadBtn.disabled = true;
// -----------------------------
// DATA
// -----------------------------

let stream = null;

let photos = [];

let currentFilter = "none";
// ----------------------
// FILTER LIST
// ----------------------

const filters = {

    none: "none",

    bw: "grayscale(100%)",

    vintage: "sepia(70%) contrast(105%) brightness(105%)",

    warm: "contrast(110%) saturate(120%)",

    cool: "hue-rotate(180deg) saturate(110%)"

};

let currentFrame = "red";

// ==========================
// FRAME LIST
// ==========================

const frameList = {

    red: "assets/frames/red.png",

    black: "assets/frames/black.png",

    pink: "assets/frames/pink.png",

    cream: "assets/frames/cream.png"

};

const frameOverlay = document.getElementById("frameOverlay");

// -----------------------------
// START CAMERA
// -----------------------------

async function startCamera(){

    try{

        stream = await navigator.mediaDevices.getUserMedia({

            video:{

                width:1280,

                height:720,

                facingMode:"user"

            },

            audio:false

        });

        video.srcObject = stream;
        video.style.filter = filters.none;

    }

    catch(error){

        alert("Tidak dapat membuka kamera.");

        console.error(error);

    }

}

// -----------------------------
// STOP CAMERA
// -----------------------------

function stopCamera(){

    if(!stream) return;

    stream.getTracks().forEach(track=>track.stop());

}

// -----------------------------
// LOAD
// -----------------------------

window.addEventListener("load",()=>{

    startCamera();

});

// ----------------------
// FILTER
// ----------------------

filterSelect.addEventListener("change",()=>{

    currentFilter = filterSelect.value;

    video.style.filter = filters[currentFilter];

});

// -----------------------------
// EXIT
// -----------------------------

window.addEventListener("beforeunload",()=>{

    stopCamera();

});

// Preview Photo
const preview = [

    document.getElementById("photo1"),

    document.getElementById("photo2"),

    document.getElementById("photo3"),

    document.getElementById("photo4")

];

// ----------------------
// Delay
// ----------------------

function sleep(ms){

    return new Promise(resolve=>setTimeout(resolve,ms));

}

// ----------------------
// Countdown
// ----------------------

async function startCountdown(){

    let timer = parseInt(timerSelect.value);

    countdown.style.opacity = "1";

    while(timer > 0){

        countdown.innerHTML = timer;

        await sleep(1000);

        timer--;

    }

    countdown.innerHTML = "📸";

    await sleep(500);

    countdown.style.opacity = "0";

}

// ----------------------
// Flash
// ----------------------

async function cameraFlash(){

    flash.classList.add("flash-animation");

    await sleep(250);

    flash.classList.remove("flash-animation");

}

// ----------------------
// Capture
// ----------------------

async function capturePhoto(){

    captureCanvas.width = video.videoWidth;
    captureCanvas.height = video.videoHeight;

    captureCtx.save();

    captureCtx.filter = filters[currentFilter];

    // Mirror seperti preview
    captureCtx.translate(captureCanvas.width, 0);
    captureCtx.scale(-1, 1);

    captureCtx.drawImage(
        video,
        0,
        0,
        captureCanvas.width,
        captureCanvas.height
    );

    captureCtx.restore();

    playShutter();

    await cameraFlash();

    return captureCanvas.toDataURL("image/png");

}

// ----------------------
// CAPTURE SESSION
// ----------------------

async function captureSession(){

    photos = [];

    preview.forEach(img => img.src = "");

    for(let i = 0; i < 4; i++){

        await startCountdown();

        const image = await capturePhoto();

        photos.push(image);

        preview[i].src = image;

        // jeda antar foto
        if(i < 3){

            await sleep(1000);

        }

    }

    startBtn.disabled = false;
downloadBtn.disabled = false;

}

// ======================================
// EXPORT PHOTO STRIP
// ======================================

const exportCanvas = document.getElementById("exportCanvas");
const exportCtx = exportCanvas.getContext("2d");

async function loadImage(src){

    return new Promise((resolve,reject)=>{

        const img = new Image();

        img.onload = ()=>resolve(img);

        img.onerror = reject;

        img.src = src;

    });

}

async function exportStrip(){

    if(photos.length !== 4){

        alert("Silakan ambil 4 foto terlebih dahulu.");

        return;

    }

    // Ukuran hasil
    exportCanvas.width = 900;
    exportCanvas.height = 1800;

    exportCtx.clearRect(0,0,900,1800);

    // Posisi foto
    const slots = [

        {x:95,y:60,w:710,h:340},
        {x:95,y:440,w:710,h:340},
        {x:95,y:820,w:710,h:340},
        {x:95,y:1200,w:710,h:340}

    ];

    // Gambar 4 foto
    for(let i=0;i<4;i++){

        const img = await loadImage(photos[i]);

        exportCtx.drawImage(

            img,

            slots[i].x,

            slots[i].y,

            slots[i].w,

            slots[i].h

        );

    }

    // Overlay frame
    const frame = await loadImage(getFrame());

    exportCtx.drawImage(

        frame,

        0,

        0,

        exportCanvas.width,

        exportCanvas.height

    );

}

// ======================================
// DOWNLOAD
// ======================================

downloadBtn.addEventListener("click",async()=>{

    await exportStrip();

    const link=document.createElement("a");

    link.download="Life4Cuts.png";

    link.href=exportCanvas.toDataURL("image/png",1);

    link.click();

});

// ----------------------
// START SESSION
// ----------------------

startBtn.addEventListener("click", captureSession);

retakeBtn.addEventListener("click",()=>{

    photos = [];

    preview.forEach(img=>{

        img.removeAttribute("src");

    });

    downloadBtn.disabled = true;

});

newBtn.addEventListener("click",()=>{

    if(!confirm("Mulai sesi baru?")) return;

    photos=[];

    preview.forEach(img=>{

        img.removeAttribute("src");

    });

    downloadBtn.disabled=true;

});

// ----------------------
// SHUTTER SOUND
// ----------------------

function playShutter(){

    if(!shutter) return;

    shutter.currentTime = 0;

    shutter.play().catch(()=>{});

}

// ==========================
// GET FRAME
// ==========================

function getFrame(){

    return frameList[currentFrame];

}

// ==========================
// CHANGE FRAME
// ==========================

frameSelect.addEventListener("change",()=>{

    currentFrame = frameSelect.value;

    frameOverlay.src = frameList[currentFrame];

});

frameSelect.addEventListener("change",()=>{

    currentFrame = frameSelect.value;

    frameOverlay.style.opacity = 0;

    setTimeout(()=>{

        frameOverlay.src = frameList[currentFrame];

        frameOverlay.style.opacity = 1;

    },150);

});

exportCtx.fillStyle = "#ffffff";

exportCtx.font = "28px Poppins";

exportCtx.textAlign = "center";

exportCtx.fillText(

    new Date().toLocaleDateString(),

    450,

    1745

);