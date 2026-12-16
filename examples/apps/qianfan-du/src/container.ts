import type { MiniGameHost, MiniGameImage } from '@wevu/pixijs/game'
import { startMiniGame } from '@wevu/pixijs/game'
import fleet from '../public/assets/fleet.png?inline'
import ports from '../public/assets/ports.png?inline'
import { createGame } from './games/fleet'

type Phase = 'Start' | 'Move' | 'End' | 'Cancel'
interface Contact { identifier: number, x: number, y: number }
type Listener = (event: { touches: Contact[], changedTouches: Contact[], timestampMs: number }) => void

declare const wx: Pick<MiniGameHost,
  'getWindowInfo' | 'onShow' | 'offShow' | 'onHide' | 'offHide' | 'onWindowResize' | 'offWindowResize'
  | 'onKeyDown' | 'offKeyDown' | 'onKeyUp' | 'offKeyUp' | 'onMemoryWarning' | 'offMemoryWarning'
  | 'getStorageSync' | 'setStorageSync' | 'removeStorageSync'>
  & Required<Pick<MiniGameHost, 'createCanvas' | 'createImage'>>
  & Record<`${'on' | 'off'}Touch${Phase}`, (listener: Listener) => void>

function point({ identifier, x, y }: Contact) {
  return { identifier, clientX: x, clientY: y }
}

// game.event 使用窗口坐标和毫秒时间戳，画布缩放由 pixijs 统一处理。
function touch(phase: Phase) {
  let listener: Listener | undefined
  const on: MiniGameHost['onTouchStart'] = callback => {
    listener = event => callback({
      touches: event.touches.map(point),
      changedTouches: event.changedTouches.map(point),
      timeStamp: event.timestampMs,
    })
    wx[`onTouch${phase}`](listener)
  }
  const off = () => {
    if (listener) {
      wx[`offTouch${phase}`](listener)
      listener = undefined
    }
  }
  return { on, off }
}

const start = touch('Start')
const move = touch('Move')
const end = touch('End')
const cancel = touch('Cancel')
const images: Record<string, string> = { 'assets/ports.png': ports, 'assets/fleet.png': fleet }

startMiniGame(createGame, {
  // 容器只提供一张上屏画布，不把 createCanvas 当作离屏工厂。
  canvas: wx.createCanvas(),
  host: {
    getWindowInfo: () => wx.getWindowInfo(),
    onShow: wx.onShow.bind(wx),
    offShow: wx.offShow.bind(wx),
    onHide: wx.onHide.bind(wx),
    offHide: wx.offHide.bind(wx),
    onWindowResize: wx.onWindowResize?.bind(wx),
    offWindowResize: wx.offWindowResize?.bind(wx),
    onMemoryWarning: wx.onMemoryWarning?.bind(wx),
    offMemoryWarning: wx.offMemoryWarning?.bind(wx),
    onKeyDown: wx.onKeyDown?.bind(wx),
    offKeyDown: wx.offKeyDown?.bind(wx),
    onKeyUp: wx.onKeyUp?.bind(wx),
    offKeyUp: wx.offKeyUp?.bind(wx),
    getStorageSync: wx.getStorageSync?.bind(wx),
    setStorageSync: wx.setStorageSync?.bind(wx),
    removeStorageSync: wx.removeStorageSync?.bind(wx),
    onTouchStart: start.on,
    offTouchStart: start.off,
    onTouchMove: move.on,
    offTouchMove: move.off,
    onTouchEnd: end.on,
    offTouchEnd: end.off,
    onTouchCancel: cancel.on,
    offTouchCancel: cancel.off,
  },
  loadImage(src) {
    return new Promise<MiniGameImage>((resolve, reject) => {
      const image = wx.createImage()
      image.onload = () => resolve(image)
      image.onerror = reject
      image.src = images[src]
    })
  },
})
