import { FileText, TrendingUp, AlertTriangle, DollarSign } from "lucide-react";

const DocumentSummary = ({ documentData, language }) => {
  if (!documentData) return null;

  return (
    <div className="bg-gray-900/80 border border-gray-700 rounded-2xl p-5 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <FileText className="w-5 h-5 text-blue-400" />
        <h3 className="text-white font-semibold">Document Summary</h3>
        <span className="ml-auto text-xs text-gray-400 bg-gray-800 px-2 py-1 rounded-full">
          {documentData.year || "2024-25"}
        </span>
      </div>

      <h2 className="text-lg font-bold text-white mb-2">
        {documentData.title || "Government Document"}
      </h2>
      <p className="text-gray-400 text-sm mb-4 leading-relaxed">
        {documentData.summary}
      </p>

      {/* Key Stats Grid */}
      {documentData.keyStats?.length > 0 && (
        <div className="grid grid-cols-2 gap-3 mb-4">
          {documentData.keyStats.slice(0, 4).map((stat, i) => (
            <div
              key={i}
              className="bg-gray-800/60 rounded-xl p-3 border border-gray-700/50"
            >
              <p className="text-gray-400 text-xs mb-1">{stat.label}</p>
              <p className="text-white font-semibold text-sm">{stat.value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Sector Breakdown */}
      {documentData.sectors?.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-green-400" />
            <span className="text-white text-sm font-medium">
              Sector Breakdown
            </span>
          </div>
          <div className="space-y-2">
            {documentData.sectors.slice(0, 5).map((sector, i) => (
              <div key={i}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-300">{sector.name}</span>
                  <span className="text-gray-400">
                    {sector.amount} ({sector.percentage}%)
                  </span>
                </div>
                <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-500 rounded-full transition-all duration-700"
                    style={{ width: `${Math.min(sector.percentage, 100)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Anomaly Alert */}
      {documentData.anomalies?.length > 0 && (
        <div className="mt-4 bg-red-500/10 border border-red-500/30 rounded-xl p-3 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
          <p className="text-red-300 text-sm">
            <span className="font-semibold">{documentData.anomalies.length} anomalies detected</span>
            {" "}— Check the Anomaly Dashboard
          </p>
        </div>
      )}
    </div>
  );
};

export default DocumentSummary;