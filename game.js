// 游戏状态枚举
const GameState = {
  MENU: 'menu',
  PLAYING: 'playing',
  PAUSED: 'paused',
  GAMEOVER: 'gameover'
};

class Game {
  constructor() {
    this.canvas = document.getElementById('gameCanvas');
    this.renderer = new Renderer(this.canvas);

    this.gridWidth = this.renderer.gridWidth;
    this.gridHeight = this.renderer.gridHeight;

    this.snake = new Snake(this.gridWidth, this.gridHeight);
    this.food = new Food(this.gridWidth, this.gridHeight);
    this.item = new Item(this.gridWidth, this.gridHeight);

    // 游戏状态
    this.state = GameState.MENU;
    this.currentScore = 0;
    this.highScore = this.loadHighScore();
    this.baseSpeed = 150;
    this.currentSpeed = this.baseSpeed;
    this.lastUpdateTime = 0;

    // 输入队列
    this.inputQueue = [];

    // UI 元素
    this.currentScoreEl = document.getElementById('currentScore');
    this.highScoreEl = document.getElementById('highScore');
    this.overlay = document.getElementById('overlay');
    this.overlayTitle = document.getElementById('overlayTitle');
    this.overlayMessage = document.getElementById('overlayMessage');

    // 更新 UI
    this.updateScoreDisplay();

    // 绑定事件
    this.bindEvents();

    // 初始渲染
    this.renderer.render(this.snake, this.food, this.item);
  }

  // 绑定事件
  bindEvents() {
    document.addEventListener('keydown', (e) => this.handleKeyDown(e));

    // 窗口失焦时自动暂停
    window.addEventListener('blur', () => {
      if (this.state === GameState.PLAYING) {
        this.pause();
      }
    });
  }

  // 处理键盘输入
  handleKeyDown(e) {
    // 防止方向键和空格键滚动页面
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
      e.preventDefault();
    }

    switch (e.key) {
      case ' ':
        this.handleSpaceKey();
        break;

      case 'r':
      case 'R':
        this.restart();
        break;

      case 'Escape':
        this.returnToMenu();
        break;

      default:
        this.handleMovementKey(e.key);
    }
  }

  // 处理空格键
  handleSpaceKey() {
    switch (this.state) {
      case GameState.MENU:
      case GameState.GAMEOVER:
        this.start();
        break;
      case GameState.PLAYING:
        this.pause();
        break;
      case GameState.PAUSED:
        this.resume();
        break;
    }
  }

  // 处理移动键
  handleMovementKey(key) {
    if (this.state !== GameState.PLAYING) return;

    let direction = null;

    switch (key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        direction = DIRECTIONS.UP;
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        direction = DIRECTIONS.DOWN;
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        direction = DIRECTIONS.LEFT;
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        direction = DIRECTIONS.RIGHT;
        break;
    }

    if (direction) {
      this.inputQueue.push(direction);
    }
  }

  // 处理输入队列
  processInput() {
    if (this.inputQueue.length > 0) {
      const direction = this.inputQueue.shift();
      this.snake.changeDirection(direction);
    }
  }

  // 开始游戏
  start() {
    this.reset();
    this.state = GameState.PLAYING;
    this.hideOverlay();
    this.gameLoop();
  }

  // 重置游戏
  reset() {
    this.snake.reset();
    this.food.spawn(this.snake);
    this.item.reset();
    this.currentScore = 0;
    this.currentSpeed = this.baseSpeed;
    this.inputQueue = [];
    this.updateScoreDisplay();
  }

  // 暂停
  pause() {
    this.state = GameState.PAUSED;
    this.showOverlay('暂停', '按空格键继续');
  }

  // 继续
  resume() {
    this.state = GameState.PLAYING;
    this.hideOverlay();
    this.gameLoop();
  }

  // 重新开始
  restart() {
    this.start();
  }

  // 返回菜单
  returnToMenu() {
    this.state = GameState.MENU;
    this.showOverlay('贪吃蛇', '按空格键开始游戏');
  }

  // 游戏结束
  gameOver() {
    this.state = GameState.GAMEOVER;

    // 更新最高分
    if (this.currentScore > this.highScore) {
      this.highScore = this.currentScore;
      this.saveHighScore();
      this.updateScoreDisplay();
    }

    this.showOverlay('游戏结束', `分数: ${this.currentScore} - 按空格键重新开始`);
  }

  // 游戏主循环
  gameLoop() {
    if (this.state !== GameState.PLAYING) return;

    const now = Date.now();
    const delta = now - this.lastUpdateTime;

    if (delta >= this.currentSpeed) {
      this.update();
      this.lastUpdateTime = now;
    }

    this.renderer.render(this.snake, this.food, this.item);

    if (this.state === GameState.PLAYING) {
      requestAnimationFrame(() => this.gameLoop());
    }
  }

  // 更新游戏状态
  update() {
    // 处理输入
    this.processInput();

    // 检查道具是否过期
    const expiredItem = this.item.checkExpiration();
    if (expiredItem) {
      console.log(`道具 ${ITEM_TYPES[expiredItem.type].name} 已过期`);
    }

    // 移动蛇
    this.snake.move();

    // 检测碰撞
    if (this.snake.checkCollision()) {
      this.gameOver();
      return;
    }

    // 检测吃食物
    const head = this.snake.getHead();
    const foodPos = this.food.getPosition();

    if (head.x === foodPos.x && head.y === foodPos.y) {
      this.eatFood();
    }

    // 检测吃道具
    const itemEffect = this.item.collect();
    if (itemEffect) {
      this.applyItemEffect(itemEffect);
    }
  }

  // 吃食物
  eatFood() {
    this.snake.grow();
    this.addScore(this.food.getScoreValue());

    // 尝试生成道具
    const oldFoodPos = this.food.getPosition();
    this.item.trySpawn(this.snake, oldFoodPos);

    // 生成新食物
    this.food.spawn(this.snake);

    // 更新速度
    this.updateSpeed();
  }

  // 应用道具效果
  applyItemEffect(itemEffect) {
    this.addScore(itemEffect.score);

    if (itemEffect.speedChange !== 0) {
      this.currentSpeed = Math.max(
        50, // 最小速度限制
        Math.min(300, this.currentSpeed + itemEffect.speedChange)
      );
      console.log(`${itemEffect.name}: 速度变化 ${itemEffect.speedChange}ms, 当前速度: ${this.currentSpeed}ms`);
    }
  }

  // 增加分数
  addScore(points) {
    this.currentScore += points;
    this.updateScoreDisplay();
  }

  // 更新速度（每50分提升一级）
  updateSpeed() {
    const level = Math.floor(this.currentScore / 50);
    this.currentSpeed = Math.max(
      50, // 最小速度
      this.baseSpeed - (level * 5)
    );
  }

  // 更新分数显示
  updateScoreDisplay() {
    this.currentScoreEl.textContent = this.currentScore;
    this.highScoreEl.textContent = this.highScore;
  }

  // 显示遮罩层
  showOverlay(title, message) {
    this.overlayTitle.textContent = title;
    this.overlayMessage.textContent = message;
    this.overlay.classList.remove('hidden');
  }

  // 隐藏遮罩层
  hideOverlay() {
    this.overlay.classList.add('hidden');
  }

  // 加载最高分
  loadHighScore() {
    try {
      const data = localStorage.getItem('snakeGameData');
      if (data) {
        const parsed = JSON.parse(data);
        return parsed.highScore || 0;
      }
    } catch (e) {
      console.warn('无法读取 localStorage:', e);
    }
    return 0;
  }

  // 保存最高分
  saveHighScore() {
    try {
      const data = {
        highScore: this.highScore,
        savedAt: new Date().toISOString()
      };
      localStorage.setItem('snakeGameData', JSON.stringify(data));
    } catch (e) {
      console.warn('无法保存到 localStorage:', e);
    }
  }
}

// 游戏初始化
let game;
window.addEventListener('DOMContentLoaded', () => {
  game = new Game();
});
