import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

// Google Translate moves text nodes around, which can make React crash while updating.
// Ignore removals and insertions that refer to a node that has already been moved.
const { removeChild, insertBefore } = Node.prototype
Node.prototype.removeChild = function (child) {
  return child.parentNode === this ? removeChild.call(this, child) : child
}
Node.prototype.insertBefore = function (node, ref) {
  return insertBefore.call(this, node, ref && ref.parentNode !== this ? null : ref)
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
