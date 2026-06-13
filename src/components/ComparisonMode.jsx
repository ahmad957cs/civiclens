import { useState } from "react";
import { Upload, GitCompare, TrendingUp, TrendingDown, Plus, Minus, Loader } from "lucide-react";
import { compareDocuments } from "../utils/geminiAPI";

const ComparisonMode = ({ primaryPdfBase64 }) => {
  const [secondPdf, setSecondPdf] = useState(null);
  const [secondPdfName, setSecondPdfName] = useState("");
  const [comparing, setComparing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleSecondPdf = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setSecondPdfName(file.name);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const base64 = ev.target.result.split(",")[1];
      setSecondPdf(base64);
    };
    reader.readAsDataURL(file);
  };

  const runComparison = async () => {
    if (!secondPdf || !primaryPdfBase64) return;
    setComparing(true);
    setError("");
    try {
      const data = await compareDocuments(primaryPdfBase64, secondPdf);
      setResult(data);
    } catch (err) {
      setError("Comparison failed. Please try again.");
    } finally {
      setComparing(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="bg-gray-900/80 border border-gray-700 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <GitCompare className="w-5 h-5 text-purple-400" />
          <h3 className="text-white font-semibold">Document Comparison</h3>
        </div>

        <p className="text-gray-400 text-sm mb-4">
          Upload a second government document to compare budgets, policies, and spending patterns side by side.
        </p>

        <div className="grid grid-cols-2 gap-3 mb-4">
          {/* Doc 1 */}
          <div className="bg-gray-800/60 border border-green-500/30 rounded-xl p-3 text-center">
            <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center mx-auto mb-2">
              <span className="text-green-400 text-xs font-bold">DOC 1</span>
            </div>
            <p className="text-green-400 text-xs font-medium">Primary Document</p>
            <p className="text-gray-500 text-xs mt-1">Already loaded</p>
          </div>

          {/* Doc 2 */}
          <label className="bg-gray-800/60 border border-dashed border-gray-600 hover:border-purple-500/50 rounded-xl p-3 text-center cursor-pointer transition-colors">
            <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center mx-auto mb-2">
              {secondPdf ? (
                <span className="text-purple-400 text-xs font-bold">DOC 2</span>
              ) : (
                <Upload className="w-4 h-4 text-purple-400" />
              )}
            </div>
            <p className="text-purple-400 text-xs font-medium">
              {secondPdf ? "Document Loaded" : "Upload Second Doc"}
            </p>
            <p className="text-gray-500 text-xs mt-1 truncate">
              {secondPdfName || "Click to upload PDF"}
            </p>
            <input
              type="file"
              accept=".pdf"
              onChange={handleSecondPdf}
              className="hidden"
            />
          </label>
        </div>

        <button
          onClick={runComparison}
          disabled={!secondPdf || comparing}
          className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl text-white text-sm font-medium transition-colors flex items-center justify-center gap-2"
        >
          {comparing ? (
            <>
              <Loader className="w-4 h-4 animate-spin" />
              Comparing documents...
            </>
          ) : (
            <>
              <GitCompare className="w-4 h-4" />
              Compare Documents
            </>
          )}
        </button>

        {error && (
          <p className="text-red-400 text-xs mt-2 text-center">{error}</p>
        )}
      </div>

      {/* Results */}
      {result && (
        <div className="space-y-4">
          {/* Summary */}
          <div className="bg-gray-900/80 border border-gray-700 rounded-2xl p-5">
            <h4 className="text-white font-medium mb-2 text-sm">
              Comparison Summary
            </h4>
            <p className="text-gray-400 text-sm leading-relaxed">
              {result.summary}
            </p>
          </div>

          {/* Increases */}
          {result.increases?.length > 0 && (
            <div className="bg-gray-900/80 border border-green-500/20 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="w-4 h-4 text-green-400" />
                <h4 className="text-green-400 font-medium text-sm">
                  Increases ({result.increases.length})
                </h4>
              </div>
              <div className="space-y-2">
                {result.increases.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-gray-300">{item.item}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500 text-xs">{item.before}</span>
                      <span className="text-gray-500">→</span>
                      <span className="text-green-400 text-xs">{item.after}</span>
                      <span className="bg-green-500/20 text-green-300 text-xs px-1.5 py-0.5 rounded">
                        +{item.change}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Decreases */}
          {result.decreases?.length > 0 && (
            <div className="bg-gray-900/80 border border-red-500/20 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <TrendingDown className="w-4 h-4 text-red-400" />
                <h4 className="text-red-400 font-medium text-sm">
                  Decreases ({result.decreases.length})
                </h4>
              </div>
              <div className="space-y-2">
                {result.decreases.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between text-sm"
                  >
                    <span className="text-gray-300">{item.item}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-500 text-xs">{item.before}</span>
                      <span className="text-gray-500">→</span>
                      <span className="text-red-400 text-xs">{item.after}</span>
                      <span className="bg-red-500/20 text-red-300 text-xs px-1.5 py-0.5 rounded">
                        {item.change}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* New Items */}
          {result.new?.length > 0 && (
            <div className="bg-gray-900/80 border border-blue-500/20 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Plus className="w-4 h-4 text-blue-400" />
                <h4 className="text-blue-400 font-medium text-sm">
                  New Additions ({result.new.length})
                </h4>
              </div>
              <div className="space-y-2">
                {result.new.map((item, i) => (
                  <div key={i} className="text-sm">
                    <span className="text-gray-300">{item.item}</span>
                    <span className="text-blue-400 ml-2">{item.value}</span>
                    {item.note && (
                      <p className="text-gray-500 text-xs mt-0.5">{item.note}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Removed Items */}
          {result.removed?.length > 0 && (
            <div className="bg-gray-900/80 border border-yellow-500/20 rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Minus className="w-4 h-4 text-yellow-400" />
                <h4 className="text-yellow-400 font-medium text-sm">
                  Removed ({result.removed.length})
                </h4>
              </div>
              <div className="space-y-2">
                {result.removed.map((item, i) => (
                  <div key={i} className="text-sm">
                    <span className="text-gray-300 line-through opacity-60">
                      {item.item}
                    </span>
                    <span className="text-yellow-400 ml-2">{item.value}</span>
                    {item.note && (
                      <p className="text-gray-500 text-xs mt-0.5">{item.note}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ComparisonMode;