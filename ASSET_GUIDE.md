# 现成素材导入指南（优先 CC0 / 免费合法资源）

## A. 地图与地面素材（可免费商用的 CC0 候选）
1. Kenney Roguelike/RPG Pack： https://kenney.nl/assets/roguelike-rpg-pack
   - 官方页面标注 CC0，16×16，约 1700 个文件。
   - 包含地形、城镇、室内、家具、物品和 UI。
   - 这是 3/4 视角的像素 RPG 套件，不是《热血传奇》原版地图；适合搭第一张测试地图。
2. Kenney RPG Base： https://kenney.nl/assets/rpg-base
   - 官方页面标注 CC0，约 230 个文件。
3. OpenGameArt RPG Tileset（Russpuppy）： https://opengameart.org/content/rpg-tileset
   - 页面标注 CC0，16×16，含骑士、骷髅、洞穴、怪物、金币等元素。
   - 页面原作者留言确认 CC0。

## B. 角色和怪物
- Kenney Roguelike Characters：https://kenney.nl/assets/roguelike-characters
  - CC0；但角色图主要是正面单帧/分层组件，缺少完整八方向走路攻击动画。
  - 不能直接当成完整传奇战士动画使用。
- 在 itch.io / OpenGameArt 搜索：
  `8 direction warrior sprite sheet`, `top down knight attack animation`,
  `fantasy boar sprite sheet`, `skeleton walk attack sprite sheet`。
- 只选择明确标明 CC0 / CC-BY / 可商用的资源。CC-BY 要保留作者署名；禁止使用授权不明的网盘“传奇素材包”。

## C. 文件映射
将你下载并确认授权的素材按下列名称放置：
- `public/assets/maps/forest.png`：一张完整背景图（或后续改成 Tiled 地图）
- `public/assets/characters/warrior.png`：64×64 单帧尺寸的八方向角色精灵表，至少包含待机和走路帧
- `public/assets/monsters/boar.png`：64×64 单帧尺寸的野猪动画条
- `public/assets/effects/sword-slash.png`：128×128 单帧尺寸的刀光动画条
- `public/assets/ui/coin.png`：透明背景元宝/金币图标
- `public/assets/audio/coin.ogg`：拾取音效
- `public/assets/audio/sword-hit.ogg`：砍击音效

注意：这些是本工程当前加载器约定的文件名和帧规格，不代表上述素材包一定原生符合规格。下载后要先查看 spritesheet 布局，再调整 `GameScene.js` 的 frameWidth/frameHeight/start/end。不要只改文件名冒充规格匹配。

## D. 音效库
- Kenney assets：https://kenney.nl/assets （查看具体音效包授权）
- Freesound：https://freesound.org/ （每个音频单独检查许可；CC0 最省事，CC-BY 需署名）

## E. 授权记录
每个加入项目的资源都应在 `public/assets/ASSET_CREDITS.md` 记录：
- 资源名称
- 原作者
- 原始下载页面
- 许可证（CC0 / CC-BY 等）
- 修改情况
- 下载日期

## 视觉目标与现实边界
免费 CC0 素材能帮助搭建可玩的 2D RPG，但通常无法直接提供完整、统一画风的“2000 年代传奇 2.5D 战士 + 屠龙刀 + 大翅膀 + 怪物全动作”全套资源。要达到商业传奇页游广告的美术密度，需要筛选多个资源包、统一像素比例/色板/动画帧，并可能购买正版素材。不要把来源不明的原版传奇客户端资源直接搬进来。
