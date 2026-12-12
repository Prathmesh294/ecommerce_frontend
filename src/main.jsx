import { Component, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

class RenderErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <main style={{ padding: '3rem', fontFamily: 'system-ui' }}>
          <h1>VELORA could not load</h1>
          <p>Refresh once. If this remains, the error below identifies the issue.</p>
          <pre style={{ whiteSpace: 'pre-wrap', color: '#9b231d' }}>
            {this.state.error.message}
          </pre>
        </main>
      )
    }

    return this.props.children
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RenderErrorBoundary>
      <App />
    </RenderErrorBoundary>
  </StrictMode>,
)
