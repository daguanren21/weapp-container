import { startContainerGame } from '@wevu/pixijs/game'
import fleet from '../public/assets/fleet.png?inline'
import ports from '../public/assets/ports.png?inline'
import { createGame } from './games/fleet'

startContainerGame(createGame, {
  imageSources: { 'assets/ports.png': ports, 'assets/fleet.png': fleet },
})
