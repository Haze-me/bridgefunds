const messengerClosed = new Set()
let startup
let api

export function smartsuppWidgetKey(chatPage, widgetKey) {
  const key = widgetKey?.trim()
  if (key && /^[a-f0-9]{40}$/i.test(key)) return key
  if (!chatPage) return null
  try {
    const url = new URL(chatPage)
    if (url.protocol !== 'https:' || url.hostname !== 'widget-page.smartsupp.com' || url.username || url.password) return null
    return /^\/widget\/([a-f0-9]{40})\/?$/i.exec(url.pathname)?.[1] ?? null
  } catch {
    return null
  }
}

function startLoader(key) {
  return new Promise((resolve, reject) => {
    function queue() {
      queue._.push(arguments)
    }
    queue._ = []
    window.smartsupp = queue

    const script = document.createElement('script')
    script.id = 'hazemobile-smartsupp'
    script.src = 'https://www.smartsuppchat.com/loader.js?'
    script.async = true
    function ready() {
      if (api || !script.isConnected) return
      script.onerror = null
      // Smartsupp v3 upgrades the existing function in place before this callback.
      api = window.smartsupp
      api('on', 'messenger_close', () => {
        api('chat:hide')
        for (const listener of messengerClosed) listener()
      })
      resolve(api)
    }
    script.onerror = () => {
      script.remove()
      startup = undefined
      reject(new Error('Smartsupp loader could not be downloaded.'))
    }
    window._smartsupp = { key, color: '#163D35', hideWidget: true, onStartup: ready }
    document.head.appendChild(script)
  })
}

export function loadSmartsupp(key) {
  if (api) return Promise.resolve(api)
  startup ??= startLoader(key)
  return new Promise((resolve, reject) => {
    // The vendor initializes only once per page and can become ready after a slow connection.
    const timeout = window.setTimeout(() => reject(new Error('Smartsupp did not connect.')), 12000)
    startup.then(resolve, reject).finally(() => window.clearTimeout(timeout))
  })
}

export function onSmartsuppClose(listener) {
  messengerClosed.add(listener)
  return () => messengerClosed.delete(listener)
}

export function hideSmartsupp() {
  api?.('chat:close')
  api?.('chat:hide')
}
