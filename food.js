class Food {
  constructor(gridWidth, gridHeight) {
    this.gridWidth = gridWidth;
    this.gridHeight = gridHeight;
    this.position = null;
    this.scoreValue = 10;
  }

  // 生成食物位置（避开蛇身）
  spawn(snake) {
    let newPosition;
    let attempts = 0;
    const maxAttempts = 100;

    do {
      newPosition = {
        x: Math.floor(Math.random() * this.gridWidth),
        y: Math.floor(Math.random() * this.gridHeight)
      };
      attempts++;
    } while (snake.occupiesPosition(newPosition.x, newPosition.y) && attempts < maxAttempts);

    if (attempts >= maxAttempts) {
      console.warn('无法找到合适的位置生成食物');
    }

    this.position = newPosition;
  }

  // 获取位置
  getPosition() {
    return this.position;
  }

  // 获取分值
  getScoreValue() {
    return this.scoreValue;
  }
}
