import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// A little hello for anyone who opens DevTools
console.log(
  '%c> Fady.dev %c\nCurious? There\'s a hidden terminal: press ` or Ctrl+K, or click the Fady.dev logo.',
  'color:#b8955a;font:italic 20px "Instrument Serif",Georgia,serif;',
  'color:#8f897f;font:12px "JetBrains Mono",monospace;'
)

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)