// Elemen DOM
const nameInputContainer = document.getElementById('name-input-container');
const nameInput = document.getElementById('name-input');
const startGameBtn = document.getElementById('start-game-btn');
const gameContainer = document.getElementById('game-container');
const menuContainer = document.getElementById('menu-container');
const shopContainer = document.getElementById('shop-container');
const gameBoard = document.getElementById('game-board');
const ctx = gameBoard.getContext('2d');
const scoreDisplay = document.getElementById('score-display');
const highScoreDisplay = document.getElementById('high-score-display');
const homeScreen = document.getElementById('home-screen');
const playerNameDisplay = document.getElementById('player-name-display');
const playBtn = document.getElementById('play-btn');
const menuBtn = document.getElementById('menu-btn');
const shopBtn = document.getElementById('shop-btn');
const backBtn = document.getElementById('back-btn');
const backShopBtn = document.getElementById('back-shop-btn');
const gameOverDisplay = document.getElementById('game-over');
const finalScoreDisplay = document.getElementById('final-score');
const coinsEarnedDisplay = document.getElementById('coins-earned');
const restartBtn = document.getElementById('restart-btn');
const homeBtn = document.getElementById('home-btn');
const volumeBtn = document.getElementById('volume-btn');
const volumeSlider = document.getElementById('volume-slider');
const coinCountDisplay = document.getElementById('coin-count');
const shopCoinCountDisplay = document.getElementById('shop-coin-count');
const solidSkinsContainer = document.getElementById('solid-skins');
const gradientSkinsContainer = document.getElementById('gradient-skins');

// Menu items
const howToPlayBtn = document.getElementById('how-to-play');
const aboutGameBtn = document.getElementById('about-game');
const settingsBtn = document.getElementById('settings');

// Elemen Audio
const eatSound = document.getElementById('eat-sound');
const coinSound = document.getElementById('coin-sound');
const gameoverSound = document.getElementById('gameover-sound');
const bgMusic = document.getElementById('bg-music');

// Variabel game
let playerName = '';
let snake = [];
let food = {};
let coins = [];
let direction = 'right';
let nextDirection = 'right';
let score = 0;
let coinsCollected = 0;
let totalCoins = parseInt(localStorage.getItem('snakeCoins')) || 0;
let highScore = parseInt(localStorage.getItem('snakeHighScore')) || 0;
let gameRunning = false;
let lastRenderTime = 0;
let animationFrameId;
let volume = 0.5;
let coinSpawnTimer = 0;
let coinSpawnInterval = 10; // detik
let lastCoinSpawnTime = 0;

// Warna ular
let currentSkin = localStorage.getItem('snakeSkin') || 'solid-1';
const snakeSkins = {
    // Warna solid
    'solid-1': { type: 'solid', color: 'rgb(76, 175, 80)', price: 0 },
    'solid-2': { type: 'solid', color: 'rgb(33, 150, 243)', price: 50 },
    'solid-3': { type: 'solid', color: 'rgb(233, 30, 99)', price: 50 },
    'solid-4': { type: 'solid', color: 'rgb(255, 152, 0)', price: 50 },
    'solid-5': { type: 'solid', color: 'rgb(156, 39, 176)', price: 50 },
    'solid-6': { type: 'solid', color: 'rgb(0, 188, 212)', price: 50 },
    'solid-7': { type: 'solid', color: 'rgb(244, 67, 54)', price: 50 },
    'solid-8': { type: 'solid', color: 'rgb(139, 195, 74)', price: 50 },
    'solid-9': { type: 'solid', color: 'rgb(63, 81, 181)', price: 50 },
    'solid-10': { type: 'solid', color: 'rgb(255, 235, 59)', price: 50 },
    
    // Warna gradient
    'gradient-1': { type: 'gradient', colors: ['#FF0000', '#00FF00', '#0000FF'], price: 100 },
    'gradient-2': { type: 'gradient', colors: ['#FF00FF', '#FFFF00', '#00FFFF'], price: 100 },
    'gradient-3': { type: 'gradient', colors: ['#FF5733', '#33FF57', '#3357FF'], price: 100 },
    'gradient-4': { type: 'gradient', colors: ['#8A2BE2', '#FF7F50', '#20B2AA'], price: 100 },
    'gradient-5': { type: 'gradient', colors: ['#FF1493', '#00BFFF', '#7CFC00'], price: 100 },
    'gradient-6': { type: 'gradient', colors: ['#9400D3', '#4B0082', '#000080'], price: 100 },
    'gradient-7': { type: 'gradient', colors: ['#FF8C00', '#FFD700', '#ADFF2F'], price: 100 },
    'gradient-8': { type: 'gradient', colors: ['#FF69B4', '#BA55D3', '#9370DB'], price: 100 },
    'gradient-9': { type: 'gradient', colors: ['#00FA9A', '#3CB371', '#2E8B57'], price: 100 },
    'gradient-10': { type: 'gradient', colors: ['#FF6347', '#FFA07A', '#FFDAB9'], price: 100 }
};

// Daftar skin yang dimiliki
let ownedSkins = JSON.parse(localStorage.getItem('ownedSkins')) || ['solid-1'];

// Ukuran game
const gridSize = 20;
const initialSpeed = 10; // Piksel per detik
let speed = initialSpeed;

// Inisialisasi suara
eatSound.volume = volume;
coinSound.volume = volume;
gameoverSound.volume = volume;
bgMusic.volume = volume * 0.5;

// Event listeners
startGameBtn.addEventListener('click', startNameInput);
playBtn.addEventListener('click', startGame);
menuBtn.addEventListener('click', showMenu);
shopBtn.addEventListener('click', showShop);
backBtn.addEventListener('click', showHomeScreen);
backShopBtn.addEventListener('click', () => {
    shopContainer.style.display = 'none';
    menuContainer.style.display = 'block';
});
restartBtn.addEventListener('click', restartGame);
homeBtn.addEventListener('click', showHomeScreen);
volumeBtn.addEventListener('click', toggleMute);
volumeSlider.addEventListener('input', updateVolume);

// Menu event listeners
howToPlayBtn.addEventListener('click', () => alert('Kontrol:\n- Gunakan tombol panah atau WASD untuk bergerak\n- Pada perangkat mobile, gunakan swipe\n\nTujuan:\n- Makan makanan (lingkaran merah) untuk menambah panjang ular dan skor\n- Kumpulkan koin emas untuk membeli warna ular baru\n- Hindari menabrak dinding atau tubuh sendiri'));
aboutGameBtn.addEventListener('click', () => alert('Game Ular Klasik\nDikembangkan dengan JavaScript\nVersi 2.0\nFitur Baru:\n- Koin untuk membeli warna ular\n- 20 pilihan warna berbeda'));
settingsBtn.addEventListener('click', () => alert('Pengaturan:\n- Gunakan slider volume untuk mengatur suara\n- Tekan tombol speaker untuk mute/unmute'));

// Inisialisasi toko
function initializeShop() {
    solidSkinsContainer.innerHTML = '';
    gradientSkinsContainer.innerHTML = '';
    
    // Tambahkan skin solid
    for (let i = 1; i <= 10; i++) {
        const skinId = `solid-${i}`;
        const skin = snakeSkins[skinId];
        const skinElement = document.createElement('div');
        skinElement.className = `snake-skin ${ownedSkins.includes(skinId) ? 'owned' : ''} ${currentSkin === skinId ? 'selected' : ''}`;
        skinElement.style.background = skin.color;
        skinElement.onclick = () => selectSkin(skinId);
        
        const skinContainer = document.createElement('div');
        skinContainer.style.display = 'inline-block';
        skinContainer.style.margin = '10px';
        skinContainer.style.textAlign = 'center';
        
        skinContainer.appendChild(skinElement);
        
        if (!ownedSkins.includes(skinId)) {
            const priceElement = document.createElement('div');
            priceElement.className = 'skin-price';
            priceElement.textContent = `${skin.price} koin`;
            skinContainer.appendChild(priceElement);
        } else {
            const ownedText = document.createElement('div');
            ownedText.textContent = 'Dimiliki';
            ownedText.style.fontSize = '0.8rem';
            ownedText.style.color = 'lightgreen';
            skinContainer.appendChild(ownedText);
        }
        
        solidSkinsContainer.appendChild(skinContainer);
    }
    
    // Tambahkan skin gradient
    for (let i = 1; i <= 10; i++) {
        const skinId = `gradient-${i}`;
        const skin = snakeSkins[skinId];
        const skinElement = document.createElement('div');
        skinElement.className = `snake-skin ${ownedSkins.includes(skinId) ? 'owned' : ''} ${currentSkin === skinId ? 'selected' : ''}`;
        
        // Buat gradient untuk preview
        const gradient = `linear-gradient(45deg, ${skin.colors.join(', ')})`;
        skinElement.style.background = gradient;
        skinElement.onclick = () => selectSkin(skinId);
        
        const skinContainer = document.createElement('div');
        skinContainer.style.display = 'inline-block';
        skinContainer.style.margin = '10px';
        skinContainer.style.textAlign = 'center';
        
        skinContainer.appendChild(skinElement);
        
        if (!ownedSkins.includes(skinId)) {
            const priceElement = document.createElement('div');
            priceElement.className = 'skin-price';
            priceElement.textContent = `${skin.price} koin`;
            skinContainer.appendChild(priceElement);
        } else {
            const ownedText = document.createElement('div');
            ownedText.textContent = 'Dimiliki';
            ownedText.style.fontSize = '0.8rem';
            ownedText.style.color = 'lightgreen';
            skinContainer.appendChild(ownedText);
        }
        
        gradientSkinsContainer.appendChild(skinContainer);
    }
    
    shopCoinCountDisplay.textContent = totalCoins;
}

// Fungsi untuk memilih skin
function selectSkin(skinId) {
    if (ownedSkins.includes(skinId)) {
        currentSkin = skinId;
        localStorage.setItem('snakeSkin', skinId);
        initializeShop();
    } else {
        const skin = snakeSkins[skinId];
        if (totalCoins >= skin.price) {
            if (confirm(`Beli skin ini seharga ${skin.price} koin?`)) {
                totalCoins -= skin.price;
                ownedSkins.push(skinId);
                currentSkin = skinId;
                localStorage.setItem('snakeCoins', totalCoins);
                localStorage.setItem('ownedSkins', JSON.stringify(ownedSkins));
                localStorage.setItem('snakeSkin', skinId);
                coinCountDisplay.textContent = totalCoins;
                shopCoinCountDisplay.textContent = totalCoins;
                initializeShop();
            }
        } else {
            alert(`Anda membutuhkan ${skin.price - totalCoins} koin lagi untuk membeli skin ini!`);
        }
    }
}

// Fungsi untuk memulai input nama
function startNameInput() {
    playerName = nameInput.value.trim() || 'Player';
    nameInputContainer.style.display = 'none';
    gameContainer.style.display = 'block';
    playerNameDisplay.textContent = `Player: ${playerName}`;
    highScoreDisplay.textContent = `High Score: ${highScore}`;
    coinCountDisplay.textContent = totalCoins;
    showHomeScreen();
}

// Fungsi inisialisasi game
function initGame() {
    // Reset ular
    snake = [
        {x: 200, y: 200, dx: gridSize, dy: 0},
        {x: 180, y: 200, dx: gridSize, dy: 0},
        {x: 160, y: 200, dx: gridSize, dy: 0}
    ];
    
    direction = 'right';
    nextDirection = 'right';
    score = 0;
    coinsCollected = 0;
    speed = initialSpeed;
    coins = [];
    coinSpawnTimer = 0;
    lastCoinSpawnTime = 0;
    
    scoreDisplay.textContent = `Skor: ${score}`;
    
    generateFood();
    drawGame();
}

// Fungsi untuk memulai game
function startGame() {
    homeScreen.style.display = 'none';
    gameRunning = true;
    lastRenderTime = 0;
    playBackgroundMusic();
    gameLoop(0);
}

// Fungsi game loop dengan requestAnimationFrame untuk animasi smooth
function gameLoop(timestamp) {
    if (!gameRunning) return;
    
    animationFrameId = requestAnimationFrame(gameLoop);
    
    const secondsSinceLastRender = (timestamp - lastRenderTime) / 1000;
    if (secondsSinceLastRender < 1 / speed) return;
    
    lastRenderTime = timestamp;
    
    // Update timer koin
    coinSpawnTimer += secondsSinceLastRender;
    
    // Spawn koin baru setiap interval
    if (coinSpawnTimer - lastCoinSpawnTime > coinSpawnInterval) {
        generateCoin();
        lastCoinSpawnTime = coinSpawnTimer;
    }
    
    moveSnake();
    if (checkCollision()) {
        gameOver();
        return;
    }
    drawGame();
}

// Fungsi untuk menggerakkan ular
function moveSnake() {
    // Update arah
    direction = nextDirection;
    
    // Hitung posisi kepala baru
    const head = {x: snake[0].x, y: snake[0].y, dx: 0, dy: 0};
    
    switch (direction) {
        case 'up':
            head.dy = -gridSize;
            break;
        case 'down':
            head.dy = gridSize;
            break;
        case 'left':
            head.dx = -gridSize;
            break;
        case 'right':
            head.dx = gridSize;
            break;
    }
    
    head.x += head.dx;
    head.y += head.dy;
    
    // Tambahkan kepala baru
    snake.unshift(head);
    
    // Cek apakah ular memakan makanan
    const foodDistance = Math.sqrt(Math.pow(head.x - food.x, 2) + Math.pow(head.y - food.y, 2));
    if (foodDistance < gridSize) {
        playEatSound();
        
        score += 10;
        scoreDisplay.textContent = `Skor: ${score}`;
        
        // Tingkatkan kecepatan
        speed = initialSpeed + Math.floor(score / 20);
        
        generateFood();
    } else {
        // Jika tidak makan, hapus ekor
        snake.pop();
    }
    
    // Cek apakah ular mengambil koin
    for (let i = coins.length - 1; i >= 0; i--) {
        const coinDistance = Math.sqrt(Math.pow(head.x - coins[i].x, 2) + Math.pow(head.y - coins[i].y, 2));
        if (coinDistance < gridSize) {
            playCoinSound();
            coins.splice(i, 1);
            coinsCollected++;
            totalCoins++;
            coinCountDisplay.textContent = totalCoins;
        }
    }
}

// Fungsi untuk menggambar game
function drawGame() {
    // Bersihkan canvas
    ctx.fillStyle = '#16213e';
    ctx.fillRect(0, 0, gameBoard.width, gameBoard.height);
    
    // Gambar makanan
    ctx.fillStyle = '#e94560';
    ctx.beginPath();
    ctx.arc(food.x + gridSize/2, food.y + gridSize/2, gridSize/2, 0, Math.PI * 2);
    ctx.fill();
    
    // Gambar koin
    coins.forEach(coin => {
        ctx.fillStyle = 'gold';
        ctx.beginPath();
        ctx.arc(coin.x + gridSize/2, coin.y + gridSize/2, gridSize/3, 0, Math.PI * 2);
        ctx.fill();
        
        // Efek kilau koin
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.beginPath();
        ctx.arc(coin.x + gridSize/3, coin.y + gridSize/3, gridSize/8, 0, Math.PI * 2);
        ctx.fill();
    });
    
    // Gambar ular
    const skin = snakeSkins[currentSkin];
    
    snake.forEach((segment, index) => {
        if (skin.type === 'solid') {
            // Warna solid
            ctx.fillStyle = skin.color;
        } else {
            // Warna gradient
            const gradient = ctx.createLinearGradient(
                segment.x, segment.y, 
                segment.x + gridSize, segment.y + gridSize
            );
            
            // Hitung posisi warna dalam gradient berdasarkan posisi segment
            const colorPos = index / snake.length;
            if (colorPos < 0.33) {
                gradient.addColorStop(0, skin.colors[0]);
                gradient.addColorStop(0.33, skin.colors[1]);
                gradient.addColorStop(0.66, skin.colors[1]);
                gradient.addColorStop(1, skin.colors[2]);
            } else if (colorPos < 0.66) {
                gradient.addColorStop(0, skin.colors[1]);
                gradient.addColorStop(0.33, skin.colors[1]);
                gradient.addColorStop(0.66, skin.colors[2]);
                gradient.addColorStop(1, skin.colors[2]);
            } else {
                gradient.addColorStop(0, skin.colors[1]);
                gradient.addColorStop(0.5, skin.colors[2]);
                gradient.addColorStop(1, skin.colors[2]);
            }
            
            ctx.fillStyle = gradient;
        }
        
        // Gambar segment ular sebagai lingkaran
        ctx.beginPath();
        ctx.arc(segment.x + gridSize/2, segment.y + gridSize/2, gridSize/2, 0, Math.PI * 2);
        ctx.fill();
        
        // Gambar mata di kepala
        if (index === 0) {
            ctx.fillStyle = 'white';
            // Mata kiri
            ctx.beginPath();
            const leftEyeX = direction === 'left' ? segment.x + 5 : direction === 'right' ? segment.x + gridSize - 5 : segment.x + 8;
            const leftEyeY = direction === 'up' ? segment.y + 5 : direction === 'down' ? segment.y + gridSize - 5 : segment.y + 8;
            ctx.arc(leftEyeX, leftEyeY, 2, 0, Math.PI * 2);
            ctx.fill();
            
            // Mata kanan
            ctx.beginPath();
            const rightEyeX = direction === 'left' ? segment.x + 5 : direction === 'right' ? segment.x + gridSize - 5 : segment.x + gridSize - 8;
            const rightEyeY = direction === 'up' ? segment.y + 5 : direction === 'down' ? segment.y + gridSize - 5 : segment.y + gridSize - 8;
            ctx.arc(rightEyeX, rightEyeY, 2, 0, Math.PI * 2);
            ctx.fill();
        }
    });
}

// Fungsi untuk menggenerate makanan
function generateFood() {
    // Pastikan makanan tidak muncul di tubuh ular
    let foodPosition;
    let attempts = 0;
    const maxAttempts = 100;
    
    do {
        foodPosition = {
            x: Math.floor(Math.random() * (gameBoard.width / gridSize)) * gridSize,
            y: Math.floor(Math.random() * (gameBoard.height / gridSize)) * gridSize
        };
        attempts++;
        if (attempts >= maxAttempts) break;
    } while (
        snake.some(segment => 
            Math.sqrt(Math.pow(segment.x - foodPosition.x, 2) + Math.pow(segment.y - foodPosition.y, 2)) < gridSize
        ) ||
        coins.some(coin => 
            Math.sqrt(Math.pow(coin.x - foodPosition.x, 2) + Math.pow(coin.y - foodPosition.y, 2)) < gridSize
        )
    );
    
    food = foodPosition;
}

// Fungsi untuk menggenerate koin
function generateCoin() {
    // Pastikan koin tidak muncul di tubuh ular atau makanan
    let coinPosition;
    let attempts = 0;
    const maxAttempts = 100;
    
    do {
        coinPosition = {
            x: Math.floor(Math.random() * (gameBoard.width / gridSize)) * gridSize,
            y: Math.floor(Math.random() * (gameBoard.height / gridSize)) * gridSize
        };
        attempts++;
        if (attempts >= maxAttempts) break;
    } while (
        snake.some(segment => 
            Math.sqrt(Math.pow(segment.x - coinPosition.x, 2) + Math.pow(segment.y - coinPosition.y, 2)) < gridSize
        ) ||
        Math.sqrt(Math.pow(food.x - coinPosition.x, 2) + Math.pow(food.y - coinPosition.y, 2)) < gridSize ||
        coins.some(coin => 
            Math.sqrt(Math.pow(coin.x - coinPosition.x, 2) + Math.pow(coin.y - coinPosition.y, 2)) < gridSize
        )
    );
    
    if (attempts < maxAttempts) {
        coins.push(coinPosition);
    }
}

// Fungsi untuk mengecek tabrakan
function checkCollision() {
    const head = snake[0];
    
    // Cek tabrakan dengan dinding
    if (
        head.x < 0 || 
        head.x >= gameBoard.width || 
        head.y < 0 || 
        head.y >= gameBoard.height
    ) {
        return true;
    }
    
    // Cek tabrakan dengan tubuh sendiri (mulai dari index 1)
    for (let i = 1; i < snake.length; i++) {
        const distance = Math.sqrt(Math.pow(head.x - snake[i].x, 2) + Math.pow(head.y - snake[i].y, 2));
        if (distance < gridSize * 0.8) {
            return true;
        }
    }
    
    return false;
}

// Fungsi game over
function gameOver() {
    gameRunning = false;
    cancelAnimationFrame(animationFrameId);
    playGameOverSound();
    stopBackgroundMusic();
    
    // Update high score
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('snakeHighScore', highScore);
        highScoreDisplay.textContent = `High Score: ${highScore}`;
    }
    
    // Simpan koin
    localStorage.setItem('snakeCoins', totalCoins);
    
    finalScoreDisplay.textContent = `Skor: ${score}`;
    coinsEarnedDisplay.textContent = `Koin didapat: ${coinsCollected}`;
    gameOverDisplay.style.display = 'block';
}

// Fungsi restart game
function restartGame() {
    gameOverDisplay.style.display = 'none';
    initGame();
    startGame();
}

// Fungsi untuk menampilkan home screen
function showHomeScreen() {
    gameRunning = false;
    cancelAnimationFrame(animationFrameId);
    stopBackgroundMusic();
    homeScreen.style.display = 'flex';
    gameOverDisplay.style.display = 'none';
    menuContainer.style.display = 'none';
    shopContainer.style.display = 'none';
    gameContainer.style.display = 'block';
}

// Fungsi untuk menampilkan menu
function showMenu() {
    homeScreen.style.display = 'none';
    gameOverDisplay.style.display = 'none';
    shopContainer.style.display = 'none';
    menuContainer.style.display = 'block';
}

// Fungsi untuk menampilkan toko
function showShop() {
    menuContainer.style.display = 'none';
    shopContainer.style.display = 'block';
    initializeShop();
}
// Fungsi kontrol suara
function playEatSound() {
    eatSound.currentTime = 0;
    eatSound.play();
}

function playCoinSound() {
    coinSound.currentTime = 0;
    coinSound.play();
}

function playGameOverSound() {
    gameoverSound.currentTime = 0;
    gameoverSound.play();
}

function playBackgroundMusic() {
    bgMusic.currentTime = 0;
    bgMusic.play();
}

function stopBackgroundMusic() {
    bgMusic.pause();
}

function toggleMute() {
    if (volume > 0) {
        updateVolume(0);
        volumeBtn.textContent = '🔇';
    } else {
        updateVolume(0.5);
        volumeBtn.textContent = '🔊';
    }
}

function updateVolume() {
    volume = parseFloat(volumeSlider.value);
    eatSound.volume = volume;
    coinSound.volume = volume;
    gameoverSound.volume = volume;
    bgMusic.volume = volume * 0.5;
    volumeBtn.textContent = volume === 0 ? '🔇' : volume < 0.5 ? '🔈' : '🔊';
}

// Event listener untuk kontrol keyboard
document.addEventListener('keydown', (e) => {
    if (!gameRunning && e.key === ' ') {
        startGame();
        return;
    }
    
    if (!gameRunning) return;
    
    // Cegah perubahan arah yang berlawanan
    switch (e.key.toLowerCase()) {
        case 'arrowup':
        case 'w':
            if (direction !== 'down') nextDirection = 'up';
            break;
        case 'arrowdown':
        case 's':
            if (direction !== 'up') nextDirection = 'down';
            break;
        case 'arrowleft':
        case 'a':
            if (direction !== 'right') nextDirection = 'left';
            break;
        case 'arrowright':
        case 'd':
            if (direction !== 'left') nextDirection = 'right';
            break;
    }
});

// Event listeners untuk sentuhan pada perangkat mobile
let touchStartX = 0;
let touchStartY = 0;

gameBoard.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    e.preventDefault();
}, false);

gameBoard.addEventListener('touchmove', (e) => {
    if (!gameRunning || !touchStartX || !touchStartY) return;
    
    const touchEndX = e.touches[0].clientX;
    const touchEndY = e.touches[0].clientY;
    
    const dx = touchEndX - touchStartX;
    const dy = touchEndY - touchStartY;
    
    // Tentukan arah berdasarkan gerakan swipe
    if (Math.abs(dx) > Math.abs(dy)) {
        // Gerakan horizontal
        if (dx > 0 && direction !== 'left') {
            nextDirection = 'right';
        } else if (dx < 0 && direction !== 'right') {
            nextDirection = 'left';
        }
    } else {
        // Gerakan vertikal
        if (dy > 0 && direction !== 'up') {
            nextDirection = 'down';
        } else if (dy < 0 && direction !== 'down') {
            nextDirection = 'up';
        }
    }
    
    e.preventDefault();
}, false);

// Inisialisasi volume slider
volumeSlider.addEventListener('input', updateVolume);

// Inisialisasi game
initGame();