import zh from '../data/zh.json'
import * as THREE from 'three/webgpu'
import { mix, texture, uniform, uv } from 'three/tsl'

const chinese = () => document.documentElement.lang === 'zh-CN'
const enabled = uniform(Number(chinese()))
window.addEventListener('folio-language', () => { enabled.value = Number(chinese()) })

// The GLB shares one atlas between keyboard and gamepad. Keep the icon half intact.
export function signMask(material)
{
    const board = material.name === 'blackboardLabels'
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = board ? 1024 : 288
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = 'black'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = 'white'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    if(board)
    {
        ctx.font = 'bold 130px "Folio SC", sans-serif'
        ;['下一个', '上一个', '打开', '退出'].forEach((text, i) =>
            ctx.fillText(text, 245, 105 + i * 205))
    }
    else
    {
        ctx.font = 'bold 102px "Folio SC", sans-serif'
        ctx.fillText('所获荣誉', 512, 74)
        ctx.fillText('合作方', 196, 218)
        ctx.fillText('职责', 594, 218)
        ctx.fillText('任职', 896, 218, 176)
    }
    const atlas = new THREE.CanvasTexture(canvas)
    atlas.flipY = false
    const weight = board ? enabled.mul(uv().x.lessThan(0.54)) : enabled
    return mix(texture(material.map).r, texture(atlas).r, weight)
}

const translations = new Map([
    ['Three.js Journey', 'Three.js 开发课程'],
    ['Three.js|Journey', ['Three.js', '开发课程']],
    ['Bonhomme | 10 ans', 'Bonhomme 十周年'],
    ['Bonhomme|10 ans', ['Bonhomme', '十周年']],
    ['Citrix / Redbull', '思杰 × 红牛'],
    ['Citrix|Redbull', ['思杰', '红牛']],
    ['developer', '开发者'], ['formater', '讲师'],
    ['Front developer', '前端开发'], ['WebGL developer', 'WebGL 开发'],
    ['Hervé Studio', 'Hervé 工作室'], ['Bonhomme Paris', '巴黎 Bonhomme'],
    ['Prio|Holdings', ['普里奥', '控股']], ['Prior Holdings', '普里奥控股']
])

export function localizeSign(canvas, onDraw)
{
    const draw = canvas.updateText.bind(canvas)
    let original
    const refresh = () =>
    {
        if(!original) return
        const lines = Array.isArray(original) ? original : [original]
        const translated = translations.get(lines.join('|')) ?? lines.map(line => translations.get(line) ?? zh[line] ?? line)
        const localized = chinese() && /[一-龥]/.test(String(translated))
        const size = lines.length > 1 ? canvas.lineHeight * 0.76 : canvas.height * 0.56
        canvas.context.font = localized
            ? 'bold ' + Math.round(size) + 'px "Folio SC", sans-serif'
            : canvas.font
        draw(localized ? translated : original)
        onDraw?.()
    }
    canvas.updateText = value => { original = value; refresh() }
    window.addEventListener('folio-language', refresh)
}

export function courseCaption()
{
    const canvas = document.createElement('canvas')
    canvas.width = 1280
    canvas.height = 720
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = 'rgba(27, 18, 51, .94)'
    ctx.fillRect(0, 0, 1280, 86)
    ctx.fillStyle = 'white'
    ctx.textAlign = 'center'
    ctx.font = 'bold 40px "Folio SC", sans-serif'
    ctx.fillText('从零学习 Three.js，制作可交互的 3D 网页', 640, 57)
    const image = new THREE.CanvasTexture(canvas)
    image.flipY = false
    image.colorSpace = THREE.SRGBColorSpace
    const visible = uniform(0)
    const label = texture(image)
    return {
        visible,
        overlay: rgb => mix(rgb, label.rgb, label.a.mul(visible).mul(enabled))
    }
}
