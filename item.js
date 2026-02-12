// 道具类型
const ITEM_TYPES = {
  SPEED_UP: {
    name: '加速苹果',
    color: '#e74c3c',
    shape: 'diamond',
    score: 20,
    speedChange: -10,
    duration: 5000
  },
  SPEED_DOWN: {
    name: '减速冰晶',
    color: '#3498db',
    shape: 'square',
    score: 15,
    speedChange: 20,
    duration: 5000
  },
  BONUS_STAR: {
    name: '金星',
    color: '#f1c40f',
    shape: 'star',
    score: 50,
    speedChange: 0,
    duration: 5000
  }
};

class Item {
  constructor(gridWidth, gridHeight) {
    this.gridWidth = gridWidth;
    this.gridHeight = gridHeight;
    this.activeItem = null;
    this.spawnTime = null;
  }

  // 尝试生成道具（10%概率）
  trySpawn(snake, foodPosition) {
    // 10% 概率生成道具
    if (Math.random() < 0.1 && !this.activeItem) {
      // 随机选择道具类型
      const types = Object.keys(ITEM_TYPES);
      const randomType = types[Math.floor(Math.random() * types.length)];

      this.activeItem = {
        type: randomType,
        position: { ...foodPosition },
        spawnedAt: Date.now()
      };
      this.spawnTime = Date.now();
    }
  }

  // 检查道具是否过期（5秒后消失）
  checkExpiration() {
    if (!this.activeItem) return null;

    const elapsed = Date.now() - this.spawnTime;
    if (elapsed > ITEM_TYPES[this.activeItem.type].duration) {
      const expiredItem = this.activeItem;
      this.clear();
      return expiredItem;
    }
    return null;
  }

  // 吃掉道具
  collect() {
    if (!this.activeItem) return null;

    const collected = this.activeItem;
    this.clear();
    return ITEM_TYPES[collected.type];
  }

  // 清除道具
  clear() {
    this.activeItem = null;
    this.spawnTime = null;
  }

  // 获取当前道具
  getActiveItem() {
    return this.activeItem;
  }

  // 重置
  reset() {
    this.clear();
  }
}
