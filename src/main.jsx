import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// A little hello for anyone who opens DevTools
console.log(
  '%c> Fady.dev %c\nCurious? There\'s a hidden terminal: press ` or Ctrl+K, or click the Fady.dev logo.',
  'color:#22d3ee;font:700 16px "Fira Code",monospace;',
  'color:#9ca3af;font:12px "Fira Code",monospace;'
)

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)