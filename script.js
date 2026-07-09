const canvas = document.getElementById('twibbonCanvas');
const ctx = canvas.getContext('2d');

const photoInput = document.getElementById('photoInput');
const photoInputTop = document.getElementById('photoInputTop');
const zoomRange = document.getElementById('zoomRange');
const rotateRange = document.getElementById('rotateRange');
const zoomValue = document.getElementById('zoomValue');
const rotateValue = document.getElementById('rotateValue');
const centerBtn = document.getElementById('centerBtn');
const resetBtn = document.getElementById('resetBtn');
const downloadBtn = document.getElementById('downloadBtn');

const popup = document.getElementById('welcomePopup');
const startBtn = document.getElementById('startBtn');
const musicBtn = document.getElementById('musicBtn');
const bgMusic = document.getElementById('bgMusic');

const frame = new Image();
frame.src = 'assets/frame-sd-an-nur-final.png';

let photo = null;
let dragging = false;
let last = { x: 0, y: 0 };

let state = {
  x: canvas.width / 2,
  y: canvas.height / 2,
  scale: 1,
  rotation: 0
};

function updateLabels() {
  zoomValue.textContent = Math.round(Number(zoomRange.value) * 100) + '%';
  rotateValue.textContent = Number(rotateRange.value) + '°';
}

function playMusic() {
  bgMusic.volume = 0.55;
  const playPromise = bgMusic.play();

  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        musicBtn.textContent = '🔊 Musik';
      })
      .catch(() => {
        musicBtn.textContent = '▶️ Putar Musik';
      });
  }
}

function pauseMusic() {
  bgMusic.pause();
  musicBtn.textContent = '🔇 Musik';
}

window.addEventListener('load', playMusic);

startBtn.addEventListener('click', () => {
  popup.classList.add('hide');
  playMusic();
});

musicBtn.addEventListener('click', () => {
  if (bgMusic.paused) {
    playMusic();
  } else {
    pauseMusic();
  }
});

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (photo) {
    ctx.save();
    ctx.translate(state.x, state.y);
    ctx.rotate((state.rotation * Math.PI) / 180);
    ctx.scale(state.scale, state.scale);
    ctx.drawImage(photo, -photo.width / 2, -photo.height / 2);
    ctx.restore();
  } else {
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, '#ecfff4');
    gradient.addColorStop(1, '#ffffff');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#0b7e3b';
    ctx.font = 'bold 64px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Upload Foto Anda', canvas.width / 2, canvas.height / 2 - 25);

    ctx.fillStyle = '#607467';
    ctx.font = '32px Arial';
    ctx.fillText('Frame twibbon sudah otomatis terpasang', canvas.width / 2, canvas.height / 2 + 36);
  }

  if (frame.complete) {
    ctx.drawImage(frame, 0, 0, canvas.width, canvas.height);
  }
}

function fitPhoto() {
  if (!photo) return;
  const coverScale = Math.max(canvas.width / photo.width, canvas.height / photo.height);
  state.scale = coverScale;
  state.x = canvas.width / 2;
  state.y = canvas.height / 2;
  state.rotation = 0;
  zoomRange.value = coverScale.toFixed(2);
  rotateRange.value = 0;
  updateLabels();
}

function loadImage(file) {
  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      photo = img;
      fitPhoto();
      draw();
      document.getElementById('editor').scrollIntoView({ behavior: 'smooth' });
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function pointer(event) {
  const rect = canvas.getBoundingClientRect();
  const clientX = event.touches ? event.touches[0].clientX : event.clientX;
  const clientY = event.touches ? event.touches[0].clientY : event.clientY;

  return {
    x: (clientX - rect.left) * (canvas.width / rect.width),
    y: (clientY - rect.top) * (canvas.height / rect.height)
  };
}

function startDrag(event) {
  if (!photo) return;
  dragging = true;
  last = pointer(event);
}

function moveDrag(event) {
  if (!dragging || !photo) return;
  event.preventDefault();
  const pos = pointer(event);
  state.x += pos.x - last.x;
  state.y += pos.y - last.y;
  last = pos;
  draw();
}

function endDrag() {
  dragging = false;
}

photoInput.addEventListener('change', e => {
  const file = e.target.files[0];
  if (file) loadImage(file);
});

photoInputTop.addEventListener('change', e => {
  const file = e.target.files[0];
  if (file) loadImage(file);
});

zoomRange.addEventListener('input', function() {
  state.scale = Number(this.value);
  updateLabels();
  draw();
});

rotateRange.addEventListener('input', function() {
  state.rotation = Number(this.value);
  updateLabels();
  draw();
});

centerBtn.addEventListener('click', function() {
  state.x = canvas.width / 2;
  state.y = canvas.height / 2;
  draw();
});

resetBtn.addEventListener('click', function() {
  photo = null;
  photoInput.value = '';
  photoInputTop.value = '';

  state = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    scale: 1,
    rotation: 0
  };

  zoomRange.value = 1;
  rotateRange.value = 0;
  updateLabels();
  draw();
});

downloadBtn.addEventListener('click', function() {
  draw();
  const link = document.createElement('a');
  link.download = 'twibbon-mpls-sd-islam-plus-an-nur-cikarang-barat-ta-2026-2027.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
});

canvas.addEventListener('mousedown', startDrag);
canvas.addEventListener('mousemove', moveDrag);
window.addEventListener('mouseup', endDrag);

canvas.addEventListener('touchstart', startDrag, { passive: false });
canvas.addEventListener('touchmove', moveDrag, { passive: false });
window.addEventListener('touchend', endDrag);

frame.onload = draw;
updateLabels();
draw();
