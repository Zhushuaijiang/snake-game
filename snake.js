// 方向常量
const DIRECTIONS = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 }
};

class Snake {
  constructor(gridWidth, gridHeight) {
    this.gridWidth = gridWidth;
    this.gridHeight = gridHeight;
    this.reset();
  }

  reset() {
    // 初始化蛇在中心位置，长度为3
    const startX = Math.floor(this.gridWidth / 2);
    const startY = Math.floor(this.gridHeight / 2);
    this.body = [
      { x: startX, y: startY },
      { x: startX - 1, y: startY },
      { x: startX - 2, y: startY }
    ];
    this.direction = DIRECTIONS.RIGHT;
    this.nextDirection = DIRECTIONS.RIGHT;
    this.growPending = false;
  }

  // 获取头部位置
  getHead() {
    return this.body[0];
  }

  // 改变方向（防止180度掉头）
  changeDirection(newDirection) {
    // 检查是否与当前方向相反
    const currentDir = this.direction;
    if (newDirection.x === -currentDir.x && newDirection.y === -currentDir.y) {
      return false; // 不能掉头
    }
    this.nextDirection = newDirection;
    return true;
  }

  // 移动
  move() {
    // 应用缓冲的方向
    this.direction = this.nextDirection;

    // 计算新头部位置
    const head = this.getHead();
    const newHead = {
      x: head.x + this.direction.x,
      y: head.y + this.direction.y
    };

    // 将新头部添加到身体前面
    this.body.unshift(newHead);

    // 如果不需要生长，移除尾部
    if (!this.growPending) {
      this.body.pop();
    } else {
      this.growPending = false;
    }
  }

  // 生长
  grow() {
    this.growPending = true;
  }

  // 检测碰撞（墙壁或自己）
  checkCollision() {
    const head = this.getHead();

    // 检测撞墙
    if (head.x < 0 || head.x >= this.gridWidth || head.y < 0 || head.y >= this.gridHeight) {
      return true;
    }

    // 检测撞自己（从身体的第二段开始检查）
    for (let i = 1; i < this.body.length; i++) {
      if (head.x === this.body[i].x && head.y === this.body[i].y) {
        return true;
      }
    }

    return false;
  }

  // 检测是否与指定位置重叠
  occupiesPosition(x, y) {
    return this.body.some(segment => segment.x === x && segment.y === y);
  }
}
