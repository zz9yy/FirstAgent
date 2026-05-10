// ============================================================
//  坦克大战 - Tank Battle
//  经典 FC 坦克大战网页复刻版
// ============================================================

// --------------------- 游戏常量 ---------------------
const BLOCK = 40;           // 网格单元大小 (px)
const GRID_W = 15;          // 地图宽度 (格)
const GRID_H = 13;          // 地图高度 (格)
const PLAY_W = GRID_W * BLOCK;  // 600
const PLAY_H = GRID_H * BLOCK;  // 520
const TANK_SIZE = 34;       // 坦克尺寸
const TANK_OFFSET = (BLOCK - TANK_SIZE) / 2; // 3px 居中偏移
const BULLET_SIZE = 5;      // 子弹尺寸
const BULLET_SPEED = 7;     // 子弹速度
const PANEL_W = 200;        // 右侧面板宽度
const CANVAS_W = PLAY_W + PANEL_W; // 800
const CANVAS_H = PLAY_H;    // 520

const STATE = { START: 0, PLAYING: 1, LEVEL_UP: 2, GAME_OVER: 3, VICTORY: 4, PAUSED: 5 };
const DIR = { UP: 0, RIGHT: 1, DOWN: 2, LEFT: 3 };
const DIR_VEC = [{x:0,y:-1},{x:1,y:0},{x:0,y:1},{x:-1,y:0}];

const POWER_TYPES = ['life','star','shield','bomb'];
const POWER_COLORS = { life:'#ff4444', star:'#ffaa00', shield:'#44aaff', bomb:'#ff8800' };
const POWER_LABELS = { life:'+1命', star:'火力UP', shield:'护盾', bomb:'全灭' };

// 敌方坦克配置: [颜色, 速度, 生命值, 分数]
const ENEMY_TYPES = [
  ['#e53935', 1.8, 1, 100],   // 基础型 - 红色
  ['#ff9800', 2.8, 1, 200],   // 快速型 - 橙色
  ['#7b1fa2', 1.5, 2, 300],   // 重型 - 紫色
  ['#455a64', 1.3, 3, 500],   // 装甲型 - 深灰
];

// --------------------- 关卡地图定义 ---------------------
// 0=空地 1=砖墙 2=钢铁 3=基地
const LEVEL_MAPS = [
  // 第1关 - 训练场
  [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],
    [0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],
    [0,0,0,1,0,0,0,1,0,0,0,1,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,1,0,0,0,1,0,0,0,0,0],
    [0,0,0,0,0,1,0,0,0,1,0,0,0,0,0],
    [0,0,0,0,0,0,0,1,0,0,0,0,0,0,0],
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,0,0,1,0,0,0,1,0,0,0,0,0],
    [0,0,0,0,0,1,1,1,1,1,0,0,0,0,0],
    [0,0,0,0,0,1,0,3,0,1,0,0,0,0,0],
  ],
  // 第2关 - 城市废墟
  [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,0,0,1,0,1,0,0,0,1,0,1,0,0,0],
    [0,0,0,1,0,1,0,1,0,1,0,1,0,0,0],
    [0,0,0,0,0,0,0,1,0,0,0,0,0,0,0],
    [0,1,0,0,0,1,0,0,0,1,0,0,0,1,0],
    [0,1,0,0,0,1,0,1,0,1,0,0,0,1,0],
    [0,0,0,1,0,0,0,2,0,0,0,1,0,0,0],
    [0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],
    [0,0,0,0,0,1,0,0,0,1,0,0,0,0,0],
    [0,0,0,1,0,0,0,1,0,0,0,1,0,0,0],
    [0,0,0,2,0,1,0,0,0,1,0,2,0,0,0],
    [0,0,0,1,0,1,1,1,1,1,0,1,0,0,0],
    [0,0,0,0,0,1,0,3,0,1,0,0,0,0,0],
  ],
  // 第3关 - 迷宫
  [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,1,1,0,1,1,0,0,0,1,1,0,1,1,0],
    [0,1,0,0,0,1,0,1,0,1,0,0,0,1,0],
    [0,0,0,1,0,0,0,1,0,0,0,1,0,0,0],
    [0,0,0,1,0,1,0,0,0,1,0,1,0,0,0],
    [0,1,0,0,0,1,0,1,0,1,0,0,0,1,0],
    [0,1,0,1,0,0,0,2,0,0,0,1,0,1,0],
    [0,1,0,1,0,1,0,0,0,1,0,1,0,1,0],
    [0,0,0,0,0,1,0,1,0,1,0,0,0,0,0],
    [0,1,1,0,0,0,0,1,0,0,0,0,1,1,0],
    [0,0,0,0,1,0,0,0,0,0,1,0,0,0,0],
    [0,0,0,1,1,1,1,1,1,1,1,1,0,0,0],
    [0,0,0,0,0,0,0,3,0,0,0,0,0,0,0],
  ],
  // 第4关 - 钢铁要塞
  [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,2,0,1,0,0,0,0,0,0,0,1,0,2,0],
    [0,0,0,1,0,2,0,1,0,2,0,1,0,0,0],
    [0,1,0,0,0,1,0,1,0,1,0,0,0,1,0],
    [0,1,0,2,0,0,0,0,0,0,0,2,0,1,0],
    [0,0,0,1,0,1,2,0,2,1,0,1,0,0,0],
    [0,0,0,0,0,1,0,2,0,1,0,0,0,0,0],
    [0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],
    [0,2,0,1,0,1,1,0,1,1,0,1,0,2,0],
    [0,0,0,0,0,1,0,0,0,1,0,0,0,0,0],
    [0,0,1,0,0,0,0,2,0,0,0,0,1,0,0],
    [0,0,1,1,1,1,1,1,1,1,1,1,1,0,0],
    [0,0,0,0,0,0,0,3,0,0,0,0,0,0,0],
  ],
  // 第5关 - 最终决战
  [
    [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    [0,2,0,2,0,0,0,0,0,0,0,2,0,2,0],
    [0,0,0,0,0,1,1,0,1,1,0,0,0,0,0],
    [0,2,0,1,0,1,0,0,0,1,0,1,0,2,0],
    [0,0,0,1,0,0,0,2,0,0,0,1,0,0,0],
    [0,0,1,0,0,1,0,0,0,1,0,0,1,0,0],
    [0,0,1,0,0,0,0,1,0,0,0,0,1,0,0],
    [0,0,1,0,2,0,0,0,0,0,2,0,1,0,0],
    [0,0,0,0,0,1,0,2,0,1,0,0,0,0,0],
    [0,1,0,0,0,2,0,0,0,2,0,0,0,1,0],
    [0,2,0,1,0,1,0,0,0,1,0,1,0,2,0],
    [0,0,0,1,1,1,1,0,1,1,1,1,0,0,0],
    [0,0,0,0,0,0,0,3,0,0,0,0,0,0,0],
  ],
];

// 每关敌人波次配置 [敌人总数, 同时存在最大数, 敌人类型分布权重]
const LEVEL_CONFIG = [
  { total: 6,  maxOn: 3, spawnInterval: 90, weights: [1,0,0,0] },
  { total: 8,  maxOn: 3, spawnInterval: 80, weights: [3,1,0,0] },
  { total: 10, maxOn: 4, spawnInterval: 70, weights: [2,2,1,0] },
  { total: 12, maxOn: 4, spawnInterval: 60, weights: [2,2,2,1] },
  { total: 15, maxOn: 5, spawnInterval: 50, weights: [1,2,2,2] },
];

// --------------------- 工具函数 ---------------------
function rectOverlap(a, b, aw, ah, bw, bh) {
  return a.x < b.x + bw && a.x + aw > b.x && a.y < b.y + bh && a.y + ah > b.y;
}

// --------------------- 粒子系统 ---------------------
const particles = [];

function spawnParticles(x, y, count, color) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 1.5 + Math.random() * 4;
    particles.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 25 + Math.random() * 20,
      maxLife: 45,
      color,
      size: 1.5 + Math.random() * 3,
    });
  }
}

function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }
}

function drawParticles(ctx) {
  for (const p of particles) {
    const alpha = p.life / p.maxLife;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;
}

// --------------------- 道具系统 ---------------------
let powerUps = [];

function spawnPowerUp(x, y) {
  if (Math.random() > 0.25) return; // 25% 概率
  const type = POWER_TYPES[Math.floor(Math.random() * POWER_TYPES.length)];
  powerUps.push({ x, y, type, timer: 400 });
}

function updatePowerUps() {
  for (let i = powerUps.length - 1; i >= 0; i--) {
    const p = powerUps[i];
    p.timer--;
    if (p.timer <= 0) {
      powerUps.splice(i, 1);
    }
  }
}

function drawPowerUps(ctx) {
  const time = Date.now();
  for (const p of powerUps) {
    // 闪烁效果
    const blink = Math.sin(time * 0.01 + p.x) > 0;
    if (p.timer < 60 && blink) continue;

    const cx = p.x + TANK_SIZE / 2;
    const cy = p.y + TANK_SIZE / 2;
    const r = 12;

    // 光晕
    ctx.fillStyle = POWER_COLORS[p.type];
    ctx.globalAlpha = 0.3 + Math.sin(time * 0.008) * 0.15;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
    ctx.fill();

    // 主体
    ctx.globalAlpha = 1;
    ctx.fillStyle = POWER_COLORS[p.type];
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 图标文字
    const icons = { life:'♥', star:'★', shield:'●', bomb:'◉' };
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(icons[p.type], cx, cy);
    ctx.textAlign = 'start';
  }
  ctx.globalAlpha = 1;
}

// --------------------- 子弹 ---------------------
function createBullet(x, y, dir, owner) {
  const cx = x + TANK_SIZE / 2;
  const cy = y + TANK_SIZE / 2;
  const offset = TANK_SIZE / 2 + 4;
  return {
    x: cx + DIR_VEC[dir].x * offset - BULLET_SIZE / 2,
    y: cy + DIR_VEC[dir].y * offset - BULLET_SIZE / 2,
    dir,
    owner, // 'player' | 'enemy'
    active: true,
  };
}

function updateBullets(bullets, map) {
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i];
    b.x += DIR_VEC[b.dir].x * BULLET_SPEED;
    b.y += DIR_VEC[b.dir].y * BULLET_SPEED;

    // 越界
    if (b.x < 0 || b.y < 0 || b.x + BULLET_SIZE > PLAY_W || b.y + BULLET_SIZE > PLAY_H) {
      bullets.splice(i, 1);
      continue;
    }

    // 碰撞墙壁
    let hitWall = false;
    const gx = Math.floor((b.x + BULLET_SIZE / 2) / BLOCK);
    const gy = Math.floor((b.y + BULLET_SIZE / 2) / BLOCK);
    if (gx >= 0 && gx < GRID_W && gy >= 0 && gy < GRID_H) {
      const cell = map[gy][gx];
      if (cell === 1) { // 砖墙 - 摧毁
        map[gy][gx] = 0;
        spawnParticles(gx * BLOCK + BLOCK / 2, gy * BLOCK + BLOCK / 2, 10, '#da8');
        hitWall = true;
      } else if (cell === 2) { // 钢铁 - 反弹
        spawnParticles(b.x, b.y, 5, '#aaa');
        hitWall = true;
      } else if (cell === 3) { // 基地！游戏结束
        map[gy][gx] = -1; // 标记基地被摧毁
        hitWall = true;
      }
    }
    if (hitWall) {
      bullets.splice(i, 1);
    }
  }
}

function drawBullets(ctx, bullets) {
  for (const b of bullets) {
    ctx.fillStyle = b.owner === 'player' ? '#fff' : '#ff6666';
    ctx.shadowColor = b.owner === 'player' ? '#ff0' : '#f00';
    ctx.shadowBlur = 4;
    ctx.fillRect(b.x, b.y, BULLET_SIZE, BULLET_SIZE);
    ctx.shadowBlur = 0;
  }
}

// --------------------- 坦克绘制 ---------------------
function drawTank(ctx, x, y, dir, color, isPlayer) {
  const cx = x + TANK_SIZE / 2;
  const cy = y + TANK_SIZE / 2;
  ctx.save();
  ctx.translate(cx, cy);
  const angle = [0, Math.PI / 2, Math.PI, -Math.PI / 2][dir];
  ctx.rotate(angle);

  const s = TANK_SIZE / 2; // 半尺寸 = 17

  // 履带
  ctx.fillStyle = '#222';
  ctx.fillRect(-s, -s + 1, 5, TANK_SIZE - 2);
  ctx.fillRect(s - 5, -s + 1, 5, TANK_SIZE - 2);

  // 履带纹理
  ctx.strokeStyle = '#444';
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    const py = -s + 3 + i * 6;
    ctx.beginPath();
    ctx.moveTo(-s, py);
    ctx.lineTo(-s + 5, py);
    ctx.moveTo(s - 5, py);
    ctx.lineTo(s, py);
    ctx.stroke();
  }

  // 车身
  const bodyGrad = ctx.createLinearGradient(0, -11, 0, 11);
  bodyGrad.addColorStop(0, color);
  bodyGrad.addColorStop(1, 'rgba(0,0,0,0.4)');
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  roundedRect(ctx, -10, -11, 20, 22, 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 0.5;
  ctx.stroke();

  // 炮塔
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // 炮管
  const barrelGrad = ctx.createLinearGradient(-2, 0, 2, 0);
  barrelGrad.addColorStop(0, '#fff');
  barrelGrad.addColorStop(0.5, color);
  barrelGrad.addColorStop(1, '#333');
  ctx.fillStyle = barrelGrad;
  ctx.fillRect(-2, -18, 4, 18);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 0.5;
  ctx.strokeRect(-2, -18, 4, 18);

  ctx.restore();
}

function roundedRect(ctx, x, y, w, h, r) {
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

// --------------------- 游戏主类 ---------------------
class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;

    this.keys = {};
    this.state = STATE.START;
    this.level = 0;
    this.score = 0;
    this.lives = 3;
    this.map = [];
    this.bullets = [];
    this.enemies = [];
    this.player = null;
    this.enemyTotal = 0;
    this.enemyMaxOn = 0;
    this.enemySpawned = 0;
    this.enemyKilled = 0;
    this.spawnTimer = 0;
    this.spawnInterval = 90;
    this.frozen = false;
    this.frozenTimer = 0;
    this.levelUpTimer = 0;
    this.gameOverTimer = 0;
    this.victoryTimer = 0;
    this.respawnTimer = 0;
    this.shieldTimer = 0;
    this.playerSpeed = 3;
    this.firePower = 1; // 同时可发射子弹数
    this.baseAlive = true;
    this.frameCount = 0;
    this.lastTime = 0;

    this.bindInput();
    this.loop(0);
  }

  bindInput() {
    window.addEventListener('keydown', e => {
      this.keys[e.key] = true;
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
      }
      if (e.key === 'p' || e.key === 'P') {
        if (this.state === STATE.PLAYING) {
          this.state = STATE.PAUSED;
        } else if (this.state === STATE.PAUSED) {
          this.state = STATE.PLAYING;
        }
      }
      if (e.key === 'Enter') this.handleEnter();
      if ((e.key === ' ' || e.key === 'j' || e.key === 'J') && this.state === STATE.PLAYING) {
        this.playerShoot();
      }
    });
    window.addEventListener('keyup', e => {
      this.keys[e.key] = false;
    });
  }

  handleEnter() {
    if (this.state === STATE.START) {
      this.startGame();
    } else if (this.state === STATE.GAME_OVER || this.state === STATE.VICTORY) {
      this.resetGame();
      this.startGame();
    }
  }

  resetGame() {
    this.level = 0;
    this.score = 0;
    this.lives = 3;
  }

  startGame() {
    this.loadLevel(this.level);
    this.state = STATE.PLAYING;
  }

  loadLevel(idx) {
    const levelData = LEVEL_MAPS[idx];
    // 深拷贝地图
    this.map = levelData.map(row => [...row]);
    this.bullets = [];
    this.enemies = [];
    powerUps.length = 0;
    particles.length = 0;

    const cfg = LEVEL_CONFIG[idx];
    this.enemyTotal = cfg.total;
    this.enemyMaxOn = cfg.maxOn;
    this.spawnInterval = cfg.spawnInterval;
    this.enemyWeights = cfg.weights;
    this.enemySpawned = 0;
    this.enemyKilled = 0;
    this.spawnTimer = 0;
    this.frozen = false;
    this.frozenTimer = 0;
    this.shieldTimer = 0;
    this.firePower = 1;
    this.playerSpeed = 3;
    this.baseAlive = true;

    // 玩家出生点 - 基地上方
    const px = 7 * BLOCK + TANK_OFFSET;
    const py = 10 * BLOCK + TANK_OFFSET;
    this.player = {
      x: px, y: py, dir: DIR.UP, speed: this.playerSpeed,
      color: '#4caf50', alive: true, shootCooldown: 0,
    };
  }

  spawnEnemy() {
    if (this.enemySpawned >= this.enemyTotal) return;
    if (this.enemies.length >= this.enemyMaxOn) return;

    const spawnPoints = [
      { x: 0 * BLOCK + TANK_OFFSET, y: 0 * BLOCK + TANK_OFFSET },
      { x: 7 * BLOCK + TANK_OFFSET, y: 0 * BLOCK + TANK_OFFSET },
      { x: 14 * BLOCK + TANK_OFFSET, y: 0 * BLOCK + TANK_OFFSET },
    ];

    // 检查出生点是否与其他坦克重叠
    const available = spawnPoints.filter(sp => {
      if (this.player.alive && rectOverlap(
        {x:sp.x,y:sp.y}, {x:this.player.x,y:this.player.y}, TANK_SIZE, TANK_SIZE, TANK_SIZE, TANK_SIZE
      )) return false;
      for (const en of this.enemies) {
        if (rectOverlap(
          {x:sp.x,y:sp.y}, {x:en.x,y:en.y}, TANK_SIZE, TANK_SIZE, TANK_SIZE, TANK_SIZE
        )) return false;
      }
      return true;
    });

    if (available.length === 0) return;

    const sp = available[Math.floor(Math.random() * available.length)];
    const typeIdx = this.weightedRandom(this.enemyWeights);
    const typeCfg = ENEMY_TYPES[typeIdx];

    this.enemies.push({
      x: sp.x, y: sp.y,
      dir: DIR.DOWN,
      speed: typeCfg[1],
      color: typeCfg[0],
      hp: typeCfg[2],
      maxHp: typeCfg[2],
      scoreValue: typeCfg[3],
      alive: true,
      shootTimer: 30 + Math.random() * 60,
      moveTimer: 0,
      moveDirTimer: 40 + Math.random() * 60,
      frozen: false,
    });
    this.enemySpawned++;
  }

  weightedRandom(weights) {
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    for (let i = 0; i < weights.length; i++) {
      r -= weights[i];
      if (r <= 0) return i;
    }
    return weights.length - 1;
  }

  playerShoot() {
    if (!this.player || !this.player.alive) return;
    if (this.player.shootCooldown > 0) return;
    const playerBullets = this.bullets.filter(b => b.owner === 'player');
    if (playerBullets.length >= this.firePower) return;

    this.bullets.push(createBullet(this.player.x, this.player.y, this.player.dir, 'player'));
    this.player.shootCooldown = 18;
  }

  moveTank(t, dir) {
    const dx = DIR_VEC[dir].x * t.speed;
    const dy = DIR_VEC[dir].y * t.speed;
    const nx = t.x + dx;
    const ny = t.y + dy;

    // 边界检查
    if (nx < 0 || ny < 0 || nx + TANK_SIZE > PLAY_W || ny + TANK_SIZE > PLAY_H) return false;

    // 墙壁碰撞
    if (this.collidesWall(nx, ny)) return false;

    // 对方坦克碰撞
    const allTanks = this.getAllTanks();
    if (this.collidesTank(nx, ny, t, allTanks)) return false;

    // 检查道具碰撞 (仅玩家)
    if (t === this.player) {
      this.checkPowerUpCollision();
    }

    t.x = nx;
    t.y = ny;
    t.dir = dir;
    return true;
  }

  getAllTanks() {
    const list = [...this.enemies];
    if (this.player && this.player.alive) list.push(this.player);
    return list;
  }

  collidesWall(x, y) {
    const points = [
      { x, y },
      { x: x + TANK_SIZE - 1, y },
      { x, y: y + TANK_SIZE - 1 },
      { x: x + TANK_SIZE - 1, y: y + TANK_SIZE - 1 },
      { x: x + TANK_SIZE / 2, y },
      { x: x + TANK_SIZE / 2, y: y + TANK_SIZE - 1 },
      { x, y: y + TANK_SIZE / 2 },
      { x: x + TANK_SIZE - 1, y: y + TANK_SIZE / 2 },
    ];
    for (const p of points) {
      const gx = Math.floor(p.x / BLOCK);
      const gy = Math.floor(p.y / BLOCK);
      if (gx >= 0 && gx < GRID_W && gy >= 0 && gy < GRID_H) {
        const cell = this.map[gy][gx];
        if (cell === 1 || cell === 2 || cell === 3) return true;
      }
    }
    return false;
  }

  collidesTank(x, y, me, allTanks) {
    for (const other of allTanks) {
      if (other === me || !other.alive) continue;
      if (rectOverlap(
        { x, y }, { x: other.x, y: other.y },
        TANK_SIZE, TANK_SIZE, TANK_SIZE, TANK_SIZE
      )) return true;
    }
    return false;
  }

  checkPowerUpCollision() {
    for (let i = powerUps.length - 1; i >= 0; i--) {
      const p = powerUps[i];
      if (rectOverlap(
        { x: this.player.x, y: this.player.y },
        { x: p.x, y: p.y },
        TANK_SIZE, TANK_SIZE, TANK_SIZE, TANK_SIZE
      )) {
        this.applyPowerUp(p.type);
        powerUps.splice(i, 1);
      }
    }
  }

  applyPowerUp(type) {
    switch (type) {
      case 'life':
        this.lives = Math.min(this.lives + 1, 9);
        break;
      case 'star':
        if (this.firePower < 2) this.firePower++;
        this.playerSpeed = Math.min(this.playerSpeed + 0.5, 5);
        break;
      case 'shield':
        this.shieldTimer = 480; // 8秒
        break;
      case 'bomb':
        for (const en of this.enemies) {
          if (en.alive) {
            en.hp = 0;
            this.destroyEnemy(en);
          }
        }
        break;
    }
  }

  destroyEnemy(en) {
    if (!en.alive) return; // 防止重复击杀
    en.alive = false;
    this.enemyKilled++;
    this.score += en.scoreValue;
    spawnParticles(en.x + TANK_SIZE / 2, en.y + TANK_SIZE / 2, 20, en.color);
    spawnPowerUp(en.x, en.y);
  }

  updateEnemyAI(en) {
    if (this.frozen) return;

    // 射击
    en.shootTimer--;
    if (en.shootTimer <= 0) {
      const bullet = createBullet(en.x, en.y, en.dir, 'enemy');
      // 偏移优化: 检查子弹不会立即命中自己
      this.bullets.push(bullet);
      en.shootTimer = 35 + Math.random() * 55;
    }

    // 移动方向计时器
    en.moveDirTimer--;
    if (en.moveDirTimer <= 0) {
      // 有时改变方向
      if (Math.random() < 0.4) {
        en.dir = Math.floor(Math.random() * 4);
      }
      en.moveDirTimer = 30 + Math.random() * 70;
    }

    // 尝试移动
    if (!this.moveTank(en, en.dir)) {
      // 被阻挡, 随机换方向
      const dirs = [0, 1, 2, 3];
      // 随机打乱
      for (let i = dirs.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [dirs[i], dirs[j]] = [dirs[j], dirs[i]];
      }
      let moved = false;
      for (const d of dirs) {
        if (d === en.dir) continue;
        if (this.moveTank(en, d)) {
          moved = true;
          break;
        }
      }
      if (!moved) {
        // 完全被卡住, 尝试原方向的反方向
        const rev = (en.dir + 2) % 4;
        this.moveTank(en, rev);
      }
    }
  }

  update() {
    if (this.state !== STATE.PLAYING) return;

    this.frameCount++;

    // 计时器
    if (this.frozen) {
      this.frozenTimer--;
      if (this.frozenTimer <= 0) this.frozen = false;
    }
    if (this.shieldTimer > 0) this.shieldTimer--;

    // 更新玩家
    if (this.player && this.player.alive) {
      if (this.player.shootCooldown > 0) this.player.shootCooldown--;

      // 移动
      let playerDir = -1;
      if (this.keys['ArrowUp'] || this.keys['w'] || this.keys['W']) playerDir = DIR.UP;
      else if (this.keys['ArrowDown'] || this.keys['s'] || this.keys['S']) playerDir = DIR.DOWN;
      else if (this.keys['ArrowLeft'] || this.keys['a'] || this.keys['A']) playerDir = DIR.LEFT;
      else if (this.keys['ArrowRight'] || this.keys['d'] || this.keys['D']) playerDir = DIR.RIGHT;

      if (playerDir !== -1) {
        this.moveTank(this.player, playerDir);
      }
    } else if (this.player && !this.player.alive) {
      this.respawnTimer--;
      if (this.respawnTimer <= 0) {
        if (this.lives > 0) {
          this.respawnPlayer();
        } else {
          this.state = STATE.GAME_OVER;
          this.gameOverTimer = 120;
        }
      }
    }

    // 生成敌人
    this.spawnTimer--;
    if (this.spawnTimer <= 0 && this.enemySpawned < this.enemyTotal && this.enemies.length < this.enemyMaxOn) {
      this.spawnEnemy();
      this.spawnTimer = this.spawnInterval;
    }

    // 更新敌人
    for (const en of this.enemies) {
      if (en.alive) this.updateEnemyAI(en);
    }

    // 更新子弹
    updateBullets(this.bullets, this.map);

    // 子弹与坦克碰撞
    this.checkBulletTankCollisions();

    // 清理已死亡敌人
    this.enemies = this.enemies.filter(e => e.alive);

    // 更新道具和粒子
    updatePowerUps();
    updateParticles();

    // 检查基地
    this.checkBase();

    // 检查过关
    if (this.enemyKilled >= this.enemyTotal && this.enemies.length === 0 && this.baseAlive) {
      this.level++;
      if (this.level >= LEVEL_MAPS.length) {
        this.state = STATE.VICTORY;
        this.victoryTimer = 180;
      } else {
        this.state = STATE.LEVEL_UP;
        this.levelUpTimer = 90;
      }
    }
  }

  checkBulletTankCollisions() {
    for (let bi = this.bullets.length - 1; bi >= 0; bi--) {
      const b = this.bullets[bi];

      // 检查玩家坦克
      if (b.owner === 'enemy' && this.player && this.player.alive) {
        if (rectOverlap(
          { x: b.x, y: b.y }, { x: this.player.x, y: this.player.y },
          BULLET_SIZE, BULLET_SIZE, TANK_SIZE, TANK_SIZE
        )) {
          if (this.shieldTimer > 0) {
            // 护盾抵挡
            spawnParticles(b.x, b.y, 5, '#4af');
          } else {
            this.playerHit();
          }
          this.bullets.splice(bi, 1);
          continue;
        }
      }

      // 检查敌方坦克
      if (b.owner === 'player') {
        for (const en of this.enemies) {
          if (!en.alive) continue;
          if (rectOverlap(
            { x: b.x, y: b.y }, { x: en.x, y: en.y },
            BULLET_SIZE, BULLET_SIZE, TANK_SIZE, TANK_SIZE
          )) {
            en.hp--;
            spawnParticles(b.x, b.y, 8, '#fff');
            if (en.hp <= 0) {
              this.destroyEnemy(en);
            }
            this.bullets.splice(bi, 1);
            break;
          }
        }
      }
    }
  }

  playerHit() {
    this.player.alive = false;
    this.lives--;
    spawnParticles(this.player.x + TANK_SIZE / 2, this.player.y + TANK_SIZE / 2, 25, '#4caf50');
    this.respawnTimer = 60;
    this.firePower = 1;
    this.playerSpeed = 3;
    this.shieldTimer = 120; // 复活后2秒无敌
  }

  respawnPlayer() {
    this.player.x = 7 * BLOCK + TANK_OFFSET;
    this.player.y = 10 * BLOCK + TANK_OFFSET;
    this.player.dir = DIR.UP;
    this.player.alive = true;
    this.player.shootCooldown = 0;
    this.firePower = 1;
    this.playerSpeed = 3;
    this.shieldTimer = 120;
  }

  checkBase() {
    if (this.map[12][7] === -1) {
      this.baseAlive = false;
      this.lives = 0;
      this.player.alive = false;
      this.state = STATE.GAME_OVER;
      this.gameOverTimer = 180;
      spawnParticles(7 * BLOCK + BLOCK / 2, 12 * BLOCK + BLOCK / 2, 40, '#ff4444');
    }
  }

  loop(timestamp) {
    const dt = timestamp - this.lastTime;
    this.lastTime = timestamp;

    // 固定时间步长更新
    if (this.state === STATE.PLAYING) {
      this.update();
    } else if (this.state === STATE.LEVEL_UP) {
      this.levelUpTimer--;
      if (this.levelUpTimer <= 0) {
        this.loadLevel(this.level);
        this.state = STATE.PLAYING;
      }
    } else if (this.state === STATE.GAME_OVER) {
      this.gameOverTimer--;
    } else if (this.state === STATE.VICTORY) {
      this.victoryTimer--;
    }

    this.render();
    requestAnimationFrame(t => this.loop(t));
  }

  // --------------------- 渲染 ---------------------
  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // 背景
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, PLAY_W, PLAY_H);

    // 绘制地图
    this.drawMap(ctx);

    // 绘制道具
    drawPowerUps(ctx);

    // 绘制子弹
    drawBullets(ctx, this.bullets);

    // 绘制敌人
    for (const en of this.enemies) {
      if (!en.alive) continue;
      if (this.frozen) {
        ctx.globalAlpha = 0.6;
      }
      drawTank(ctx, en.x, en.y, en.dir, en.color, false);
      // 重甲敌人显示血条
      if (en.maxHp > 1) {
        this.drawHpBar(ctx, en.x, en.y - 6, en.hp, en.maxHp);
      }
      if (this.frozen) ctx.globalAlpha = 1;
    }

    // 绘制玩家
    if (this.player && this.player.alive) {
      // 护盾闪烁
      if (this.shieldTimer > 0 && Math.floor(this.frameCount / 4) % 2 === 0) {
        ctx.globalAlpha = 0.4;
        // 护盾光环
        ctx.strokeStyle = '#4af';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.player.x + TANK_SIZE / 2, this.player.y + TANK_SIZE / 2, TANK_SIZE / 2 + 5, 0, Math.PI * 2);
        ctx.stroke();
      }
      drawTank(ctx, this.player.x, this.player.y, this.player.dir, this.player.color, true);
      ctx.globalAlpha = 1;
    }

    // 粒子
    drawParticles(ctx);

    // 右侧面板
    this.drawPanel(ctx);

    // 覆盖层
    this.drawOverlay(ctx);
  }

  drawMap(ctx) {
    if (!this.map || this.map.length === 0) return;
    for (let row = 0; row < GRID_H; row++) {
      for (let col = 0; col < GRID_W; col++) {
        const cell = this.map[row][col];
        const x = col * BLOCK;
        const y = row * BLOCK;

        if (cell === 1) {
          // 砖墙
          ctx.fillStyle = '#b5651d';
          ctx.fillRect(x, y, BLOCK, BLOCK);
          // 砖块纹理
          ctx.strokeStyle = '#8b4513';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 1, y + 1, BLOCK - 2, BLOCK - 2);
          ctx.beginPath();
          ctx.moveTo(x, y + BLOCK / 2);
          ctx.lineTo(x + BLOCK, y + BLOCK / 2);
          ctx.moveTo(x + BLOCK / 2, y);
          ctx.lineTo(x + BLOCK / 2, y + BLOCK / 2);
          ctx.moveTo(x + BLOCK / 4, y + BLOCK / 2);
          ctx.lineTo(x + BLOCK / 4, y + BLOCK);
          ctx.moveTo(x + BLOCK * 3 / 4, y + BLOCK / 2);
          ctx.lineTo(x + BLOCK * 3 / 4, y + BLOCK);
          ctx.stroke();
        } else if (cell === 2) {
          // 钢铁
          const grad = ctx.createLinearGradient(x, y, x + BLOCK, y + BLOCK);
          grad.addColorStop(0, '#c0c0c0');
          grad.addColorStop(0.5, '#909090');
          grad.addColorStop(1, '#606060');
          ctx.fillStyle = grad;
          ctx.fillRect(x, y, BLOCK, BLOCK);
          ctx.strokeStyle = '#444';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 2, y + 2, BLOCK - 4, BLOCK - 4);
          // 铆钉
          ctx.fillStyle = '#555';
          ctx.beginPath();
          ctx.arc(x + 8, y + 8, 2, 0, Math.PI * 2);
          ctx.arc(x + BLOCK - 8, y + 8, 2, 0, Math.PI * 2);
          ctx.arc(x + 8, y + BLOCK - 8, 2, 0, Math.PI * 2);
          ctx.arc(x + BLOCK - 8, y + BLOCK - 8, 2, 0, Math.PI * 2);
          ctx.fill();
        } else if (cell === 3) {
          // 基地 - 鹰标志
          this.drawBase(ctx, x, y);
        } else if (cell === -1) {
          // 被摧毁的基地
          ctx.fillStyle = '#333';
          ctx.fillRect(x, y, BLOCK, BLOCK);
          ctx.fillStyle = '#f44';
          ctx.font = '20px Arial';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('✕', x + BLOCK / 2, y + BLOCK / 2);
          ctx.textAlign = 'start';
        }
      }
    }

    // 网格线 (淡色)
    ctx.strokeStyle = 'rgba(255,255,255,0.03)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID_W; i++) {
      ctx.beginPath();
      ctx.moveTo(i * BLOCK, 0);
      ctx.lineTo(i * BLOCK, PLAY_H);
      ctx.stroke();
    }
    for (let i = 0; i <= GRID_H; i++) {
      ctx.beginPath();
      ctx.moveTo(0, i * BLOCK);
      ctx.lineTo(PLAY_W, i * BLOCK);
      ctx.stroke();
    }
  }

  drawBase(ctx, bx, by) {
    const cx = bx + BLOCK / 2;
    const cy = by + BLOCK / 2;

    // 背景
    ctx.fillStyle = '#2e7d32';
    ctx.fillRect(bx + 2, by + 2, BLOCK - 4, BLOCK - 4);
    ctx.strokeStyle = '#1b5e20';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx + 2, by + 2, BLOCK - 4, BLOCK - 4);

    // 鹰形标志
    ctx.fillStyle = '#ffd700';
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 1;
    ctx.beginPath();
    // 简化鹰形
    ctx.moveTo(cx, cy - 12);           // 头顶
    ctx.lineTo(cx + 6, cy - 4);        // 右翼上
    ctx.lineTo(cx + 10, cy - 1);       // 右翼尖
    ctx.lineTo(cx + 4, cy + 1);        // 右翼下
    ctx.lineTo(cx + 2, cy + 8);        // 右脚
    ctx.lineTo(cx, cy + 4);            // 中心下
    ctx.lineTo(cx - 2, cy + 8);        // 左脚
    ctx.lineTo(cx - 4, cy + 1);        // 左翼下
    ctx.lineTo(cx - 10, cy - 1);       // 左翼尖
    ctx.lineTo(cx - 6, cy - 4);        // 左翼上
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 发光效果
    const time = Date.now();
    ctx.fillStyle = `rgba(255, 215, 0, ${0.1 + Math.sin(time * 0.005) * 0.05})`;
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();
  }

  drawHpBar(ctx, x, y, hp, maxHp) {
    const w = TANK_SIZE;
    const h = 4;
    ctx.fillStyle = '#333';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = hp > 1 ? '#ff9800' : '#f44336';
    ctx.fillRect(x, y, w * (hp / maxHp), h);
  }

  drawPanel(ctx) {
    const px = PLAY_W + 10;
    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(PLAY_W, 0, PANEL_W, CANVAS_H);
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(PLAY_W, 0);
    ctx.lineTo(PLAY_W, CANVAS_H);
    ctx.stroke();

    // 标题
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 20px "Microsoft YaHei", Arial';
    ctx.textAlign = 'center';
    ctx.fillText('坦 克 大 战', PLAY_W + PANEL_W / 2, 40);
    ctx.textAlign = 'start';

    ctx.fillStyle = '#aaa';
    ctx.font = '11px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('TANK BATTLE', PLAY_W + PANEL_W / 2, 58);
    ctx.textAlign = 'start';

    // 分隔线
    ctx.strokeStyle = '#444';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px, 70);
    ctx.lineTo(PLAY_W + PANEL_W - 10, 70);
    ctx.stroke();

    // 分数
    let y = 95;
    ctx.fillStyle = '#ccc';
    ctx.font = 'bold 13px "Microsoft YaHei", Arial';
    ctx.fillText('分  数', px, y);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.fillText(String(this.score), px + 20, y + 22);

    // 生命
    y = 160;
    ctx.fillStyle = '#ccc';
    ctx.font = 'bold 13px "Microsoft YaHei", Arial';
    ctx.fillText('生  命', px, y);
    for (let i = 0; i < this.lives; i++) {
      ctx.fillStyle = '#4caf50';
      ctx.fillRect(px + 10 + i * 30, y + 10, 22, 20);
      ctx.fillStyle = '#2e7d32';
      ctx.fillRect(px + 24 + i * 30, y + 10, 6, 20);
      // 炮塔
      ctx.fillStyle = '#81c784';
      ctx.beginPath();
      ctx.arc(px + 21 + i * 30, y + 20, 5, 0, Math.PI * 2);
      ctx.fill();
      // 炮管
      ctx.fillStyle = '#fff';
      ctx.fillRect(px + 19 + i * 30, y + 6, 4, 10);
    }

    // 关卡
    y = 230;
    ctx.fillStyle = '#ccc';
    ctx.font = 'bold 13px "Microsoft YaHei", Arial';
    ctx.fillText('关  卡', px, y);
    ctx.fillStyle = '#ff9800';
    ctx.font = 'bold 26px "Courier New", monospace';
    ctx.fillText(String(this.level + 1), px + 20, y + 24);

    // 剩余敌人
    y = 295;
    ctx.fillStyle = '#ccc';
    ctx.font = 'bold 13px "Microsoft YaHei", Arial';
    ctx.fillText('剩余敌人', px, y);
    const remaining = this.enemyTotal - this.enemyKilled;
    for (let i = 0; i < remaining; i++) {
      const ix = px + 10 + (i % 5) * 28;
      const iy = y + 14 + Math.floor(i / 5) * 24;
      ctx.fillStyle = '#e53935';
      ctx.fillRect(ix, iy, 20, 16);
      ctx.fillStyle = '#b71c1c';
      ctx.fillRect(ix + 14, iy, 6, 16);
    }

    // 状态栏
    y = 380;
    if (this.frozen) {
      ctx.fillStyle = '#4af';
      ctx.font = 'bold 14px "Microsoft YaHei", Arial';
      ctx.fillText('❄ 敌人冻结中', px + 20, y);
    }
    if (this.shieldTimer > 0 && this.player && this.player.alive) {
      ctx.fillStyle = '#4af';
      ctx.font = 'bold 14px "Microsoft YaHei", Arial';
      ctx.fillText('🛡 无敌状态', px + 20, this.frozen ? y + 25 : y);
    }
    if (this.firePower > 1) {
      ctx.fillStyle = '#ffaa00';
      ctx.font = 'bold 14px "Microsoft YaHei", Arial';
      const offY = (this.frozen ? 25 : 0) + (this.shieldTimer > 0 && this.player && this.player.alive ? 25 : 0);
      ctx.fillText('★ 火力 Lv.' + this.firePower, px + 20, y + offY);
    }

    // 图例
    y = 440;
    ctx.fillStyle = '#888';
    ctx.font = '11px Arial';
    ctx.fillText('砖墙 可破坏', px + 20, y);
    ctx.fillStyle = '#b5651d';
    ctx.fillRect(px, y - 9, 14, 14);
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 0.5;
    ctx.strokeRect(px, y - 9, 14, 14);

    ctx.fillStyle = '#888';
    ctx.fillText('钢铁 不可破坏', px + 20, y + 20);
    ctx.fillStyle = '#999';
    ctx.fillRect(px, y + 11, 14, 14);
    ctx.strokeStyle = '#555';
    ctx.strokeRect(px, y + 11, 14, 14);
  }

  drawOverlay(ctx) {
    if (this.state === STATE.START) {
      this.drawScreen(ctx, '坦 克 大 战', [
        'WASD / 方向键  移动坦克',
        '空格 / J  发射子弹',
        'P  暂停游戏',
        '',
        '保护基地  消灭所有敌人',
        '摧毁砖墙可能掉落道具',
        '♥ 生命  ★ 火力  🛡 护盾  💣 全灭',
        '',
        '按 ENTER 开始游戏',
      ], '#4caf50');
    } else if (this.state === STATE.LEVEL_UP) {
      const lv = this.level; // 已经是下一关的索引
      this.drawScreen(ctx, `第 ${lv + 1} 关`, [
        '准备战斗!',
      ], '#ff9800');
    } else if (this.state === STATE.GAME_OVER) {
      this.drawScreen(ctx, '游 戏 结 束', [
        '基地被摧毁了...',
        `最终得分: ${this.score}`,
        '',
        '按 ENTER 重新开始',
      ], '#f44336');
    } else if (this.state === STATE.VICTORY) {
      this.drawScreen(ctx, '胜 利 !', [
        '恭喜你通过了所有关卡!',
        `最终得分: ${this.score}`,
        '',
        '你是一名出色的坦克指挥官!',
        '',
        '按 ENTER 重新开始',
      ], '#ffd700');
    } else if (this.state === STATE.PAUSED) {
      this.drawScreen(ctx, '暂 停', [
        '按 P 继续游戏',
      ], '#ffffff');
    }
  }

  drawScreen(ctx, title, lines, color) {
    // 半透明遮罩
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // 标题
    ctx.fillStyle = color;
    ctx.font = 'bold 36px "Microsoft YaHei", Arial';
    ctx.textAlign = 'center';
    ctx.fillText(title, CANVAS_W / 2, CANVAS_H / 2 - 80);

    // 文字
    ctx.fillStyle = '#ddd';
    ctx.font = '16px "Microsoft YaHei", Arial';
    lines.forEach((line, i) => {
      ctx.fillText(line, CANVAS_W / 2, CANVAS_H / 2 - 20 + i * 28);
    });

    ctx.textAlign = 'start';
  }
}

// --------------------- 启动游戏 ---------------------
window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('game');
  if (canvas) new Game(canvas);
});
