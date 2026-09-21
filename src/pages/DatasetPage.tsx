import { useEffect, useState } from 'react';
import { Download, Database, Info } from 'lucide-react';

export default function DatasetPage() {
  const [dataPreview, setDataPreview] = useState<string[][]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/dataset.csv')
      .then(res => res.text())
      .then(text => {
        const lines = text.split('\n').filter(line => line.trim() !== '');
        if (lines.length > 0) {
          setHeaders(lines[0].split(','));
          // Take first 15 rows for preview
          const preview = lines.slice(1, 16).map(line => line.split(','));
          setDataPreview(preview);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-6xl mx-auto pb-20 animate-in fade-in duration-500 font-sans">
      
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10 pb-6 border-b border-gray-100">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-gray-900 mb-2">Training Dataset</h1>
          <p className="text-gray-500 text-sm">Explore the historical customer records used to train the RetainAI model.</p>
        </div>
        
        <a 
          href="/dataset.csv" 
          download="Telco_Customer_Churn.csv"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-gray-700 border border-gray-200 font-medium text-sm rounded-md transition-colors hover:bg-gray-50 shrink-0"
        >
          <Download className="w-4 h-4" />
          Download CSV
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col">
          <Database className="w-5 h-5 text-gray-400 mb-4" />
          <h3 className="text-sm font-semibold text-gray-900 mb-1">Dataset Origin</h3>
          <p className="text-sm text-gray-500 leading-relaxed">IBM Telco Customer Churn / Kaggle open dataset. Contains historical churn outcomes for 7,043 customers.</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col">
          <Info className="w-5 h-5 text-gray-400 mb-4" />
          <h3 className="text-sm font-semibold text-gray-900 mb-1">Structure</h3>
          <p className="text-sm text-gray-500 leading-relaxed">21 columns covering customer demographics, subscribed services, account information, and the binary Churn label.</p>
        </div>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex flex-col">
          <Database className="w-5 h-5 text-gray-400 mb-4" />
          <h3 className="text-sm font-semibold text-gray-900 mb-1">Pre-processing</h3>
          <p className="text-sm text-gray-500 leading-relaxed">Data was scaled and encoded prior to model training. See Methodology for detailed data science workflow.</p>
        </div>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
          <h2 className="text-sm font-semibold text-gray-900">Data Preview (First 15 rows)</h2>
        </div>
        
        <div className="overflow-x-auto">
          {loading ? (
            <div className="p-12 text-center text-gray-500 text-sm">Loading dataset preview...</div>
          ) : (
            <table className="w-full text-left text-sm whitespace-nowrap">
              <thead className="bg-gray-50">
                <tr>
                  {headers.map((header, i) => (
                    <th key={i} className="px-6 py-3 font-medium text-gray-500 border-b border-gray-200">
                      {header.replace(/\"/g, '')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {dataPreview.map((row, rowIndex) => (
                  <tr key={rowIndex} className="hover:bg-gray-50 transition-colors">
                    {row.map((cell, cellIndex) => (
                      <td key={cellIndex} className="px-6 py-3 text-gray-900">
                        {cell.replace(/\"/g, '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

    </div>
  )
}
