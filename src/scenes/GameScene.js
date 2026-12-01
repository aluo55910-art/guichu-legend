import Phaser from 'phaser';

/*
  Asset contract:
  warrior.png: 8-direction sprite sheet, 64x64 frames, 8 columns minimum.
  boar.png: 4-frame horizontal idle/walk strip, 64x64 frames.
  forest.png: full-screen background image (or replace with a Tiled JSON map).
  sword-slash.png: 6-frame horizontal effect strip, 128x128 frames.
  coin.png: transparent PNG icon.
  Do not replace missing art with procedural rectangles: the scene stops at the
  asset setup screen until real licensed art is installed.
*/
const ASSET = {
  warrior: '/assets/characters/warrior.png',
  boar: '/assets/monsters/boar.png',
  forest: '/assets/maps/forest.png',
  slash: '/assets/effects/sword-slash.png',
  coin: '/assets/ui/coin.png',
  coinSound: '/assets/audio/coin.ogg',
  hitSound: '/assets/audio/sword-hit.ogg'
};

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
    this.playerData = {
      level: 1, exp: 0, expNext: 100, gold: 0,
      hp: 1200, maxHp: 1200, attack: 120, defense: 25,
      crit: 0.25, attackSpeed: 2.4, kills: 0
    };
    this.monsters = [];
    this.drops = [];
    this.autoHunt = false;
    this.lastAttack = 0;
    this.equipped = { weapon: null, armor: null, ring: null };
  }

  preload() {
    this.load.image('forest', ASSET.forest);
    this.load.spritesheet('warrior', ASSET.warrior, { frameWidth: 64, frameHeight: 64 });
    this.load.spritesheet('boar', ASSET.boar, { frameWidth: 64, frameHeight: 64 });
    this.load.spritesheet('slash', ASSET.slash, { frameWidth: 128, frameHeight: 128 });
    this.load.image('coin', ASSET.coin);
    this.load.audio('coinSound', ASSET.coinSound);
    this.load.audio('hitSound', ASSET.hitSound);
  }

  create() {
    const required = ['forest', 'warrior', 'boar', 'slash', 'coin'];
    const missing = required.filter(key => !this.textures.exists(key));
    if (missing.length) {
      this.showAssetSetup(missing);
      return;
    }

    this.background = this.add.image(0, 0, 'forest').setOrigin(0.5);
    this.fitBackground();
    this.scale.on('resize', () => this.fitBackground());

    this.physics.world.setBounds(0, 0, this.scale.width, this.scale.height);

    this.player = this.physics.add.sprite(
      this.scale.width * 0.5, this.scale.height * 0.62, 'warrior', 0
    );
    this.player.setDepth(20);
    this.player.setCollideWorldBounds(true);
    this.player.body.setSize(26, 22).setOffset(19, 38);

    this.createAnimations();
    this.player.play('warrior-idle');

    this.monsterGroup = this.physics.add.group();
    this.dropGroup = this.physics.add.group();

    this.spawnWave(7);
    this.input.on('pointerdown', pointer => this.moveOrAttack(pointer.worldX, pointer.worldY));

    this.createHUD();
    this.createTouchControls();

    this.time.addEvent({
      delay: 4200,
      loop: true,
      callback: () => {
        if (this.monsters.length < 8) this.spawnWave(2);
      }
    });
    this.refreshHUD();
  }

  showAssetSetup(missing) {
    const panel = document.createElement('section');
    panel.className = 'asset-setup';
    panel.innerHTML = `
      <div class="asset-card">
        <div class="asset-kicker">GUICHU LEGEND · ASSET IMPORT</div>
        <h1>游戏引擎已启动，等待正版美术资源</h1>
        <p>为了遵守你的要求，这个工程不会用方块或手绘人物伪装成游戏角色。</p>
        <p>以下素材尚未放入 <code>public/assets/</code>：</p>
        <ul>${missing.map(x => `<li><code>${x}</code></li>`).join('')}</ul>
        <p>请按压缩包内 <code>ASSET_GUIDE.md</code> 下载并放入对应目录。放好后重新运行即可进入游戏场景。</p>
        <p class="asset-note">目前这是正式工程底座，不是已经具备完整传奇美术资源的成品网游。角色动画和地图包必须先导入。</p>
      </div>`;
    document.querySelector('#game').appendChild(panel);
  }

  fitBackground() {
    if (!this.background) return;
    this.background.setPosition(this.scale.width / 2, this.scale.height / 2);
    const scale = Math.max(this.scale.width / this.background.width, this.scale.height / this.background.height);
    this.background.setScale(scale);
  }

  createAnimations() {
    if (!this.anims.exists('warrior-idle')) {
      this.anims.create({
        key: 'warrior-idle',
        frames: this.anims.generateFrameNumbers('warrior', { start: 0, end: 3 }),
        frameRate: 5,
        repeat: -1
      });
    }
    if (!this.anims.exists('warrior-walk')) {
      this.anims.create({
        key: 'warrior-walk',
        frames: this.anims.generateFrameNumbers('warrior', { start: 8, end: 15 }),
        frameRate: 12,
        repeat: -1
      });
    }
    if (!this.anims.exists('boar-walk')) {
      this.anims.create({
        key: 'boar-walk',
        frames: this.anims.generateFrameNumbers('boar', { start: 0, end: 3 }),
        frameRate: 6,
        repeat: -1
      });
    }
    if (!this.anims.exists('sword-slash')) {
      this.anims.create({
        key: 'sword-slash',
        frames: this.anims.generateFrameNumbers('slash', { start: 0, end: 5 }),
        frameRate: 24,
        repeat: 0
      });
    }
  }

  spawnWave(count) {
    for (let i = 0; i < count; i++) {
      const x = Phaser.Math.Between(70, this.scale.width - 70);
      const y = Phaser.Math.Between(this.scale.height * 0.3, this.scale.height * 0.78);
      const mob = this.physics.add.sprite(x, y, 'boar', 0);
      mob.setDepth(y);
      mob.setDataEnabled();
      mob.setData({
        name: '白野猪',
        hp: 280 + this.playerData.level * 18,
        maxHp: 280 + this.playerData.level * 18,
        attack: 18,
        nextHit: 0
      });
      mob.play('boar-walk');
      mob.healthBar = this.add.graphics().setDepth(1000);
      this.monsters.push(mob);
    }
  }

  moveOrAttack(x, y) {
    const target = this.getNearestMonster();
    if (target && Phaser.Math.Distance.Between(x, y, target.x, target.y) < 180) {
      this.attack(target);
      return;
    }
    this.physics.moveTo(this.player, x, y, 210);
    this.player.play('warrior-walk', true);
    this.movementTarget = { x, y };
  }

  getNearestMonster() {
    let best = null, bestDistance = Infinity;
    for (const mob of this.monsters) {
      if (!mob.active) continue;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, mob.x, mob.y);
      if (d < bestDistance) { best = mob; bestDistance = d; }
    }
    return best;
  }

  attack(target) {
    const now = this.time.now;
    const interval = 1000 / this.playerData.attackSpeed;
    if (now - this.lastAttack < interval || !target?.active) return;
    this.lastAttack = now;

    const critical = Math.random() < this.playerData.crit;
    const damage = Math.floor(this.playerData.attack * (critical ? 2.8 : 1));
    target.setData('hp', target.getData('hp') - damage);

    const fx = this.add.sprite(target.x, target.y - 10, 'slash').setDepth(2000);
    fx.play('sword-slash');
    fx.once('animationcomplete', () => fx.destroy());

    this.cameras.main.shake(100, 0.003);
    const label = this.add.text(target.x, target.y - 48, `-${damage}${critical ? ' 暴击!' : ''}`, {
      fontFamily: 'Arial', fontSize: critical ? '24px' : '18px',
      fontStyle: 'bold', color: critical ? '#fff04b' : '#ff5959',
      stroke: '#6e0808', strokeThickness: 4
    }).setOrigin(0.5).setDepth(3000);
    this.tweens.add({ targets: label, y: label.y - 50, alpha: 0, duration: 650, onComplete: () => label.destroy() });

    if (target.getData('hp') <= 0) this.killMonster(target);
    this.refreshHUD();
  }

  killMonster(mob) {
    const index = this.monsters.indexOf(mob);
    if (index >= 0) this.monsters.splice(index, 1);
    mob.healthBar?.destroy();
    const drop = this.physics.add.image(mob.x, mob.y, 'coin').setDepth(mob.y + 1);
    drop.setData('value', Phaser.Math.Between(80, 260));
    drop.setInteractive();
    drop.on('pointerdown', () => this.pickup(drop));
    this.drops.push(drop);
    this.playerData.kills++;
    this.playerData.exp += 35;
    if (this.playerData.exp >= this.playerData.expNext) this.levelUp();
    mob.destroy();
    this.refreshHUD();
  }

  pickup(drop) {
    if (!drop.active) return;
    this.playerData.gold += drop.getData('value');
    drop.destroy();
    this.drops = this.drops.filter(x => x.active);
    if (this.cache.audio.exists('coinSound')) this.sound.play('coinSound');
    this.refreshHUD();
  }

  levelUp() {
    this.playerData.exp -= this.playerData.expNext;
    this.playerData.level++;
    this.playerData.expNext = Math.floor(this.playerData.expNext * 1.22);
    this.playerData.attack += 24;
    this.playerData.maxHp += 120;
    this.playerData.hp = this.playerData.maxHp;
    this.playerData.attackSpeed = Math.min(8, this.playerData.attackSpeed + 0.15);
    this.cameras.main.flash(250, 255, 214, 70);
    this.add.text(this.scale.width / 2, 140, '等级提升！战力暴涨！', {
      fontSize: '32px', fontStyle: 'bold', color: '#fff16a',
      stroke: '#8c2100', strokeThickness: 6
    }).setOrigin(0.5).setDepth(5000).setScrollFactor(0);
  }

  createHUD() {
    this.hud = this.add.dom(12, 12).createFromHTML(`
      <div class="hud">
        <div class="hud-title">鬼畜传奇 <small>烈焰重铸</small></div>
        <div class="hud-stats" id="stats"></div>
        <div class="hud-actions">
          <button id="auto">自动挂机：关</button>
          <button id="recover">一键回收</button>
          <button id="burst">鬼畜攻速</button>
        </div>
        <div class="hud-help">点击地图移动 · 点击怪物攻击 · 点击元宝拾取</div>
      </div>
    `).setOrigin(0);
    const el = this.hud.node;
    el.querySelector('#auto').addEventListener('click', () => {
      this.autoHunt = !this.autoHunt;
      el.querySelector('#auto').textContent = `自动挂机：${this.autoHunt ? '开' : '关'}`;
    });
    el.querySelector('#recover').addEventListener('click', () => {
      const count = this.drops.filter(d => d.active).length;
      for (const d of [...this.drops]) if (d.active) this.pickup(d);
      this.playerData.gold += count * 500;
      this.refreshHUD();
    });
    el.querySelector('#burst').addEventListener('click', () => {
      this.playerData.attackSpeed = 8;
      this.playerData.attack *= 3;
      this.refreshHUD();
    });
    this.refreshHUD();
  }

  createTouchControls() {
    this.input.on('pointerup', pointer => {
      if (pointer.y > this.scale.height * 0.25 && pointer.y < this.scale.height * 0.9) {
        const target = this.getNearestMonster();
        if (target && Phaser.Math.Distance.Between(pointer.x, pointer.y, target.x, target.y) < 180) this.attack(target);
      }
    });
  }

  refreshHUD() {
    if (!this.hud?.node) return;
    const p = this.playerData;
    const stats = this.hud.node.querySelector('#stats');
    if (stats) stats.innerHTML =
      `等级 <b>${p.level}</b>　生命 ${p.hp}/${p.maxHp}<br>` +
      `攻击 <b>${p.attack}</b>　攻速 <b>${p.attackSpeed.toFixed(1)}</b><br>` +
      `经验 ${p.exp}/${p.expNext}　元宝 <b>${p.gold.toLocaleString()}</b><br>` +
      `击杀 ${p.kills}　掉落 ${this.drops.filter(d => d.active).length}`;
  }

  update(time, delta) {
    this.updateGame(time, delta);
  }

  updateGame(time, delta) {
    if (!this.player?.active) return;
    if (this.movementTarget) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, this.movementTarget.x, this.movementTarget.y);
      if (d < 8) {
        this.player.body.stop();
        this.player.play('warrior-idle', true);
        this.movementTarget = null;
      }
    }

    const nearest = this.getNearestMonster();
    if (this.autoHunt && nearest) {
      const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, nearest.x, nearest.y);
      if (distance > 74) {
        this.physics.moveToObject(this.player, nearest, 185);
        this.player.play('warrior-walk', true);
      } else {
        this.player.body.stop();
        this.player.play('warrior-idle', true);
        this.attack(nearest);
      }
    }

    for (const mob of this.monsters) {
      if (!mob.active) continue;
      mob.setDepth(mob.y);
      const hp = Math.max(0, mob.getData('hp'));
      const max = mob.getData('maxHp');
      mob.healthBar.clear();
      mob.healthBar.fillStyle(0x180b0b, 0.9).fillRect(mob.x - 25, mob.y - 48, 50, 6);
      mob.healthBar.fillStyle(0xe43c35, 1).fillRect(mob.x - 25, mob.y - 48, 50 * hp / max, 6);
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, mob.x, mob.y);
      if (dist < 58 && time > mob.getData('nextHit')) {
        mob.setData('nextHit', time + 1300);
        this.playerData.hp = Math.max(0, this.playerData.hp - Math.max(1, mob.getData('attack') - this.playerData.defense));
        if (this.playerData.hp === 0) {
          this.playerData.hp = this.playerData.maxHp;
          this.player.setPosition(this.scale.width / 2, this.scale.height * 0.62);
          this.cameras.main.flash(300, 150, 0, 0);
        }
        this.refreshHUD();
      }
    }
  }
}