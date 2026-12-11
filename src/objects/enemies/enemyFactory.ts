import Phaser from 'phaser'
import type { EnemySpawn } from '../../game/levels/types'
import type { Enemy } from './Enemy'
import { SentryDrone } from './SentryDrone'
import { Sweeper } from './Sweeper'

export function createEnemy(scene: Phaser.Scene, spawn: EnemySpawn): Enemy {
  switch (spawn.type) {
    case 'sweeper':
      return new Sweeper(scene, spawn.x, spawn.y, spawn)
    case 'sentry':
      return new SentryDrone(scene, spawn.x, spawn.y, spawn.mode, spawn)
  }
}
