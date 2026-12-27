import Assist from './assist.js'

// A PJAX theme may execute the same bundle again, even before DOMContentLoaded.
const key = Symbol.for('assist.auto')
let instance = window[key]
if (!instance) {
  instance = new Assist(window.AssistOptions)
  window[key] = instance
  instance.events.signal.addEventListener('abort', () => { delete window[key] }, { once:true })
}
export default instance
