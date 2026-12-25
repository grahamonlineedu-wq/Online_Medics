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
    emergency: 'from-red-500 to-rose-600 text-white shadow-red-200',
    urgent: 'from-amber-400 to-orange-500 text-white shadow-amber-200', 
    self_care: 'from-emerald-500 to-teal-600 text-white shadow-emerald-200'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white/80 backdrop-blur-lg rounded-2xl shadow-2xl border border-white/20">
        <div className="p-8 text-center bg-gradient-to-r from-blue-600 to-cyan-500 rounded-t-2xl">
          <div className="flex items-center justify-center gap-3 mb-2">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center"[STRIPPED 31 bytes]"w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h1 className="text-3xl font-extrabold text-white">Online Medics</h1>
          </div>
          <p className="text-blue-100 text-sm">AI-powered symptom triage for Nigeria</p>
        </div>

        <div className="p-8 space-y-5">
          <div>
            <label htmlFor="symptoms" className="block text-sm font-semibold text-gray-700 mb-2">
              Describe your symptoms
            </label>
            <textarea
              id="symptoms"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="e.g. fever and stiff neck for 2 days, or sharp chest pain when breathing"
              className="w-full p-4 border-2 border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-200 focus:border-blue-500 resize-none transition bg-white/50"
              rows={4}
              disabled={loading}
            />
          </div>

          <button
            onClick={handleTriage}
            disabled={loading || !text.trim()}
            className="w-full bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-bold py-4 px-6 rounded-xl hover:from-blue-700 hover:to-cyan-600 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all shadow-lg shadow-blue-200 hover:shadow-xl hover:scale-[1.02] active:scale-[0.98]"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2"[STRIPPED 33 bytes]"animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                </svg>
                Analyzing with AI...
              </span>
            ) : 'Check Symptoms with AI'}
          </button>

          {error && (
            <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-lg">
              <p className="text-sm text-red-800 font-medium">Error</p>
              <p className="text-sm text-red-700 mt-1">{error}</p>
            </div>
          )}

          {result && (
            <div className="space-y-4 animate-in fade-in duration-500">
              <div className={`p-5 rounded-xl bg-gradient-to-br ${levelStyles[result.triage_level]} shadow-lg`}>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xl font-black uppercase tracking-wider">
                    {result.triage_level.replace('_', ' ')}
                  </p>
                  <span className="text-xs bg-white/20 px-2 py-1 rounded-full">AI v0.1</span>
                </div>
                <p className="text-sm leading-relaxed opacity-95">{result.advice}</p>
              </div>

              {result.sources && result.sources.length > 0 && (
                <div className="text-xs text-gray-600 bg-gray-50 p-3 rounded-lg">
                  <span className="font-semibold">Sources: </span>
                  {result.sources.join(', ')}
                </div>
              )}

              <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl">
                <p className="text-xs text-blue-900">
                  <span className="font-bold">Disclaimer: </span>
                  {result.disclaimer}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="px-8 py-5 bg-gradient-to-r from-gray-50 to-slate-50 border-t border-gray-100 rounded-b-2xl">
          <p className="text-xs text-gray-600 text-center font-medium">
            🚨 Emergency in Nigeria: Call <span className="text-red-600 font-bold">112</span> or go to nearest hospital immediately
          </p>
        </div>
      </div>
    </div>
  )
}
