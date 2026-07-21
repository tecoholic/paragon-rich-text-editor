import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@openedx/paragon/dist/core.min.css'
import '@openedx/paragon/dist/light.min.css'
import './index.css'
import Editor from './Editor.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <div className="main">
      <Editor />
    </div>
  </StrictMode>,
)
