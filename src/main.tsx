import { createRoot } from 'react-dom/client'
import App from './App'
import Presentation from './ui/Presentation'

createRoot(document.getElementById('root')!).render(
  <>
    <App />
    <Presentation />
  </>,
)
