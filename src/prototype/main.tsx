import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../styles/global.css'
import { SetupPrototype } from './SetupPrototype'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SetupPrototype />
  </StrictMode>,
)
