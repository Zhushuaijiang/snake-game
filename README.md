# 贪吃蛇游戏

一个基于 HTML5 Canvas 的经典贪吃蛇游戏，支持分数记录、多种控制方式、道具系统和动态难度。

## 功能特性

- ✅ 经典贪吃蛇玩法
- ✅ 分数记录（本地存储最高分）
- ✅ 多种控制方式（方向键 + WASD）
- ✅ 暂停/继续功能
- ✅ 道具系统（加速、减速、额外分数）
- ✅ 动态难度（速度随分数递增）
- ✅ 经典极简视觉风格

## 如何运行

1. 直接在浏览器中打开 `index.html` 文件
2. 或使用本地服务器：
   ```bash
   # 使用 Python
   python -m http.server 8000

   # 使用 Node.js (需要先安装 http-server)
   npx http-server
   ```

3. 在浏览器中访问 `http://localhost:8000`

## 游戏控制

- **方向键** 或 **WASD** - 控制蛇的移动方向
- **空格键** - 开始游戏 / 暂停 / 继续
- **R 键** - 重新开始游戏
- **ESC 键** - 返回主菜单

## 游戏规则

1. 🍎 吃到红色食物：+10 分，身体变长
2. 🍎 吃到加速苹果（红色菱形）：+20 分，速度加快
3. 🧊 吃到减速冰晶（蓝色方块）：+15 分，速度减慢
4. ⭐ 吃到金星（黄色星形）：+50 分
5. 撞到墙壁或自己的身体则游戏结束
6. 每 50 分速度自动提升一级

## 技术栈

- HTML5 Canvas
- 原生 JavaScript (ES6+)
- CSS3
- localStorage API

## 文件结构

```
snake-game/
├── index.html      # 游戏页面
├── style.css       # 样式文件
├── snake.js        # Snake 类（蛇的逻辑）
├── food.js         # Food 类（食物系统）
├── item.js         # Item 类（道具系统）
├── renderer.js     # Renderer 类（渲染系统）
└── game.js         # Game 类（游戏主逻辑）
```

## 浏览器兼容性

支持所有现代浏览器：
- Chrome / Edge (推荐)
- Firefox
- Safari

需要支持 HTML5 Canvas 和 ES6。

## 开发说明

游戏采用面向对象设计，包含以下核心类：

- **Game**: 游戏主控制器，管理游戏循环、状态和输入
- **Snake**: 蛇的行为逻辑（移动、生长、碰撞检测）
- **Food**: 食物的生成和位置管理
- **Item**: 道具系统（特殊道具生成和效果）
- **Renderer**: Canvas 渲染，绘制游戏画面

## 许可证

MIT License
