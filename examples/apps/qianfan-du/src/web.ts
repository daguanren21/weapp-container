import { startWebGame } from '@wevu/pixijs/game'
import { createGame } from './games/fleet'

startWebGame(createGame, { canvas: document.querySelector('canvas')! })
