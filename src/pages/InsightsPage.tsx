import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts'
import insightsData from '../data/insights.json'
import { Users, AlertOctagon, TrendingUp, DollarSign, ArrowRight } from 'lucide-react'

export default function InsightsPage() {
  
  const contractData = Object.entries(insightsData.churn_by_contract).map(([name, val]) => ({
    name, churnRate: Number((val as number * 100).toFixed(1))
  }))

  const tenureData = Object.entries(insightsData.churn_by_tenure_group).map(([name, val]: [string, any]) => ({
    name: name.replace('m', ' mos'), churnRate: Number(((val[1]||0) * 100).toFixed(1))
  }))

  const internetData = Object.entries(insightsData.churn_by_internet).map(([name, val]) => ({
    name, churnRate: Number((val as number * 100).toFixed(1))
  }))

  const paymentData = Object.entries(insightsData.churn_by_payment).map(([name, val]) => ({
    name: name.replace(' (automatic)', ''), churnRate: Number((val as number * 100).toFixed(1))
  }))

  const chargesData = [
    { name: 'Retained', value: Number(insightsData.monthly_charges_avg_retain.toFixed(2)) },
    { name: 'Churned', value: Number(insightsData.monthly_charges_avg_churn.toFixed(2)) }
  ]

  const MetricCard = ({ title, value, icon: Icon, desc }: any) => (
    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm flex flex-col">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-sm font-medium text-gray-500">{title}</h3>
        <div className="p-2 bg-gray-50 rounded-md border border-gray-100"><Icon className="w-4 h-4 text-gray-600" /></div>
      </div>
      <div className="text-3xl font-semibold text-gray-900 mb-1">{value}</div>
      <p className="text-xs text-gray-500 mt-auto">{desc}</p>
    </div>
  )

  const ChartCard = ({ title, desc, children }: any) => (
    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm flex flex-col">
      <h3 className="text-sm font-semibold text-gray-900 mb-6">{title}</h3>
      <div className="flex-1 w-full min-h-[200px]">
        {children}
      </div>
      <p className="text-xs text-gray-500 mt-6 pt-4 border-t border-gray-100">{desc}</p>
    </div>
  )

  return (
    <div className="max-w-6xl mx-auto pb-20 animate-in fade-in duration-500 font-sans">
      <div className="mb-10 pb-6 border-b border-gray-100">
        <h1 className="text-3xl font-semibold tracking-tight text-gray-900 mb-2">Business Insights</h1>
        <p className="text-gray-500 text-sm">Dataset-level analytics and aggregate customer retention observations.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <MetricCard 
          title="Total Customers" 
          value={insightsData.total_customers.toLocaleString()} 
          icon={Users} 
          desc="Analyzed in historical dataset" 
        />
        <MetricCard 
          title="Overall Churn Rate" 
          value={`${(insightsData.churn_rate * 100).toFixed(1)}%`} 
          icon={TrendingUp} 
          desc="Observed historical average" 
        />
        <MetricCard 
          title="High-Risk Exposure" 
          value={`${(insightsData.churn_rate * insightsData.total_customers).toFixed(0)}`} 
          icon={AlertOctagon} 
          desc="Estimated churned accounts" 
        />
        <MetricCard 
          title="Avg Churned MRR" 
          value={`₹${insightsData.monthly_charges_avg_churn.toFixed(2)}`} 
          icon={DollarSign} 
          desc="Higher than retained average" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        
        <ChartCard 
          title="Churn Rate by Contract Type" 
          desc="Customers on month-to-month contracts show a substantially higher observed churn rate in this dataset than customers on longer-term commitments."
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={contractData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" tick={{fontSize: 12, fill: '#6b7280'}} axisLine={false} tickLine={false} />
              <YAxis tick={{fontSize: 12, fill: '#6b7280'}} axisLine={false} tickLine={false} tickFormatter={(v)=>`${v}%`} />
              <Tooltip cursor={{fill: '#f9fafb'}} contentStyle={{borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'}} />
              <Bar dataKey="churnRate" radius={[4, 4, 0, 0]} maxBarSize={60}>
                {contractData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.churnRate > 30 ? '#ef4444' : '#111827'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard 
          title="Churn Rate by Tenure" 
          desc="Early-stage customers (0-12 months) exhibit the highest risk, suggesting onboarding and early retention interventions are critical."
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={tenureData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" tick={{fontSize: 12, fill: '#6b7280'}} axisLine={false} tickLine={false} />
              <YAxis tick={{fontSize: 12, fill: '#6b7280'}} axisLine={false} tickLine={false} tickFormatter={(v)=>`${v}%`} />
              <Tooltip cursor={{fill: '#f9fafb'}} contentStyle={{borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'}} />
              <Bar dataKey="churnRate" radius={[4, 4, 0, 0]} maxBarSize={60}>
                {tenureData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.churnRate > 40 ? '#f59e0b' : '#111827'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard 
          title="Churn Rate by Internet Service" 
          desc="Fiber optic service is associated with elevated churn compared to DSL, indicating potential service reliability or pricing concerns."
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={internetData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="name" tick={{fontSize: 12, fill: '#6b7280'}} axisLine={false} tickLine={false} />
              <YAxis tick={{fontSize: 12, fill: '#6b7280'}} axisLine={false} tickLine={false} tickFormatter={(v)=>`${v}%`} />
              <Tooltip cursor={{fill: '#f9fafb'}} contentStyle={{borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'}} />
              <Bar dataKey="churnRate" radius={[4, 4, 0, 0]} maxBarSize={60} fill="#111827" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard 
          title="Average Monthly Charges" 
          desc="Historically churned customers generally had higher average monthly charges than retained customers (in ₹)."
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chargesData} margin={{ top: 10, right: 30, left: 30, bottom: 0 }} layout="vertical">
              <XAxis type="number" tick={{fontSize: 12, fill: '#6b7280'}} axisLine={false} tickLine={false} tickFormatter={(v)=>`₹${v}`} />
              <YAxis dataKey="name" type="category" tick={{fontSize: 12, fill: '#6b7280', fontWeight: 500}} axisLine={false} tickLine={false} width={80} />
              <Tooltip cursor={{fill: '#f9fafb'}} contentStyle={{borderRadius: '8px', border: '1px solid #e5e7eb', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'}} />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={40}>
                {chargesData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.name === 'Churned' ? '#ef4444' : '#10b981'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

      </div>

      {/* Customer Risk Segments */}
      <div className="mt-20 border-t border-gray-100 pt-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-serif italic text-gray-900 mb-3">Customer Risk Segments</h2>
          <p className="text-gray-500 text-sm max-w-xl mx-auto leading-relaxed">
            Strategic retention approaches based on probability and financial exposure.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="flex flex-col">
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
              <div className="w-2.5 h-2.5 rounded-full bg-red-600"></div>
              <h3 className="font-serif text-xl text-gray-900">High Risk</h3>
            </div>
            <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-4">Probability &gt; 66%</div>
            <p className="text-sm text-gray-500 leading-relaxed mb-6 flex-1">
              Prime candidates for immediate, high-touch retention offers. These accounts exhibit strong historical patterns of imminent cancellation and require immediate intervention.
            </p>
            <div className="text-xs font-medium text-gray-900 uppercase tracking-widest flex items-center gap-2">
              Action Required <ArrowRight className="w-3 h-3" />
            </div>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
              <div className="w-2.5 h-2.5 rounded-full bg-orange-500"></div>
              <h3 className="font-serif text-xl text-gray-900">Medium Risk</h3>
            </div>
            <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-4">Probability 34% - 66%</div>
            <p className="text-sm text-gray-500 leading-relaxed mb-6 flex-1">
              Accounts exhibiting mixed signals. Focus on targeted service check-ins, automated engagement campaigns, and resolving minor frictions to stabilize the relationship.
            </p>
            <div className="text-xs font-medium text-gray-900 uppercase tracking-widest flex items-center gap-2">
              Targeted Engagement <ArrowRight className="w-3 h-3" />
            </div>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
              <div className="w-2.5 h-2.5 rounded-full bg-green-600"></div>
              <h3 className="font-serif text-xl text-gray-900">Stable Base</h3>
            </div>
            <div className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-4">Probability &lt; 34%</div>
            <p className="text-sm text-gray-500 leading-relaxed mb-6 flex-1">
              Core predictable revenue stream showing high loyalty indicators. This is the ideal segment for upselling new services, cross-selling, and loyalty rewards.
            </p>
            <div className="text-xs font-medium text-gray-900 uppercase tracking-widest flex items-center gap-2">
              Upsell & Maintain <ArrowRight className="w-3 h-3" />
            </div>
          </div>

        </div>
      </div>

    </div>
  )
}
