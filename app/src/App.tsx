import { useState } from 'react'
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

function App() {
  const [text, setText] = useState('')
  const [result, setResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const check = async () => {
    if (!text.trim()) return
    setLoading(true)
    try {
      const res = await axios.post(`${API_URL}/v1/triage`, {text, country: 'NG'})
      setResult(res.data)
    } catch (e) {
      setResult({triage_level: 'error', advice: 'Network error. If emergency, call 112.', disclaimer: ''})
    }
    setLoading(false)
  }
  
  return (
    <div style={{maxWidth: 600, margin: '0 auto', padding: 20, fontFamily: 'system-ui'}}>
      <h1 style={{color: '#0077B6', margin: '0 0 8px 0'}}>Online Medics</h1>
      <p style={{color: '#64748b', margin: '0 0 20px 0'}}>AI symptom check for Nigeria. Not a diagnosis.</p>
      <textarea 
        value={text} 
        onChange={e => setText(e.target.value)} 
        placeholder="e.g. I have fever and headache for 2 days" 
        rows={4} 
        style={{width: '100%', padding: 12, fontSize: 16, border: '1px solid #ddd', borderRadius: 8, boxSizing: 'border-box'}} 
      />
      <button 
        onClick={check} 
        disabled={loading}
        style={{background: loading ? '#94a3b8' : '#0077B6', color: 'white', padding: '12px 24px', marginTop: 12, border: 'none', borderRadius: 8, fontSize: 16, width: '100%', cursor: 'pointer'}}
      >
        {loading ? 'Checking...' : 'Check Symptoms'}
      </button>
      {result && <div style={{marginTop: 24, padding: 16, background: result.triage_level === 'emergency' ? '#FEE2E2' : '#F1F5F9', borderRadius: 8, border: `1px solid ${result.triage_level === 'emergency' ? '#FCA5A5' : '#CBD5E1'}`}}>
        <h3 style={{margin: 0, color: result.triage_level === 'emergency' ? '#DC2626' : '#0077B6'}}>
          TRIAGE: {result.triage_level.toUpperCase()}
        </h3>
        <p style={{marginTop: 8, lineHeight: 1.5}}>{result.advice}</p>
        <small style={{color: '#64748b'}}>{result.disclaimer}</small>
      </div>}
    </div>
  )
}
export default App
