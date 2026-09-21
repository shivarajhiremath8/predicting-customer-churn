import metadata from '../ml/model_metadata.json'
import { Database, Activity, CheckCircle, BrainCircuit, LineChart, FileOutput, ArrowDown } from 'lucide-react'

export default function MethodologyPage() {
  
  const { metrics, dataset_size, features_count, model_selected } = metadata

  const Step = ({ icon: Icon, title, desc }: any) => (
    <div className="flex flex-col items-center text-center max-w-[200px] z-10">
      <div className="w-12 h-12 rounded-xl bg-white border border-gray-200 shadow-sm flex items-center justify-center mb-3">
        <Icon className="w-5 h-5 text-gray-600" />
      </div>
      <h3 className="text-sm font-medium text-gray-900 mb-1">{title}</h3>
      <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
    </div>
  )

  const Metric = ({ label, value }: any) => (
    <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm text-center">
      <div className="text-2xl font-semibold text-gray-900 mb-1">{value}</div>
      <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">{label}</div>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto pb-20 animate-in fade-in duration-500 font-sans">
      <div className="mb-12 pb-6 border-b border-gray-100">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900 mb-2">Methodology</h1>
        <p className="text-gray-500 text-sm">How RetainAI transforms raw customer data into actionable retention intelligence.</p>
      </div>

      <section className="mb-16">
        <h2 className="text-sm font-semibold text-gray-900 mb-6">Prediction Workflow</h2>
        
        <div className="relative flex flex-col items-center gap-6 bg-gray-50 rounded-2xl p-8 border border-gray-100">
          
          <Step icon={Database} title="Raw Data" desc={`Historical telecom dataset with ${dataset_size.toLocaleString()} customer records.`} />
          <ArrowDown className="w-5 h-5 text-gray-300" />
          
          <Step icon={Activity} title="Feature Engineering" desc={`Cleaning data and processing ${features_count} distinct predictive signals.`} />
          <ArrowDown className="w-5 h-5 text-gray-300" />
          
          <Step icon={BrainCircuit} title="Machine Learning" desc={`Training and selecting a ${model_selected} model for interpretability.`} />
          <ArrowDown className="w-5 h-5 text-gray-300" />
          
          <Step icon={LineChart} title="Risk Probability" desc="Generating a 0-100% estimated probability of churn." />
          <ArrowDown className="w-5 h-5 text-gray-300" />
          
          <Step icon={CheckCircle} title="Decision Support" desc="Translating model weights into business recommendations." />
          
        </div>
      </section>

      <section className="mb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-sm font-semibold text-gray-900">Model Evaluation</h2>
          <span className="text-xs font-medium px-3 py-1 bg-gray-100 text-gray-600 rounded-full">Evaluated on held-out test data</span>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          <Metric label="Accuracy" value={(metrics.accuracy * 100).toFixed(1) + '%'} />
          <Metric label="Precision" value={(metrics.precision * 100).toFixed(1) + '%'} />
          <Metric label="Recall" value={(metrics.recall * 100).toFixed(1) + '%'} />
          <Metric label="F1 Score" value={(metrics.f1 * 100).toFixed(1) + '%'} />
          <Metric label="ROC-AUC" value={(metrics.roc_auc * 100).toFixed(1) + '%'} />
        </div>

        <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm flex flex-col md:flex-row gap-8 items-center">
          <div className="flex-1">
            <h3 className="text-sm font-medium text-gray-900 mb-2">Confusion Matrix</h3>
            <p className="text-sm text-gray-500 mb-4">
              Shows the model's performance on the 20% test split. True Negatives (retained) and True Positives (churned) indicate correct predictions.
            </p>
          </div>
          <div className="shrink-0 bg-gray-50 rounded-lg p-4 border border-gray-200 font-mono text-sm">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div></div>
              <div className="font-medium text-xs text-gray-500">Pred Retain</div>
              <div className="font-medium text-xs text-gray-500">Pred Churn</div>
              
              <div className="font-medium text-xs text-gray-500 text-right pr-2">Actual Retain</div>
              <div className="bg-white border border-gray-200 rounded py-2 text-green-700">{metrics.confusion_matrix[0][0]}</div>
              <div className="bg-white border border-gray-200 rounded py-2">{metrics.confusion_matrix[0][1]}</div>
              
              <div className="font-medium text-xs text-gray-500 text-right pr-2">Actual Churn</div>
              <div className="bg-white border border-gray-200 rounded py-2">{metrics.confusion_matrix[1][0]}</div>
              <div className="bg-white border border-gray-200 rounded py-2 text-red-700">{metrics.confusion_matrix[1][1]}</div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Responsible AI & Limitations</h2>
        <div className="bg-white rounded-xl p-6 sm:p-8 border border-gray-200 shadow-sm text-sm text-gray-600 space-y-4 leading-relaxed">
          <p>
            <strong className="text-gray-900">Decision Support, Not Certainty:</strong> This system provides a model-estimated churn probability, not a guaranteed outcome. The predictions are designed to assist human judgment, not replace it.
          </p>
          <p>
            <strong className="text-gray-900">Dataset Context:</strong> The model is trained on a publicly available, anonymized telecom dataset. Performance and feature importance will vary if applied to a different business context or industry.
          </p>
          <p>
            <strong className="text-gray-900">Correlation vs. Causation:</strong> The risk drivers identified by the model indicate historical correlation with churn. They do not necessarily prove that changing the factor will causally prevent churn.
          </p>
        </div>
      </section>

    </div>
  )
}
