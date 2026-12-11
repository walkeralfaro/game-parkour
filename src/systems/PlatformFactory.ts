import Phaser from 'phaser'

export const TILE = 16
export const GROUND_Y = 232

type CreatedObjectRegistrar = (object: Phaser.GameObjects.GameObject) => void

export class PlatformFactory {
  private readonly platforms: Phaser.Physics.Arcade.StaticGroup
  private readonly registerCreated: CreatedObjectRegistrar

  constructor(
    platforms: Phaser.Physics.Arcade.StaticGroup,
    registerCreated: CreatedObjectRegistrar = () => undefined,
  ) {
    this.platforms = platforms
    this.registerCreated = registerCreated
  }

  createGround(x: number, tiles: number, groundY = GROUND_Y): void {
    let remaining = tiles
    let cursor = x

    while (remaining > 0) {
      const chunk = Math.min(20, remaining)
      this.createGroundSlice(cursor, groundY, chunk)
      cursor += chunk * TILE
      remaining -= chunk
    }
  }

  private createGroundSlice(x: number, y: number, tiles: number): Phaser.Physics.Arcade.Image {
    const ground = this.platforms.create(
      x + (tiles * TILE) / 2,
      y + 8,
      `ground-${tiles}`,
    ) as Phaser.Physics.Arcade.Image

    ground.setDepth(5)
    const body = ground.body as Phaser.Physics.Arcade.StaticBody
    body.checkCollision.down = false
    body.checkCollision.left = false
    body.checkCollision.right = false
    this.registerCreated(ground)
    return ground
  }

  createPlatform(x: number, y: number, tiles: number): Phaser.Physics.Arcade.Image {
    const platform = this.platforms.create(
      x + (tiles * TILE) / 2,
      y + 8,
      `plat-${tiles}`,
    ) as Phaser.Physics.Arcade.Image

    platform.setDepth(5)
    const body = platform.body as Phaser.Physics.Arcade.StaticBody
    body.checkCollision.down = false
    body.checkCollision.left = false
    body.checkCollision.right = false
    this.registerCreated(platform)
    return platform
  }

  createWall(x: number, rise = 0, groundY = GROUND_Y): Phaser.Physics.Arcade.Image {
    const wall = this.platforms.create(
      x + 8,
      groundY - 24 - rise,
      'wall',
    ) as Phaser.Physics.Arcade.Image

    wall.setDepth(5)
    this.registerCreated(wall)
    return wall
  }

  createSlices(x: number, y: number, tiles: number): void {
    let remaining = tiles
    let cursor = x

    while (remaining > 0) {
      const chunk = Math.min(20, remaining)
      this.createPlatform(cursor, y, chunk)
      cursor += chunk * TILE
      remaining -= chunk
    }
  }
}
