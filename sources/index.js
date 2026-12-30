import './threejs-override.js'
import './language.js'
import { Game } from './Game/Game.js'
import consoleLog from './data/consoleLog.js'

if(import.meta.env.VITE_LOG)
    console.log(
        ...consoleLog
    )

// Canvas labels measure glyphs once when the world is created.
document.fonts.load('700 32px "Folio SC"', '中文').catch(console.warn).then(() =>
{
    const game = new Game()
    if(import.meta.env.VITE_GAME_PUBLIC)
        window.game = game
})
