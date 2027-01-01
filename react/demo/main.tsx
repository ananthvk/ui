import { createRoot } from 'react-dom/client'
import resetCSS from './reset'
import '../src/styles/base.css'
import '../src/styles/parts.css'
import './demo.css'
import '../fonts/gabarito.css'
import '../fonts/ibm-plex-sans.css'
import '../fonts/archivo.css'
import '../fonts/besley.css'
import '../fonts/plus-jakarta-sans.css'
import '../fonts/source-serif-4.css'
import '../fonts/commit-mono.css'
import { Demo } from './Demo'

document.head.prepend(Object.assign(document.createElement('style'), { textContent: resetCSS }))
createRoot(document.getElementById('root')!).render(<Demo />)
