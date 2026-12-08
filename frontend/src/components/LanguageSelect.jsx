// "Select Language" box, powered by the Google Translate website widget.
// It needs an internet connection and sends the page text to Google.
import { useEffect } from 'react'

export default function LanguageSelect() {
  useEffect(() => {
    if (document.getElementById('google-translate-script')) return

    window.googleTranslateElementInit = () => {
      new window.google.translate.TranslateElement({ pageLanguage: 'en' }, 'google_translate_element')
    }
    const script = document.createElement('script')
    script.id = 'google-translate-script'
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
    document.body.appendChild(script)
  }, [])

  return <div id="google_translate_element" className="fixed bottom-4 left-4 z-30" />
}
