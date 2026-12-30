import zh from './data/zh.json'

const storageKey = 'folio.language'
let chinese = navigator.language.toLowerCase().startsWith('zh')
try { const saved = localStorage.getItem(storageKey); if(saved) chinese = saved === 'zh-CN' } catch {}
const originals = new WeakMap()
const toggle = document.createElement('button')
toggle.className = 'language-switch'
toggle.type = 'button'
document.body.append(toggle)

function translate(node)
{
    if(node.nodeType === Node.TEXT_NODE)
    {
        if(node.parentElement?.closest('script,style,textarea,[contenteditable],.language-switch')) return
        const source = originals.get(node) ?? node.data
        const key = source.trim().replace(/\s+/g, ' ')
        if(!Object.hasOwn(zh, key)) return
        originals.set(node, source)
        const value = chinese ? source.replace(source.trim(), zh[key]) : source
        if(node.data !== value) node.data = value
        return
    }
    if(node.nodeType !== Node.ELEMENT_NODE) return
    if(node.hasAttribute('placeholder'))
    {
        const key = originals.get(node) ?? node.placeholder
        originals.set(node, key)
        node.placeholder = chinese ? zh[key] ?? key : key
    }
    for(const child of node.childNodes) translate(child)
}

function render()
{
    document.documentElement.lang = chinese ? 'zh-CN' : 'en'
    toggle.textContent = chinese ? '中  /  EN' : 'EN  /  中'
    toggle.title = chinese ? 'Switch to English' : '切换到中文'
    toggle.setAttribute('aria-label', toggle.title)
    translate(document.body)
    window.dispatchEvent(new Event('folio-language'))
}

toggle.addEventListener('click', event =>
{
    event.stopPropagation()
    toggle.blur()
    chinese = !chinese
    try { localStorage.setItem(storageKey, chinese ? 'zh-CN' : 'en') } catch {}
    render()
})
render()

// Translate lazy map pins, notifications and replacement text without touching inputs.
new MutationObserver(records =>
{
    for(const record of records)
        for(const node of record.addedNodes) translate(node)
}).observe(document.body, { childList: true, subtree: true })
