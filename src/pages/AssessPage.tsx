import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Loader2, Play, Upload, FileDown, AlertCircle } from 'lucide-react'
import { cn } from '../utils/cn'
import Papa from 'papaparse'

const defaultState = {
  gender: 'Female',
  SeniorCitizen: '0',
  Partner: 'No',
  Dependents: 'No',
  tenure: 1,
  PhoneService: 'No',
  MultipleLines: 'No phone service',
  InternetService: 'DSL',
  OnlineSecurity: 'No',
  OnlineBackup: 'Yes',
  DeviceProtection: 'No',
  TechSupport: 'No',
  StreamingTV: 'No',
  StreamingMovies: 'No',
  Contract: 'Month-to-month',
  PaperlessBilling: 'Yes',
  PaymentMethod: 'Electronic check',
  MonthlyCharges: 29.85,
  TotalCharges: 29.85
}

export default function AssessPage() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<'single' | 'batch'>('single')
  
  // Single Assessment State
  const [formData, setFormData] = useState(defaultState)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Batch Assessment State
  const [batchLoading, setBatchLoading] = useState(false)
  const [batchError, setBatchError] = useState('')
  const [batchSuccess, setBatchSuccess] = useState('')
  const [batchResults, setBatchResults] = useState<any[] | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const updateField = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleDemo = (type: 'high' | 'medium' | 'low') => {
    if (type === 'high') {
      setFormData({
        gender: 'Female', SeniorCitizen: '1', Partner: 'No', Dependents: 'No',
        tenure: 2, PhoneService: 'Yes', MultipleLines: 'No', InternetService: 'Fiber optic',
        OnlineSecurity: 'No', OnlineBackup: 'No', DeviceProtection: 'No', TechSupport: 'No',
        StreamingTV: 'Yes', StreamingMovies: 'Yes', Contract: 'Month-to-month',
        PaperlessBilling: 'Yes', PaymentMethod: 'Electronic check',
        MonthlyCharges: 85.50, TotalCharges: 171.00
      })
    } else if (type === 'medium') {
      setFormData({
        gender: 'Male', SeniorCitizen: '0', Partner: 'Yes', Dependents: 'Yes',
        tenure: 24, PhoneService: 'Yes', MultipleLines: 'Yes', InternetService: 'DSL',
        OnlineSecurity: 'Yes', OnlineBackup: 'Yes', DeviceProtection: 'No', TechSupport: 'Yes',
        StreamingTV: 'No', StreamingMovies: 'No', Contract: 'One year',
        PaperlessBilling: 'Yes', PaymentMethod: 'Credit card (automatic)',
        MonthlyCharges: 65.00, TotalCharges: 1560.00
      })
    } else {
      setFormData({
        gender: 'Male', SeniorCitizen: '0', Partner: 'Yes', Dependents: 'Yes',
        tenure: 72, PhoneService: 'Yes', MultipleLines: 'Yes', InternetService: 'No',
        OnlineSecurity: 'No internet service', OnlineBackup: 'No internet service', 
        DeviceProtection: 'No internet service', TechSupport: 'No internet service',
        StreamingTV: 'No internet service', StreamingMovies: 'No internet service', 
        Contract: 'Two year', PaperlessBilling: 'No', PaymentMethod: 'Bank transfer (automatic)',
        MonthlyCharges: 25.00, TotalCharges: 1800.00
      })
    }
  }

  const handleSubmit = async () => {
    setLoading(true)
    setError('')
    try {
      await new Promise(r => setTimeout(r, 600))
      const API_URL = import.meta.env.VITE_API_URL || ''
      let result;
      try {
        const res = await fetch(`${API_URL}/api/predict`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        })
        if (!res.ok) throw new Error('API Error')
        result = await res.json()
      } catch (apiErr) {
        const { calculatePrediction } = await import('../utils/predictLogic');
        result = calculatePrediction(formData);
      }
      navigate('/result', { state: { result, customerProfile: formData } })
    } catch (err) {
      setError('An error occurred during assessment. Please check inputs and try again.')
      setLoading(false)
    }
  }

  const handleBatchUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    setBatchLoading(true)
    setBatchError('')
    setBatchSuccess('')
    setBatchResults(null)

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        try {
          const { calculatePrediction } = await import('../utils/predictLogic');
          const data = results.data as any[];
          
          if (data.length === 0) throw new Error("The uploaded CSV is empty.");
          
          // Process predictions
          const processedData = data.map(row => {
            try {
              const res = calculatePrediction(row);
              return {
                ...row,
                Predicted_Churn_Probability: `${res.risk_score}%`,
                Predicted_Risk_Level: res.risk_level,
                Primary_Risk_Driver: res.top_drivers.length > 0 ? res.top_drivers[0].factor : 'None'
              };
            } catch (err) {
              return { ...row, Predicted_Risk_Level: 'Error parsing row' };
            }
          });

          // Unparse to CSV
          const csv = Papa.unparse(processedData);
          const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
          const url = URL.createObjectURL(blob);
          
          // Trigger download
          const link = document.createElement('a');
          link.href = url;
          link.setAttribute('download', `Predictions_${file.name}`);
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);

          setBatchResults(processedData)
          setBatchSuccess(`Successfully processed and downloaded predictions for ${data.length} records.`)
        } catch (err: any) {
          setBatchError(err.message || 'Failed to process the dataset. Ensure it matches the expected Telco Churn CSV format.')
        } finally {
          setBatchLoading(false)
          if (fileInputRef.current) fileInputRef.current.value = ''
        }
      },
      error: () => {
        setBatchError('Failed to read the CSV file. Please check the file encoding.')
        setBatchLoading(false)
      }
    })
  }

  const SelectionGroup = ({ label, field, options }: any) => (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-900">{label}</label>
      <div className="flex flex-wrap gap-2">
        {options.map((opt: string) => (
          <button
            key={opt}
            type="button"
            onClick={() => updateField(field, opt)}
            className={cn(
              "px-4 py-2 rounded-md text-sm font-medium transition-all border",
              formData[field as keyof typeof formData] === opt 
                ? "bg-gray-900 text-white border-gray-900 shadow-sm"
                : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
            )}
          >
            {opt === '0' ? 'No' : opt === '1' ? 'Yes' : opt}
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto pb-20 animate-in fade-in duration-500 font-sans">
      
      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900 mb-2">Customer Assessment</h1>
        <p className="text-gray-500">Evaluate churn risk for a single customer or batch process a dataset.</p>
      </div>

      <div className="flex border-b border-gray-200 mb-8">
        <button 
          onClick={() => setActiveTab('single')}
          className={cn("px-6 py-3 text-sm font-medium border-b-2 transition-colors", activeTab === 'single' ? "border-gray-900 text-gray-900" : "border-transparent text-gray-500 hover:text-gray-700")}
        >
          Single Profile
        </button>
        <button 
          onClick={() => setActiveTab('batch')}
          className={cn("px-6 py-3 text-sm font-medium border-b-2 transition-colors", activeTab === 'batch' ? "border-gray-900 text-gray-900" : "border-transparent text-gray-500 hover:text-gray-700")}
        >
          Batch Processing (CSV)
        </button>
      </div>

      {activeTab === 'single' ? (
        <>
          <div className="mb-6 flex flex-wrap gap-2">
            <span className="text-sm font-medium text-gray-500 flex items-center mr-2">Demo Profiles:</span>
            <button onClick={()=>handleDemo('high')} className="text-xs font-medium px-3 py-1.5 rounded bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors">High Risk</button>
            <button onClick={()=>handleDemo('medium')} className="text-xs font-medium px-3 py-1.5 rounded bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors">Medium Risk</button>
            <button onClick={()=>handleDemo('low')} className="text-xs font-medium px-3 py-1.5 rounded bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors">Low Risk</button>
          </div>

          <div className="space-y-12 bg-white p-6 sm:p-10 rounded-xl border border-gray-200 shadow-sm">
            
            {/* Section 1 */}
            <section>
              <h2 className="text-lg font-semibold text-gray-900 mb-6 border-b border-gray-100 pb-2">Profile & Demographics</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SelectionGroup label="Gender" field="gender" options={['Female', 'Male']} />
                <SelectionGroup label="Senior Citizen" field="SeniorCitizen" options={['0', '1']} />
                <SelectionGroup label="Partner" field="Partner" options={['Yes', 'No']} />
                <SelectionGroup label="Dependents" field="Dependents" options={['Yes', 'No']} />
                
                <div className="col-span-1 md:col-span-2 space-y-2 mt-2">
                  <div className="flex justify-between">
                    <label className="text-sm font-medium text-gray-900">Tenure (months)</label>
                    <span className="text-sm font-semibold text-gray-900">{formData.tenure}</span>
                  </div>
                  <input 
                    type="range" min="0" max="72" 
                    value={formData.tenure} 
                    onChange={(e) => updateField('tenure', parseInt(e.target.value))}
                    className="w-full accent-gray-900"
                  />
                </div>
              </div>
            </section>

            {/* Section 2 */}
            <section>
              <h2 className="text-lg font-semibold text-gray-900 mb-6 border-b border-gray-100 pb-2">Services & Features</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SelectionGroup label="Phone Service" field="PhoneService" options={['Yes', 'No']} />
                <SelectionGroup label="Multiple Lines" field="MultipleLines" options={['Yes', 'No', 'No phone service']} />
                <SelectionGroup label="Internet Service" field="InternetService" options={['DSL', 'Fiber optic', 'No']} />
                <SelectionGroup label="Online Security" field="OnlineSecurity" options={['Yes', 'No', 'No internet service']} />
                <SelectionGroup label="Online Backup" field="OnlineBackup" options={['Yes', 'No', 'No internet service']} />
                <SelectionGroup label="Device Protection" field="DeviceProtection" options={['Yes', 'No', 'No internet service']} />
                <SelectionGroup label="Tech Support" field="TechSupport" options={['Yes', 'No', 'No internet service']} />
                <SelectionGroup label="Streaming TV" field="StreamingTV" options={['Yes', 'No', 'No internet service']} />
                <SelectionGroup label="Streaming Movies" field="StreamingMovies" options={['Yes', 'No', 'No internet service']} />
              </div>
            </section>

            {/* Section 3 */}
            <section>
              <h2 className="text-lg font-semibold text-gray-900 mb-6 border-b border-gray-100 pb-2">Billing & Contract</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="col-span-1 md:col-span-2">
                  <SelectionGroup label="Contract" field="Contract" options={['Month-to-month', 'One year', 'Two year']} />
                </div>
                <SelectionGroup label="Paperless Billing" field="PaperlessBilling" options={['Yes', 'No']} />
                <SelectionGroup label="Payment Method" field="PaymentMethod" options={['Electronic check', 'Mailed check', 'Bank transfer (automatic)', 'Credit card (automatic)']} />
                
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-900">Monthly Charges (₹)</label>
                  <input 
                    type="number" step="0.01"
                    value={formData.MonthlyCharges} 
                    onChange={(e) => updateField('MonthlyCharges', parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2.5 rounded-md border border-gray-200 focus:ring-1 focus:ring-gray-900 focus:border-gray-900 outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-900">Total Charges (₹)</label>
                  <input 
                    type="number" step="0.01"
                    value={formData.TotalCharges} 
                    onChange={(e) => updateField('TotalCharges', parseFloat(e.target.value) || 0)}
                    className="w-full px-4 py-2.5 rounded-md border border-gray-200 focus:ring-1 focus:ring-gray-900 focus:border-gray-900 outline-none transition-all"
                  />
                </div>
              </div>
            </section>

          </div>

          {error && (
            <div className="mt-6 p-4 bg-red-50 text-red-700 text-sm rounded-md border border-red-100 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" /> {error}
            </div>
          )}

          <div className="mt-8 flex justify-end">
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="px-6 py-3 bg-gray-900 hover:bg-gray-800 text-white font-medium rounded-md transition-all flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing
                </>
              ) : (
                <>Run Assessment <ArrowRight className="w-4 h-4" /></>
              )}
            </button>
          </div>
        </>
      ) : (
        batchResults ? (
          <div className="bg-white p-8 rounded-xl border border-gray-200 shadow-sm animate-in fade-in zoom-in-95 duration-300">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 pb-6 border-b border-gray-100 gap-4">
              <div>
                <h2 className="text-2xl font-serif text-gray-900 mb-1">Batch Processing Complete</h2>
                <p className="text-gray-500 text-sm">Successfully analyzed {batchResults.length.toLocaleString()} records.</p>
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={() => setBatchResults(null)}
                  className="px-4 py-2 bg-gray-50 text-gray-700 font-medium text-sm rounded-md border border-gray-200 hover:bg-gray-100 transition-colors"
                >
                  Upload New File
                </button>
                <button 
                  onClick={() => {
                    const csv = Papa.unparse(batchResults);
                    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.setAttribute('download', `Predictions_Batch.csv`);
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  className="px-4 py-2 bg-gray-900 text-white font-medium text-sm rounded-md hover:bg-gray-800 transition-colors flex items-center gap-2"
                >
                  <FileDown className="w-4 h-4" /> Download Predictions
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
                <div className="text-xs font-medium text-gray-500 uppercase tracking-widest mb-2">High Risk Accounts</div>
                <div className="text-3xl font-serif text-red-700">{batchResults.filter(r => r.Predicted_Risk_Level === 'High').length.toLocaleString()}</div>
              </div>
              <div className="p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
                <div className="text-xs font-medium text-gray-500 uppercase tracking-widest mb-2">Medium Risk Accounts</div>
                <div className="text-3xl font-serif text-orange-600">{batchResults.filter(r => r.Predicted_Risk_Level === 'Medium').length.toLocaleString()}</div>
              </div>
              <div className="p-6 bg-white rounded-xl border border-gray-200 shadow-sm">
                <div className="text-xs font-medium text-gray-500 uppercase tracking-widest mb-2">Stable Accounts</div>
                <div className="text-3xl font-serif text-green-700">{batchResults.filter(r => r.Predicted_Risk_Level === 'Low').length.toLocaleString()}</div>
              </div>
            </div>

            <h3 className="text-sm font-semibold text-gray-900 mb-4">Preview (First 5 records)</h3>
            <div className="overflow-x-auto rounded-lg border border-gray-200 mb-4">
              <table className="w-full text-left text-sm whitespace-nowrap">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 font-medium text-gray-500">Customer ID / Row</th>
                    <th className="px-4 py-3 font-medium text-gray-500">Predicted Risk</th>
                    <th className="px-4 py-3 font-medium text-gray-500">Probability</th>
                    <th className="px-4 py-3 font-medium text-gray-500">Primary Driver</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {batchResults.slice(0, 5).map((row, i) => (
                    <tr key={i} className="hover:bg-gray-50/50">
                      <td className="px-4 py-3 text-gray-900 font-mono text-xs">{row.customerID || `Row ${i+1}`}</td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          "px-2.5 py-1 rounded-full text-xs font-medium border",
                          row.Predicted_Risk_Level === 'High' ? "bg-red-50 text-red-700 border-red-200" :
                          row.Predicted_Risk_Level === 'Medium' ? "bg-orange-50 text-orange-700 border-orange-200" :
                          "bg-green-50 text-green-700 border-green-200"
                        )}>
                          {row.Predicted_Risk_Level}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-600">{row.Predicted_Churn_Probability}</td>
                      <td className="px-4 py-3 text-gray-500 text-xs truncate max-w-[250px]">{row.Primary_Risk_Driver}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white p-8 sm:p-12 rounded-xl border border-gray-200 shadow-sm text-center">
            <Upload className="w-12 h-12 text-gray-300 mx-auto mb-4" strokeWidth={1} />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Upload Dataset</h2>
            <p className="text-sm text-gray-500 mb-8 max-w-md mx-auto">
              Upload a standard CSV file with customer records. The system will process each row and return a downloadable CSV with predicted churn probability and risk drivers appended.
            </p>
            
            <input 
              type="file" 
              accept=".csv" 
              className="hidden" 
              ref={fileInputRef}
              onChange={handleBatchUpload}
            />
            
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={batchLoading}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-gray-900 hover:bg-gray-800 text-white font-medium rounded-md transition-colors disabled:opacity-70"
            >
              {batchLoading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Processing dataset...</>
              ) : (
                <><FileDown className="w-4 h-4" /> Select CSV File</>
              )}
            </button>
  
            {batchError && (
              <div className="mt-6 p-4 bg-red-50 text-red-700 text-sm rounded-md border border-red-100 max-w-lg mx-auto text-left flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" /> {batchError}
              </div>
            )}
            
            <div className="mt-12 text-left bg-gray-50 p-6 rounded-lg border border-gray-100">
              <h3 className="text-sm font-semibold text-gray-900 mb-2">Required CSV Format</h3>
              <p className="text-xs text-gray-500 mb-4">Your CSV must include columns matching the model's expected features (e.g., tenure, MonthlyCharges, InternetService). Check the <a href="/dataset" className="text-blue-600 hover:underline">Training Dataset</a> page for the exact schema.</p>
            </div>
          </div>
        )
      )}

    </div>
  )
}
