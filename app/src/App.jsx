import { useState } from 'react'

export default function App() {
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

  async function handleTriage() {
    if (!text.trim()) return
    setLoading(true)
    setError('')
    setResult(null)
    
    try {
      const res = await fetch(`${API_URL}/v1/triage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim() })
      })
      
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.detail || `API error ${res.status}`)
      }
      
      const data = await res.json()
      setResult(data)
    } catch (e) {
      setError(e.message || 'Network error. Check your connection.')
    } finally {
      setLoading(false)
    }
  }

  function handleKeyPress(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleTriage()
    }
  }

  const levelStyles = {
    emergency: 'bg-red-600 text-white border-red-700',
    urgent: 'bg-amber-500 text-black border-amber-600', 
    self_care: 'bg-green-600 text-white border-green-700'
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900">Online Medics</h1>
          <p className="text-sm text-gray-600 mt-1">AI-powered symptom triage for Nigeria. Not a substitute for professional medical care.</p>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label htmlFor="symptoms" className="block text-sm font-medium text-gray-700 mb-2">
              Describe your symptoms
            </label>
            <textarea
              id="symptoms"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="e.g. fever and stiff neck for 2 days, or sharp chest pain when breathing"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              rows={4}
              disabled={loading}
            />
          </div>

          <button
            onClick={handleTriage}
            disabled={loading || !text.trim()}
            className="w-full bg-blue-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Analyzing...' : 'Check Symptoms'}
          </button>

          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800 font-medium">Error</p>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
          )}

          {result && (
            <div className="space-y-3">
              <div className={`p-4 rounded-lg border-2 ${levelStyles[result.triage_level] || 'bg-gray-600 text-white'}`}>
                <div className="flex items-center justify-between">
                  <p className="text-lg font-bold uppercase tracking-wide">
                    {result.triage_level.replace('_', ' ')}
                  </p>
                  <span className="text-xs opacity-75">v0.1</span>
                </div>
                <p className="mt-2 text-sm leading-relaxed">{result.advice}</p>
              </div>

              {result.sources && result.sources.length > 0 && (
                <div className="text-xs text-gray-600">
                  <span className="font-medium">Sources: </span>
                  {result.sources.join(', ')}
                </div>
              )}

              <div className="p-3 bg-gray-100 rounded-lg">
                <p className="text-xs text-gray-700">
                  <span className="font-semibold">Disclaimer: </span>
                  {result.disclaimer}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-xl">
          <p className="text-xs text-gray-500 text-center">
            Emergency in Nigeria: Call 112 or go to nearest hospital immediately
          </p>
        </div>
      </div>
    </div>
  )
}
