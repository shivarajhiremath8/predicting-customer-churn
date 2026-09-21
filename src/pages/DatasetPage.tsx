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
      
      <div className="flex flex-col mb-12">
        <h1 className="text-4xl font-serif italic text-gray-900 mb-3 tracking-tight">Dataset Access</h1>
        <p className="text-gray-500 text-lg mb-8 max-w-2xl">Download the historical training data to review our model's foundations, or grab the evaluation batch to test the prediction engine.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gray-900 rounded-xl p-6 border border-gray-900 text-white flex flex-col items-start justify-between shadow-sm">
            <div className="mb-6">
              <h3 className="text-lg font-serif mb-1">Historical Training Dataset</h3>
              <p className="text-sm text-gray-400">7,043 records with Churn labels included.</p>
            </div>
            <a 
              href="/dataset.csv" 
              download="Telco_Training_Dataset.csv"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white text-gray-900 font-medium text-sm rounded-md transition-colors hover:bg-gray-100 w-full"
            >
              <Download className="w-4 h-4" />
              Download Training Data (CSV)
            </a>
          </div>

          <div className="bg-white rounded-xl p-6 border border-gray-200 flex flex-col items-start justify-between shadow-sm">
            <div className="mb-6">
              <h3 className="text-lg font-serif text-gray-900 mb-1">Unlabeled Evaluation Batch</h3>
              <p className="text-sm text-gray-500">100 anonymized records for testing batch prediction.</p>
            </div>
            <a 
              href="/evaluation_dataset.csv" 
              download="Telco_Evaluation_Batch.csv"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gray-50 text-gray-900 border border-gray-200 font-medium text-sm rounded-md transition-colors hover:bg-gray-100 w-full"
            >
              <Download className="w-4 h-4" />
              Download Test Batch (CSV)
            </a>
          </div>
        </div>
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
