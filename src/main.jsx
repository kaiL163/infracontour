import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { BrowserRouter } from 'react-router-dom'
import { createTheme, ThemeProvider } from '@mui/material/styles'

document.addEventListener('keydown', event => {
  if (event.key === 'Tab' || event.key.startsWith('Arrow')) {
    document.documentElement.setAttribute('data-keyboard', '')
  }
}, true)

document.addEventListener('pointerdown', () => {
  document.documentElement.removeAttribute('data-keyboard')
}, true)

const client = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false
    }
  }
})

const theme = createTheme({
  typography: {
    fontFamily: 'var(--app-font-family)'
  }
})

createRoot(document.getElementById('root')).render(
  <QueryClientProvider client={client}>
    <ThemeProvider theme={theme}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ThemeProvider>
  </QueryClientProvider>
)
