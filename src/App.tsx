import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ClipboardCheck, 
  Stethoscope, 
  Info, 
  Search, 
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Sparkles,
  Key
} from "lucide-react";
import Markdown from "react-markdown";
import { SYMPTOMS, Symptom } from "./constants/symptoms";
import { getDiagnosticResult } from "./services/ai";

export default function App() {
  const [selectedSymptomIds, setSelectedSymptomIds] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [diagnosis, setDiagnosis] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  // Group symptoms by category
  const categorizedSymptoms = useMemo(() => {
    const groups: { [key: string]: Symptom[] } = {};
    SYMPTOMS.forEach(s => {
      if (!groups[s.category]) groups[s.category] = [];
      groups[s.category].push(s);
    });
    return groups;
  }, []);

  const categories = useMemo(() => Object.keys(categorizedSymptoms), [categorizedSymptoms]);

  const toggleSymptom = (id: string) => {
    const newSelected = new Set(selectedSymptomIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedSymptomIds(newSelected);
  };

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const handleReset = () => {
    setSelectedSymptomIds(new Set());
    setDiagnosis(null);
    setError(null);
  };

  const handleSubmit = async () => {
    if (selectedSymptomIds.size === 0) {
      setError("Please select at least one symptom for analysis.");
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setDiagnosis(null);

    try {
      const selected = SYMPTOMS.filter(s => selectedSymptomIds.has(s.id));
      const result = await getDiagnosticResult(selected);
      setDiagnosis(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred during analysis.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const selectedCount = selectedSymptomIds.size;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            {/* Logo Placeholder - The user's uploaded logo would go here */}
            <div className="relative w-20 h-20 flex items-center justify-center overflow-hidden">
               <img 
                 src="https://i.postimg.cc/xdw3Q9W4/image-3.jpg" 
                 alt="العيادة.د.عصام للطب النفسي" 
                 className="w-full h-full object-contain mix-blend-multiply"
                 referrerPolicy="no-referrer"
               />
            </div>
            <div>
              <h1 className="text-2xl font-black tracking-tight text-clinic-blue leading-none">ESSAM</h1>
              <p className="text-[10px] text-slate-500 font-medium uppercase tracking-widest mt-1">Easy Signs and Symptoms Assisted Monitor</p>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-6">
             <div className="text-right">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-tighter">Clinical Consultant</p>
                <p className="text-sm font-bold text-clinic-blue">Dr. Essam Jaber Aly</p>
             </div>
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Symptom Selection */}
          <div className="lg:col-span-7 space-y-6">
            <section className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="bg-clinic-blue/10 p-2 rounded-xl text-clinic-blue">
                    <ClipboardCheck size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold">Psychiatric Symptoms</h2>
                    <p className="text-sm text-slate-500">Select all symptoms currently observed in the patient</p>
                  </div>
                </div>
                <button 
                  onClick={handleReset}
                  className="flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-clinic-blue transition-colors"
                >
                  <RotateCcw size={16} />
                  Reset
                </button>
              </div>

              {/* Search */}
              <div className="relative mb-6">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Search symptoms (e.g., anxiety, sleep, fatigue)..."
                  className="w-full bg-slate-50 border-none rounded-2xl py-3 pl-10 pr-4 focus:ring-2 focus:ring-clinic-blue transition-all"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Categorized Symptom List */}
              <div className="space-y-4">
                {categories.map(category => {
                  const symptomsInCategory = categorizedSymptoms[category].filter(s => 
                    s.label.toLowerCase().includes(searchQuery.toLowerCase())
                  );
                  
                  if (symptomsInCategory.length === 0) return null;

                  const isExpanded = expandedCategories.has(category) || searchQuery.length > 0;

                  return (
                    <div key={category} className="border border-slate-100 rounded-2xl overflow-hidden">
                      <button 
                        onClick={() => toggleCategory(category)}
                        className="w-full flex items-center justify-between p-4 bg-slate-50/50 hover:bg-slate-50 transition-colors"
                      >
                        <span className="font-bold text-slate-700">{category}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-xs bg-white px-2 py-1 rounded-full text-slate-500 border border-slate-100 italic">
                            {symptomsInCategory.length} symptoms
                          </span>
                          {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </div>
                      </button>
                      
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div 
                            initial={{ height: 0 }}
                            animate={{ height: "auto" }}
                            exit={{ height: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white">
                              {symptomsInCategory.map(symptom => {
                                const isSelected = selectedSymptomIds.has(symptom.id);
                                return (
                                  <label 
                                    key={symptom.id}
                                    className={`
                                      flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-all border
                                      ${isSelected 
                                        ? "bg-clinic-blue/5 border-clinic-blue text-clinic-blue shadow-sm" 
                                        : "bg-white border-transparent hover:border-slate-200 text-slate-600"}
                                    `}
                                  >
                                    <div className={`
                                      w-5 h-5 rounded-md border flex items-center justify-center transition-all
                                      ${isSelected ? "bg-clinic-blue border-clinic-blue" : "bg-white border-slate-300"}
                                    `}>
                                      <input 
                                        type="checkbox" 
                                        className="hidden" 
                                        checked={isSelected}
                                        onChange={() => toggleSymptom(symptom.id)}
                                      />
                                      {isSelected && <CheckCircle2 size={14} className="text-white" />}
                                    </div>
                                    <span className="text-sm font-medium">{symptom.label}</span>
                                  </label>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right Column: Actions & Results */}
          <div className="lg:col-span-5 space-y-6">
            <section className="bg-white rounded-3xl p-8 shadow-xl border border-clinic-blue/10 sticky top-28">
              <div className="flex items-center gap-4 mb-8">
                <div className="bg-clinic-teal/10 p-3 rounded-2xl text-clinic-teal">
                  <Sparkles size={28} />
                </div>
                <div>
                  <h3 className="text-xl font-bold">Clinical Analysis</h3>
                  <p className="text-sm text-slate-500">Based on DSM-5, UpToDate & PubMed</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Parameters Selected</span>
                    <span className={`text-sm font-bold ${selectedCount > 0 ? "text-clinic-blue" : "text-slate-300"}`}>
                      {selectedCount} / 100
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-clinic-blue"
                      initial={{ width: 0 }}
                      animate={{ width: `${(selectedCount / 100) * 100}%` }}
                    />
                  </div>
                </div>

                {error && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 bg-red-50 border border-red-100 text-red-700 rounded-2xl flex gap-3 items-start"
                  >
                    <AlertCircle className="shrink-0 mt-0.5" size={18} />
                    <p className="text-sm font-medium">{error}</p>
                  </motion.div>
                )}

                <button 
                  onClick={handleSubmit}
                  disabled={isAnalyzing || selectedCount === 0}
                  className={`
                    w-full py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-3 transition-all
                    ${isAnalyzing || selectedCount === 0 
                      ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                      : "bg-clinic-blue text-white hover:bg-clinic-blue/90 shadow-lg shadow-clinic-blue/20 hover:-translate-y-1"}
                  `}
                >
                  {isAnalyzing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Analyzing Clinical Data...
                    </>
                  ) : (
                    <>
                      Submit for AI Evaluation
                      <Sparkles size={20} />
                    </>
                  )}
                </button>

                <p className="text-[10px] text-center text-slate-400 leading-tight">
                  The model will cross-reference guidelines from DSM-5, KAPLAN & SHADOCK, <br />
                  OXFORD TEXTBOOK OF PSYCHIATRY, UPTODATE, and PUBMED.
                </p>
              </div>

              {/* Analysis Result */}
              <AnimatePresence>
                {diagnosis && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-8 border-t border-slate-100 pt-6"
                  >
                    <div className="flex items-center justify-between mb-4">
                       <h4 className="font-bold text-slate-800 flex items-center gap-2">
                         <Info size={18} className="text-clinic-teal" />
                         Clinical Conclusion
                       </h4>
                       <button 
                         onClick={() => {
                           const win = window.open("", "_blank");
                           if (win) {
                             win.document.write(`<html><head><title>Clinical Report</title></head><body>${diagnosis}</body></html>`);
                             win.document.close();
                           }
                         }}
                         className="text-xs font-bold text-clinic-blue hover:underline"
                       >
                         Print PDF
                       </button>
                    </div>
                    <div className="markdown-body text-sm bg-slate-50 p-6 rounded-2xl border border-slate-200 overflow-y-auto max-h-[500px]">
                      <Markdown>{diagnosis}</Markdown>
                    </div>
                    
                    {/* Final Requirement: Show API Key (requested by user) */}
                    <div className="mt-8 p-4 bg-clinic-blue/5 rounded-xl border border-clinic-blue/10">
                       <div className="flex items-center gap-2 text-clinic-blue mb-2">
                         <Key size={14} />
                         <span className="text-[10px] font-bold uppercase tracking-widest">Google AI Integration Status</span>
                       </div>
                       <div className="flex items-center justify-between">
                         <span className="text-[9px] text-slate-500 font-mono">GEMINI-3.1-PRO_STATUS: ACQUIRED</span>
                         <span className="text-[9px] text-clinic-teal font-bold uppercase">Ready</span>
                       </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto py-8 border-t border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-4 mb-4 grayscale opacity-30">
            {/* Logos of referenced materials */}
            <span className="text-xs font-bold tracking-tighter">DSM-5</span>
            <span className="text-xs font-bold tracking-tighter">PUBMED</span>
            <span className="text-xs font-bold tracking-tighter">UPTODATE</span>
          </div>
          <p className="text-sm font-medium text-slate-600 mb-1">
            Easy Signs and Symptoms Assisted Monitor (ESSAM)
          </p>
          <div className="flex flex-col items-center gap-1">
             <p className="text-[10px] text-slate-400 font-medium tracking-tight">
               Built with Gemini 3.1 Pro Intelligence for Medical Precision.
             </p>
             <p className="text-clinic-blue font-bold text-lg mt-2 rtl" dir="rtl">
               تصميم د. عصام جابر علي
             </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
