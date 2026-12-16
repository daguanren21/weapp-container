import { startContainerGame } from '@wevu/pixijs/game'
import fleet from '../public/assets/fleet.png?inline'
import ports from '../public/assets/ports.png?inline'
import { createGame } from './games/fleet'

// 宿主的同步文件系统与 pack 资源清单并不等价。
startContainerGame(createGame, {
  imageSources: { 'assets/ports.png': ports, 'assets/fleet.png': fleet },
})
