import { Link } from 'react-router-dom'
import { ArrowRight, BarChart2, Shield, Search } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-white text-gray-900 font-sans">
      
      {/* Hero Section */}
      <section className="py-24 sm:py-32 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-in fade-in duration-700">
        <h1 className="text-4xl sm:text-5xl lg:text-7xl font-serif italic text-gray-900 mb-8 tracking-tight">
          Predict customer churn <br className="hidden sm:block"/> with precision.
        </h1>
        <p className="max-w-2xl mx-auto text-lg text-gray-500 mb-12 leading-relaxed">
          A predictive analytics tool that evaluates customer data against historical patterns to calculate retention probability and highlight contributing factors.
        </p>
        
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <Link to="/assess" className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gray-900 text-white font-medium rounded-md transition-colors hover:bg-gray-800">
            Start Assessment
          </Link>
          <Link to="/insights" className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-white text-gray-700 font-medium rounded-md border border-gray-200 transition-colors hover:bg-gray-50">
            View Analytics
          </Link>
        </div>
      </section>



      {/* Features Section */}
      <section className="py-24 bg-gray-50 border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 lg:gap-16">
            
            <div>
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-white border border-gray-200 mb-5 shadow-sm">
                <Search className="w-5 h-5 text-gray-600" />
              </div>
              <h3 className="text-base font-semibold text-gray-900 mb-2">Driver Analysis</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Understand the specific variables contributing to an account's risk score, separated into primary drivers and protective signals.
              </p>
            </div>

            <div>
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-white border border-gray-200 mb-5 shadow-sm">
                <BarChart2 className="w-5 h-5 text-gray-600" />
              </div>
              <h3 className="text-base font-semibold text-gray-900 mb-2">Batch Processing</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                Evaluate single profiles manually or process entire datasets instantly using the structured CSV bulk assessment tool.
              </p>
            </div>

            <div>
              <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-white border border-gray-200 mb-5 shadow-sm">
                <Shield className="w-5 h-5 text-gray-600" />
              </div>
              <h3 className="text-base font-semibold text-gray-900 mb-2">Data Privacy</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                All models execute completely on the edge. Client data is evaluated immediately without persistent storage or external logging.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-24 max-w-3xl mx-auto text-center px-4">
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">Evaluate your data.</h2>
        <p className="text-gray-500 mb-8">
          Begin by running a single assessment or uploading a dataset.
        </p>
        <Link to="/assess" className="inline-flex items-center gap-2 text-sm font-medium text-gray-900 hover:text-gray-600 transition-colors">
          Proceed to tool <ArrowRight className="w-4 h-4" />
        </Link>
      </section>

    </div>
  )
}
