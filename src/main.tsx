import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { App } from './App'
import { I18nProvider } from './i18n'
import './styles/index.css'

const root = createRoot(document.getElementById('root')!)
// Drawn at once, before the browser returns to the last reading position after a reload. A moment later that position would not exist yet.
flushSync(() =>
  root.render(
    <I18nProvider>
      <App />
    </I18nProvider>,
  ),
)
