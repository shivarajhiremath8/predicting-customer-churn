import { useLocation, Link, Navigate } from 'react-router-dom'
import { ArrowLeft, Copy, AlertTriangle, CheckCircle, ChevronRight, DollarSign } from 'lucide-react'
import { cn } from '../utils/cn'

export default function ResultPage() {
  const location = useLocation()
  
  if (!location.state || !location.state.result) {
    return <Navigate to="/assess" replace />
  }

  const { result, customerProfile } = location.state
  const { 
    risk_score, 
    risk_level, 
    top_drivers, 
    protective_factors,
    monthly_charges,
    estimated_monthly_revenue_exposure,
    retention_considerations,
    executive_summary 
  } = result

  const isHighRisk = risk_level === 'High'
  const isMediumRisk = risk_level === 'Medium'

  const scoreColor = isHighRisk ? 'text-red-700' : isMediumRisk ? 'text-orange-600' : 'text-green-700'
  const bgBadge = isHighRisk ? 'bg-red-50 text-red-700 border-red-200' : isMediumRisk ? 'bg-orange-50 text-orange-700 border-orange-200' : 'bg-green-50 text-green-700 border-green-200'

  const handleCopy = () => {
    navigator.clipboard.writeText(executive_summary)
    alert("Summary copied to clipboard.")
  }

  return (
    <div className="max-w-5xl mx-auto pb-24 animate-in fade-in duration-500 font-sans">
      
      <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-200">
        <Link to="/assess" className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Assessment
        </Link>
        <button onClick={handleCopy} className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors bg-gray-50 border border-gray-200 px-4 py-2 rounded-md hover:bg-gray-100">
          <Copy className="w-4 h-4" /> Copy Executive Summary
        </button>
      </div>

      <div className="mb-10 text-center">
        <h1 className="text-4xl md:text-5xl font-serif italic text-gray-900 mb-4">Assessment Result</h1>
        <div className="flex justify-center mb-2">
          <span className={cn("px-4 py-1.5 rounded-full text-sm font-semibold uppercase border tracking-wider", bgBadge)}>
            {risk_level} RISK
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
        
        {/* Left Column: Core Score */}
        <div className="lg:col-span-5 flex flex-col gap-8">
          
          <div className="bg-white border border-gray-200 rounded-xl p-8 flex flex-col items-center justify-center shadow-sm relative overflow-hidden">
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-widest mb-6">Churn Probability</h2>
            <div className="relative flex items-center justify-center mb-4">
              <svg className="w-48 h-48 transform -rotate-90">
                <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-gray-100" />
                <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray="552.92" strokeDashoffset={552.92 - (552.92 * risk_score) / 100} className={scoreColor} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className={cn("text-6xl font-medium tracking-tighter", scoreColor)}>{risk_score}%</span>
              </div>
            </div>
            <p className="text-sm text-gray-500 text-center max-w-[250px]">
              Estimated risk of cancellation based on historical data patterns.
            </p>
          </div>

          <div className="bg-white border border-gray-200 rounded-xl p-8 shadow-sm flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium text-gray-500 uppercase tracking-widest mb-1">Revenue Exposure</h2>
              <p className="text-xs text-gray-400">Based on ₹{monthly_charges.toFixed(2)} monthly charge</p>
            </div>
            <div className="text-3xl font-serif text-gray-900">
              ₹{estimated_monthly_revenue_exposure.toFixed(2)}
            </div>
          </div>

        </div>

        {/* Right Column: Drivers and Analysis */}
        <div className="lg:col-span-7 flex flex-col gap-8">
          
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-8 shadow-sm">
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-widest mb-4">Executive Summary</h2>
            <p className="text-base text-gray-800 leading-relaxed font-serif">
              {executive_summary}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center gap-2 mb-6 pb-2 border-b border-gray-100">
                <AlertTriangle className="w-5 h-5 text-gray-400" />
                <h2 className="text-sm font-medium text-gray-900">Risk Drivers</h2>
              </div>
              <div className="space-y-4">
                {top_drivers.map((driver: any, i: number) => (
                  <div key={i} className="flex gap-4 items-start">
                    <div className="w-6 h-6 rounded-full bg-gray-50 border border-gray-200 text-xs font-medium text-gray-500 flex items-center justify-center shrink-0 mt-0.5">
                      {i+1}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">{driver.factor}</div>
                      <div className="text-xs text-gray-500 mt-1">{driver.impact}</div>
                    </div>
                  </div>
                ))}
                {top_drivers.length === 0 && <p className="text-sm text-gray-500">No major risk drivers identified.</p>}
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center gap-2 mb-6 pb-2 border-b border-gray-100">
                <CheckCircle className="w-5 h-5 text-gray-400" />
                <h2 className="text-sm font-medium text-gray-900">Protective Signals</h2>
              </div>
              <div className="space-y-4">
                {protective_factors.map((factor: any, i: number) => (
                  <div key={i} className="flex gap-3 items-start">
                    <div className="w-6 h-6 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle className="w-5 h-5 text-gray-300" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">{factor.factor}</div>
                      <div className="text-xs text-gray-500 mt-1">{factor.impact}</div>
                    </div>
                  </div>
                ))}
                {protective_factors.length === 0 && <p className="text-sm text-gray-500">No major protective signals identified.</p>}
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Retention Considerations */}
      <div className="bg-white rounded-xl p-8 border border-gray-200 shadow-sm mb-8">
        <h2 className="text-sm font-medium text-gray-500 uppercase tracking-widest mb-6 border-b border-gray-100 pb-4">Recommended Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-6">
          {retention_considerations.map((rec: string, i: number) => (
            <div key={i} className="flex items-start gap-3">
              <ChevronRight className="w-5 h-5 text-gray-300 shrink-0 mt-0.5" />
              <span className="text-sm text-gray-800 leading-relaxed">{rec}</span>
            </div>
          ))}
        </div>
      </div>

    </div>
  )
}
