import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/geist'
import { App } from './App'
import './styles/base.css'
import './styles/island.css'
import './styles/chrome.css'
import './styles/quick.css'
import './styles/palette.css'
import './styles/overview.css'

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
