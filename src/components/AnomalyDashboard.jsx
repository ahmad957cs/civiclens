import { AlertTriangle, TrendingUp, TrendingDown, AlertCircle, ChevronRight } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

const severityConfig = {
  high: {
    bg: "bg-red-500/10",
    border: "border-red-500/30",
    badge: "bg-red-500/20 text-red-300",
    icon: "text-red-400",
  },
  medium: {
    bg: "bg-yellow-500/10",
    border: "border-yellow-500/30",
    badge: "bg-yellow-500/20 text-yellow-300",
    icon: "text-yellow-400",
  },
  low: {
    bg: "bg-blue-500/10",
    border: "border-blue-500/30",
    badge: "bg-blue-500/20 text-blue-300",
    icon: "text-blue-400",
  },
};

const AnomalyDashboard = ({ documentData, onAskAnomaly }) => {
  if (!documentData) return null;

  const anomalies = documentData.anomalies || [];
  const sectors = documentData.sectors || [];

  const chartData = sectors.slice(0, 6).map((s) => ({
    name: s.name?.length > 10 ? s.name.substring(0, 10) + "..." : s.name,
    value: s.percentage || 0,
  }));

  const COLORS = ["#3b82f6", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

  return (
    <div className="space-y-6">
      {/* Chart */}
      {chartData.length > 0 && (
        <div className="bg-gray-900/80 border border-gray-700 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-blue-400" />
            <h3 className="text-white font-semibold">Budget Distribution</h3>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
              <XAxis
                dataKey="name"
                tick={{ fill: "#9ca3af", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "#9ca3af", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#1f2937",
                  border: "1px solid #374151",
                  borderRadius: "8px",
                  color: "#fff",
                }}
                formatter={(value) => [`${value}%`, "Allocation"]}
              />
              <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Anomalies */}
      <div className="bg-gray-900/80 border border-gray-700 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="w-5 h-5 text-red-400" />
          <h3 className="text-white font-semibold">
            Anomalies Detected
          </h3>
          <span className="ml-auto bg-red-500/20 text-red-300 text-xs px-2 py-1 rounded-full">
            {anomalies.length} found
          </span>
        </div>

        {anomalies.length === 0 ? (
          <div className="text-center py-8">
            <AlertCircle className="w-10 h-10 text-gray-600 mx-auto mb-2" />
            <p className="text-gray-400 text-sm">No anomalies detected</p>
          </div>
        ) : (
          <div className="space-y-3">
            {anomalies.map((anomaly, i) => {
              const config = severityConfig[anomaly.severity] || severityConfig.medium;
              return (
                <div
                  key={i}
                  className={`rounded-xl border p-4 ${config.bg} ${config.border}`}
                >
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className={`w-4 h-4 ${config.icon} flex-shrink-0`} />
                      <span className="text-white text-sm font-medium">
                        {anomaly.title}
                      </span>
                    </div>
                    <span className={`text-xs px-2 py-0.5 rounded-full flex-shrink-0 ${config.badge}`}>
                      {anomaly.severity}
                    </span>
                  </div>
                  <p className="text-gray-400 text-xs mb-3 ml-6 leading-relaxed">
                    {anomaly.description}
                  </p>
                  {anomaly.amount && (
                    <p className="text-xs text-gray-500 ml-6 mb-3">
                      Amount: <span className="text-white">{anomaly.amount}</span>
                    </p>
                  )}
                  <button
                    onClick={() => onAskAnomaly(anomaly.title)}
                    className="ml-6 flex items-center gap-1 text-xs text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    Ask about this <ChevronRight className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AnomalyDashboard;