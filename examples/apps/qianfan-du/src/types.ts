import type { CreateMiniGame, MiniGame } from '@wevu/pixijs/game'

export type CanvasTarget = Parameters<CreateMiniGame>[0]

export interface GameSnapshot {
  phase: 'ready' | 'playing' | 'won' | 'lost'
  score: number
}

export interface Game extends MiniGame {
  snapshot: () => GameSnapshot
}
