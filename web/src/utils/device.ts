export function isAndroidWebView(): boolean {
  return (
    document.documentElement.classList.contains('android-webview') ||
    /SecretSurpriseApp/i.test(navigator.userAgent)
  )
}

export function isTvDevice(): boolean {
  if (document.documentElement.dataset.device === 'tv') return true
  if (document.documentElement.dataset.device === 'phone') return false
  return /AFT|Silk|Amazon|Android TV|GoogleTV/i.test(navigator.userAgent)
}

export function prefersLetterTiles(): boolean {
  return isTvDevice()
}