class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.gridSize = 20;
    this.gridWidth = canvas.width / this.gridSize;
    this.gridHeight = canvas.height / this.gridSize;

    // 颜色配置
    this.colors = {
      background: '#34495e',
      grid: '#4a6278',
      snakeHead: '#2ecc71',
      snakeBody: '#27ae60',
      snakeEye: '#000000',
      food: '#e74c3c',
      text: '#ecf0f1'
    };
  }

  // 清除画布
  clear() {
    this.ctx.fillStyle = this.colors.background;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  // 绘制网格
  drawGrid() {
    this.ctx.strokeStyle = this.colors.grid;
    this.ctx.lineWidth = 0.5;

    // 垂直线
    for (let x = 0; x <= this.canvas.width; x += this.gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.canvas.height);
      this.ctx.stroke();
    }

    // 水平线
    for (let y = 0; y <= this.canvas.height; y += this.gridSize) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.canvas.width, y);
      this.ctx.stroke();
    }
  }

  // 绘制蛇
  drawSnake(snake) {
    const body = snake.body;

    // 绘制身体
    body.forEach((segment, index) => {
      const x = segment.x * this.gridSize;
      const y = segment.y * this.gridSize;

      if (index === 0) {
        // 头部
        this.ctx.fillStyle = this.colors.snakeHead;
        this.ctx.fillRect(x + 1, y + 1, this.gridSize - 2, this.gridSize - 2);

        // 绘制眼睛（指示方向）
        this.drawEyes(x, y, snake.direction);
      } else {
        // 身体
        this.ctx.fillStyle = this.colors.snakeBody;
        this.ctx.fillRect(x + 2, y + 2, this.gridSize - 4, this.gridSize - 4);
      }
    });
  }

  // 绘制蛇的眼睛
  drawEyes(x, y, direction) {
    this.ctx.fillStyle = this.colors.snakeEye;
    const eyeSize = 3;
    const eyeOffset = 5;

    let leftEyeX, leftEyeY, rightEyeX, rightEyeY;

    if (direction.x === 1) { // 向右
      leftEyeX = x + this.gridSize - eyeOffset - eyeSize;
      leftEyeY = y + eyeOffset;
      rightEyeX = x + this.gridSize - eyeOffset - eyeSize;
      rightEyeY = y + this.gridSize - eyeOffset - eyeSize;
    } else if (direction.x === -1) { // 向左
      leftEyeX = x + eyeOffset;
      leftEyeY = y + eyeOffset;
      rightEyeX = x + eyeOffset;
      rightEyeY = y + this.gridSize - eyeOffset - eyeSize;
    } else if (direction.y === -1) { // 向上
      leftEyeX = x + eyeOffset;
      leftEyeY = y + eyeOffset;
      rightEyeX = x + this.gridSize - eyeOffset - eyeSize;
      rightEyeY = y + eyeOffset;
    } else { // 向下
      leftEyeX = x + eyeOffset;
      leftEyeY = y + this.gridSize - eyeOffset - eyeSize;
      rightEyeX = x + this.gridSize - eyeOffset - eyeSize;
      rightEyeY = y + this.gridSize - eyeOffset - eyeSize;
    }

    this.ctx.fillRect(leftEyeX, leftEyeY, eyeSize, eyeSize);
    this.ctx.fillRect(rightEyeX, rightEyeY, eyeSize, eyeSize);
  }

  // 绘制食物
  drawFood(food) {
    const position = food.getPosition();
    if (!position) return;

    const x = position.x * this.gridSize + this.gridSize / 2;
    const y = position.y * this.gridSize + this.gridSize / 2;
    const radius = this.gridSize / 2 - 2;

    this.ctx.fillStyle = this.colors.food;
    this.ctx.beginPath();
    this.ctx.arc(x, y, radius, 0, Math.PI * 2);
    this.ctx.fill();
  }

  // 绘制道具
  drawItem(item) {
    const activeItem = item.getActiveItem();
    if (!activeItem) return;

    const position = activeItem.position;
    const typeInfo = ITEM_TYPES[activeItem.type];
    const x = position.x * this.gridSize;
    const y = position.y * this.gridSize;

    this.ctx.fillStyle = typeInfo.color;

    // 根据形状绘制
    switch (typeInfo.shape) {
      case 'diamond':
        // 菱形
        this.ctx.beginPath();
        this.ctx.moveTo(x + this.gridSize / 2, y + 2);
        this.ctx.lineTo(x + this.gridSize - 2, y + this.gridSize / 2);
        this.ctx.lineTo(x + this.gridSize / 2, y + this.gridSize - 2);
        this.ctx.lineTo(x + 2, y + this.gridSize / 2);
        this.ctx.closePath();
        this.ctx.fill();
        break;

      case 'square':
        // 方块
        this.ctx.fillRect(x + 3, y + 3, this.gridSize - 6, this.gridSize - 6);
        break;

      case 'star':
        // 星形（简化为五角星）
        this.drawStar(x + this.gridSize / 2, y + this.gridSize / 2, 5, this.gridSize / 2 - 2, this.gridSize / 4);
        break;
    }
  }

  // 绘制星形
  drawStar(cx, cy, spikes, outerRadius, innerRadius) {
    let rot = Math.PI / 2 * 3;
    let x = cx;
    let y = cy;
    const step = Math.PI / spikes;

    this.ctx.beginPath();
    this.ctx.moveTo(cx, cy - outerRadius);

    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerRadius;
      y = cy + Math.sin(rot) * outerRadius;
      this.ctx.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * innerRadius;
      y = cy + Math.sin(rot) * innerRadius;
      this.ctx.lineTo(x, y);
      rot += step;
    }

    this.ctx.lineTo(cx, cy - outerRadius);
    this.ctx.closePath();
    this.ctx.fill();
  }

  // 渲染完整游戏画面
  render(snake, food, item) {
    this.clear();
    this.drawGrid();
    this.drawFood(food);
    this.drawItem(item);
    this.drawSnake(snake);
  }
}
