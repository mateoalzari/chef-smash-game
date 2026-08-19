// --- AUDIOS ---
const sfxEspatula = new Audio('audio/espatula.wav');
const sfxVictoria = new Audio('audio/victoria.wav');
const sfxArbitro = new Audio('audio/arbitro.wav');
const bgMenuMusic = new Audio('audio/musicapantallaprincipal.mp3');
const bgGameMusic = new Audio('audio/pelea.mp3');

bgMenuMusic.volume = 0.4;
bgGameMusic.volume = 0.25;
sfxEspatula.volume = 1.0;
sfxVictoria.volume = 0.9;
sfxArbitro.volume = 0.8;

bgMenuMusic.loop = true;
bgGameMusic.loop = true;

sfxEspatula.load();
sfxVictoria.load();
sfxArbitro.load();

// --- CARGA DE IMÁGENES ---
function cargarImagen(ruta) {
  const img = new Image();
  img.src = ruta + '?v=' + new Date().getTime(); 
  img.onerror = () => console.error(`❌ NO SE ENCONTRÓ: "${ruta}"`);
  return img;
}

const characters = {
  chef1: {
    normal: cargarImagen('chef.png'),
    ataque: cargarImagen('chef ataque.png'),
    muerto: cargarImagen('chef muerto.png')
  },
  chef2: {
    normal: cargarImagen('chef2.png'),
    ataque: cargarImagen('chef ataque2.png'),
    muerto: cargarImagen('chef muerto2.png')
  },
  chef3: {
    normal: cargarImagen('chef3.png'),
    ataque: cargarImagen('chef ataque3.png'),
    muerto: cargarImagen('chef muerto3.png')
  }
};

const imgEspatula    = cargarImagen('espatula.png');
const imgBurger      = cargarImagen('burguer.png');
const imgBurgerFuego = cargarImagen('burgerfuego.png');
const imgPizza       = cargarImagen('pizza.png');

// --- VARIABLES GLOBALES ---
let setupScreen, gameScreen, startBtn, p1NameInput, p2NameInput;
let p1ScoreEl, p2ScoreEl, tempValEl, leaderboardList, canvas, ctx;

let countdownText = "";
let keys = {};
let gameRunning = false;
let isCountingDown = false;
let scoreInterval;

let selectedCharP1 = 'chef1';
let selectedCharP2 = 'chef1';

// Ajustamos la estructura del jugador para el cooldown
let player1 = {
  x: 100, y: 220, width: 60, height: 60, score: 0, lives: 3, roundsWon: 0,
  name: '', isSwinging: false, isHit: false, charKey: 'chef1', canSwing: true
};

let player2 = {
  x: 840, y: 220, width: 60, height: 60, score: 0, lives: 3, roundsWon: 0,
  name: '', isSwinging: false, isHit: false, charKey: 'chef1', canSwing: true
};

let burger = {
  x: 475, y: 225, size: 50, vx: 0, vy: 0, temp: 20
};

// --- INICIALIZACIÓN ---
window.addEventListener('DOMContentLoaded', () => {
  setupScreen = document.getElementById('setup-screen');
  gameScreen = document.getElementById('game-screen');
  startBtn = document.getElementById('start-btn');
  p1NameInput = document.getElementById('p1-name');
  p2NameInput = document.getElementById('p2-name');
  p1ScoreEl = document.getElementById('p1-score');
  p2ScoreEl = document.getElementById('p2-score');
  tempValEl = document.getElementById('temp-val');
  leaderboardList = document.getElementById('high-scores-list');

  canvas = document.getElementById('gameCanvas');
  ctx = canvas.getContext('2d');
  canvas.width = 1000;
  canvas.height = 500;

  document.addEventListener('click', () => {
    if (bgMenuMusic.paused && !setupScreen.classList.contains('hidden')) {
      bgMenuMusic.play().catch(() => {});
    }
  }, { once: true });

  initCharacterSelectors();
  loadLeaderboard();

  if (startBtn) {
    startBtn.onclick = startGame;
  }
});

// Controles (Sin cambios)
window.addEventListener('keydown', e => keys[e.code] = true);
window.addEventListener('keyup', e => keys[e.code] = false);

// --- CONSTRUCTOR AUTÓNOMO DEL PANEL DE SELECCIÓN DE PERSONAJES (Sin cambios) ---
function initCharacterSelectors() {
  if (!setupScreen) return;

  const prevWrapper = document.getElementById('char-selection-wrapper');
  if (prevWrapper) prevWrapper.remove();

  const wrapper = document.createElement('div');
  wrapper.id = 'char-selection-wrapper';
  wrapper.style.cssText = `
    display: flex;
    justify-content: center;
    gap: 30px;
    margin: 20px auto;
    background: rgba(0, 0, 0, 0.6);
    padding: 15px;
    border-radius: 12px;
    border: 2px solid #fff;
    max-width: 600px;
    box-sizing: border-box;
  `;

  const charList = [
    { key: 'chef1', file: 'chef.png' },
    { key: 'chef2', file: 'chef2.png' },
    { key: 'chef3', file: 'chef3.png' }
  ];

  const p1Col = document.createElement('div');
  p1Col.style.textAlign = 'center';
  p1Col.innerHTML = '<p style="color:#f1c40f; margin-bottom:8px; font-weight:bold; font-family:sans-serif;">Chef Jugador 1</p>';
  const p1Box = document.createElement('div');
  p1Box.style.display = 'flex';
  p1Box.style.gap = '8px';

  const p2Col = document.createElement('div');
  p2Col.style.textAlign = 'center';
  p2Col.innerHTML = '<p style="color:#f1c40f; margin-bottom:8px; font-weight:bold; font-family:sans-serif;">Chef Jugador 2</p>';
  const p2Box = document.createElement('div');
  p2Box.style.display = 'flex';
  p2Box.style.gap = '8px';

  charList.forEach((char, index) => {
    const img1 = document.createElement('img');
    img1.src = char.file;
    img1.style.cssText = `
      width: 60px; height: 60px; cursor: pointer; border-radius: 8px;
      padding: 4px; background: #222; object-fit: contain;
      border: ${index === 0 ? '4px solid #f1c40f' : '2px solid #fff'};
    `;
    img1.onclick = () => {
      p1Box.querySelectorAll('img').forEach(i => i.style.border = '2px solid #fff');
      img1.style.border = '4px solid #f1c40f';
      selectedCharP1 = char.key;
    };
    p1Box.appendChild(img1);

    const img2 = document.createElement('img');
    img2.src = char.file;
    img2.style.cssText = `
      width: 60px; height: 60px; cursor: pointer; border-radius: 8px;
      padding: 4px; background: #222; object-fit: contain;
      border: ${index === 0 ? '4px solid #f1c40f' : '2px solid #fff'};
    `;
    img2.onclick = () => {
      p2Box.querySelectorAll('img').forEach(i => i.style.border = '2px solid #fff');
      img2.style.border = '4px solid #f1c40f';
      selectedCharP2 = char.key;
    };
    p2Box.appendChild(img2);
  });

  p1Col.appendChild(p1Box);
  p2Col.appendChild(p2Box);
  wrapper.appendChild(p1Col);
  wrapper.appendChild(p2Col);

  if (startBtn && startBtn.parentNode) {
    startBtn.parentNode.insertBefore(wrapper, startBtn);
  } else {
    setupScreen.appendChild(wrapper);
  }
}

// Leaderboard (Sin cambios)
function loadLeaderboard() {
  if (!leaderboardList) return;
  const scores = JSON.parse(localStorage.getItem('chefSmashScores') || '[]');
  leaderboardList.innerHTML = '';
  scores.sort((a, b) => b.score - a.score).slice(0, 5).forEach(s => {
    const li = document.createElement('li');
    li.textContent = `${s.name}: ${s.score} pts`;
    leaderboardList.appendChild(li);
  });
}

function saveScore(name, score) {
  if (!name || score === 0) return;
  const scores = JSON.parse(localStorage.getItem('chefSmashScores') || '[]');
  scores.push({ name, score });
  localStorage.setItem('chefSmashScores', JSON.stringify(scores));
  loadLeaderboard();
}

// Iniciar Partida (Sin cambios)
function startGame() {
  player1.name = (p1NameInput && p1NameInput.value.trim()) || 'Chef P1';
  player2.name = (p2NameInput && p2NameInput.value.trim()) || 'Chef P2';

  player1.charKey = selectedCharP1;
  player2.charKey = selectedCharP2;

  bgMenuMusic.pause();
  bgMenuMusic.currentTime = 0;

  setupScreen.classList.add('hidden');
  gameScreen.classList.remove('hidden');

  keys = {};
  player1.score = 0;
  player2.score = 0;
  player1.roundsWon = 0;
  player2.roundsWon = 0;

  startNewRound();
  requestAnimationFrame(gameLoop);
}

function startNewRound() {
  player1.lives = 3;
  player2.lives = 3;
  player1.isHit = false;
  player2.isHit = false;
  resetBurgerAndPositions();
  startCountdown();
}

function resetBurgerAndPositions() {
  player1.x = 100;
  player1.y = 220;
  player2.x = 840;
  player2.y = 220;
  
  burger.x = (canvas.width / 2) - (burger.size / 2);
  burger.y = (canvas.height / 2) - (burger.size / 2);
  burger.temp = 20;
  burger.vx = 0;
  burger.vy = 0;
  if (tempValEl) tempValEl.textContent = burger.temp;
}

function startCountdown() {
  gameRunning = false;
  isCountingDown = true;
  let count = 3;
  countdownText = count.toString();
  
  sfxArbitro.currentTime = 0;
  sfxArbitro.play().catch(() => {});

  let timer = setInterval(() => {
    count--;
    if (count > 0) {
      countdownText = count.toString();
      sfxArbitro.currentTime = 0;
      sfxArbitro.play().catch(() => {});
    } else if (count === 0) {
      countdownText = "¡GO!";
      sfxArbitro.currentTime = 0;
      sfxArbitro.play().catch(() => {});
    } else {
      clearInterval(timer);
      countdownText = "";
      isCountingDown = false;
      gameRunning = true;

      bgGameMusic.currentTime = 0;
      bgGameMusic.play().catch(() => {});

      burger.vx = Math.random() > 0.5 ? 5.5 : -5.5;
      burger.vy = (Math.random() * 4) - 2;

      clearInterval(scoreInterval);
      scoreInterval = setInterval(() => {
        if (gameRunning) {
          player1.score += 10;
          player2.score += 10;
          if (p1ScoreEl) p1ScoreEl.textContent = player1.score;
          if (p2ScoreEl) p2ScoreEl.textContent = player2.score;
        }
      }, 1000);
    }
  }, 900);
}

function loseLifeFluido(player) {
  player.lives--;
  burger.vx *= -1;
  
  player.isHit = true;
  setTimeout(() => player.isHit = false, 600);

  if (player.lives <= 0) {
    let winner = player === player1 ? player2 : player1;
    winner.roundsWon++;
    
    bgGameMusic.pause();
    sfxVictoria.currentTime = 0;
    sfxVictoria.play().catch(() => {});

    if (winner.roundsWon >= 3) {
      gameRunning = false;
      clearInterval(scoreInterval);
      saveScore(winner.name, winner.score);
      
      setTimeout(() => {
        alert(`🏆 ¡${winner.name} GANA EL PARTIDO COMPLETO! 🏆\nScore Final: ${winner.score}`);
        gameScreen.classList.add('hidden');
        setupScreen.classList.remove('hidden');
        bgMenuMusic.play().catch(() => {});
      }, 300);
    } else {
      gameRunning = false;
      clearInterval(scoreInterval);
      setTimeout(() => {
        alert(`¡${winner.name} se lleva esta ronda!\nRondas: ${player1.name} [${player1.roundsWon}] - [${player2.roundsWon}] ${player2.name}`);
        startNewRound();
      }, 300);
    }
  }
}

// (Sin cambios)
function impactarHamburguesa(player, esAtaqueEspatula = false) {
  burger.temp += esAtaqueEspatula ? 10 : 5;
  if (tempValEl) tempValEl.textContent = burger.temp;

  let extraSpeed = Math.min(burger.temp * 0.05, 6.5);
  let calculatedSpeed = 5.5 + extraSpeed;

  let burgerCenterY = burger.y + burger.size / 2;
  let playerCenterY = player.y + player.height / 2;
  let dy = burgerCenterY - playerCenterY;

  burger.vx = (player === player1 ? 1 : -1) * calculatedSpeed;
  burger.vy = (dy / 7) || (Math.random() * 2 - 1);

  if (esAtaqueEspatula) {
    let soundClone = sfxEspatula.cloneNode();
    soundClone.volume = 1.0;
    soundClone.play().catch(() => {});
  }
}

// (Sin cambios)
function checkBodyCollision(player) {
  if (player === player1 && burger.vx > 0) return;
  if (player === player2 && burger.vx < 0) return;

  let bx = burger.x, by = burger.y, bw = burger.size, bh = burger.size;
  let px = player.x, py = player.y, pw = player.width, ph = player.height;

  if (px < bx + bw && px + pw > bx && py < by + bh && py + ph > by) {
    impactarHamburguesa(player, false);
  }
}

function update() {
  if (!gameRunning) return;

  const speed = 6;
  const netX = canvas.width / 2;

  // Jugador 1
  if (keys['KeyW'] && player1.y > 0) player1.y -= speed;
  if (keys['KeyS'] && player1.y < canvas.height - player1.height) player1.y += speed;
  if (keys['KeyA'] && player1.x > 0) player1.x -= speed;
  if (keys['KeyD'] && player1.x < netX - player1.width - 10) player1.x += speed;

  // Jugador 2
  if (keys['ArrowUp'] && player2.y > 0) player2.y -= speed;
  if (keys['ArrowDown'] && player2.y < canvas.height - player2.height) player2.y += speed;
  if (keys['ArrowLeft'] && player2.x > netX + 10) player2.x -= speed;
  if (keys['ArrowRight'] && player2.x < canvas.width - player2.width) player2.x += speed;

  // Espátula (Ajustado para cooldown)
  if (keys['KeyF']) swingSpatula(player1);
  if (keys['KeyL']) swingSpatula(player2);

  // Hamburguesa
  burger.x += burger.vx;
  burger.y += burger.vy;

  if (burger.y <= 0 || burger.y + burger.size >= canvas.height) {
    burger.vy *= -1;
  }

  checkBodyCollision(player1);
  checkBodyCollision(player2);

  if (burger.x <= 0) loseLifeFluido(player1);
  if (burger.x + burger.size >= canvas.width) loseLifeFluido(player2);
}

// --- FUNCIÓN DE ATAQUE CORREGIDA (Con Cooldown) ---
function swingSpatula(player) {
  // 1. Si está en cooldown (espera), salir
  if (!player.canSwing || player.isSwinging) return;

  // 2. Activar cooldown
  player.isSwinging = true;
  player.canSwing = false;

  // Sonido y reset cooldown visual de ataque (isSwinging)
  setTimeout(() => player.isSwinging = false, 250);

  // reset cooldown de impacto físico (canSwing) - Aquí está el Fix
  setTimeout(() => player.canSwing = true, 300); // 300ms de cooldown total

  // 3. Procesar Impacto
  let burgerCenterX = burger.x + burger.size / 2;
  let burgerCenterY = burger.y + burger.size / 2;
  let playerCenterX = player.x + player.width / 2;
  let playerCenterY = player.y + player.height / 2;

  let dx = burgerCenterX - playerCenterX;
  let dy = burgerCenterY - playerCenterY;
  let dist = Math.sqrt(dx * dx + dy * dy);

  // Alcance de la espátula
  if (dist < 110) {
    impactarHamburguesa(player, true);
  } else {
    // Sonido de "fallo" si no impacta
    let soundClone = sfxEspatula.cloneNode();
    soundClone.volume = 1.0;
    soundClone.play().catch(() => {});
  }
}

// (Sin cambios)
function drawPizzaLives(lives, startX) {
  for (let i = 0; i < lives; i++) {
    if (imgPizza.complete && imgPizza.naturalWidth !== 0) {
      ctx.drawImage(imgPizza, startX + (i * 36), 15, 30, 30);
    } else {
      ctx.fillStyle = '#f39c12';
      ctx.font = '16px "Press Start 2P"';
      ctx.fillText('🍕', startX + (i * 32), 35);
    }
  }
}

// (Sin cambios)
function drawPlayer(player, isP1) {
  const charSet = characters[player.charKey] || characters.chef1;
  let currentImg = charSet.normal;

  if (player.isHit) {
    currentImg = charSet.muerto;
  } else if (player.isSwinging) {
    currentImg = charSet.ataque;
  }

  if (currentImg.complete && currentImg.naturalWidth !== 0) {
    ctx.drawImage(currentImg, player.x, player.y, player.width, player.height);
  } else {
    ctx.fillStyle = player.isSwinging ? '#f39c12' : '#e74c3c';
    ctx.fillRect(player.x, player.y, player.width, player.height);
  }

  if (player.isSwinging && imgEspatula.complete && imgEspatula.naturalWidth !== 0) {
    let spatSize = 65;
    let spatX = isP1 ? player.x + player.width - 5 : player.x - spatSize + 5;
    let spatY = player.y - 5;
    ctx.drawImage(imgEspatula, spatX, spatY, spatSize, spatSize);
  }
}

// (Sin cambios)
function draw() {
  ctx.fillStyle = '#27ae60';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.setLineDash([10, 10]);
  ctx.beginPath();
  ctx.moveTo(canvas.width / 2, 0);
  ctx.lineTo(canvas.width / 2, canvas.height);
  ctx.stroke();
  ctx.setLineDash([]);

  drawPizzaLives(player1.lives, 25);
  drawPizzaLives(player2.lives, 860);

  drawPlayer(player1, true);
  drawPlayer(player2, false);

  let selectedBurger = (burger.temp >= 60 && imgBurgerFuego.complete && imgBurgerFuego.naturalWidth !== 0) 
    ? imgBurgerFuego 
    : imgBurger;

  if (selectedBurger.complete && selectedBurger.naturalWidth !== 0) {
    ctx.drawImage(selectedBurger, burger.x, burger.y, burger.size, burger.size);
  } else {
    let r = Math.min(255, 140 + burger.temp * 2.5);
    let g = Math.max(0, 80 - burger.temp * 1.5);
    ctx.fillStyle = `rgb(${r}, ${g}, 20)`;
    ctx.beginPath();
    ctx.arc(burger.x + burger.size/2, burger.y + burger.size/2, burger.size/2, 0, Math.PI * 2);
    ctx.fill();
  }

  if (isCountingDown) {
    ctx.fillStyle = '#f1c40f';
    ctx.font = '40px "Press Start 2P"';
    ctx.textAlign = 'center';
    ctx.fillText(countdownText, canvas.width / 2, canvas.height / 2 + 15);
    ctx.textAlign = 'left';
  }
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}