import { useState, useEffect } from "react";
import { StarAnalysis, CandidateProfile, CoverLetterConfig } from "../types";
import { Award, AlertCircle, Edit3, ArrowRight, CornerRightDown, BrainCircuit, RefreshCw, Key } from "lucide-react";
import { motion } from "motion/react";

interface StarDashboardProps {
  analysis: StarAnalysis;
  profile: CandidateProfile;
  config: CoverLetterConfig;
  onModify: (updatedStar: StarAnalysis) => void;
  onGenerateCoverLetter: (updatedStar: StarAnalysis) => void;
  isGeneratingLetter: boolean;
  onBackToInput: () => void;
}

export default function StarDashboard({
  analysis,
  profile,
  config,
  onModify,
  onGenerateCoverLetter,
  isGeneratingLetter,
  onBackToInput,
}: StarDashboardProps) {
  const [editedStar, setEditedStar] = useState<StarAnalysis>(analysis);

  useEffect(() => {
    setEditedStar(analysis);
  }, [analysis]);

  const handleChange = (field: keyof StarAnalysis, value: any) => {
    const updated = { ...editedStar, [field]: value };
    setEditedStar(updated);
    onModify(updated);
  };

  // Get score style helper
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-success border-success/30 bg-success/5";
    if (score >= 50) return "text-warning border-warning/30 bg-warning/5";
    return "text-red-500 border-red-500/30 bg-red-50/70";
  };

  const currentScoreColor = getScoreColor(editedStar.score);

  return (
    <div id="star-dashboard-container" className="w-full max-w-4xl mx-auto space-y-6">
      
      {/* 2-Column Responsive Layout: Left (Overview & Feedback), Right (Interactive STAR Editor) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: Score and Critic Feedback */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Diagnostic Score Card */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-6 rounded-2xl border text-center relative overflow-hidden bg-white shadow-sm`}
          >
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/2 opacity-10 rounded-full translate-x-8 -translate-y-8 select-none"></div>
            
            <span className="text-xs font-semibold text-gray-400 block uppercase tracking-wider mb-2">인사담당자 적합도 진단</span>
            
            <div className="inline-flex items-center justify-center p-4 rounded-full border mb-3 scale-110 bg-gray-50/50">
              <div id="score-badge" className={`w-20 h-20 rounded-full flex flex-col items-center justify-center border-4 ${currentScoreColor} transition-all`}>
                <span className="text-3xl font-extrabold font-display leading-none">{editedStar.score}</span>
                <span className="text-[10px] font-bold opacity-80 mt-0.5">점</span>
              </div>
            </div>

            <div className="space-y-1">
              <h4 className="font-bold text-gray-800 text-lg">
                {editedStar.score >= 80 
                  ? "합격권의 멋진 스토리군요!" 
                  : editedStar.score >= 50 
                    ? "스토리가 무난하게 전개되었습니다" 
                    : "논리에 채워야 할 공백이 많습니다"}
              </h4>
              <p className="text-xs text-gray-500 leading-relaxed px-4">
                인사담당자는 과장된 표현보다 구체적인 행동과 숫자로 표현된 확실한 성과(Result)에 신뢰를 가집니다.
              </p>
            </div>
          </motion.div>

          {/* Expert feedback cards */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm space-y-4"
          >
            <div className="flex items-center gap-2 pb-3 border-b border-gray-50">
              <BrainCircuit className="w-5 h-5 text-primary shrink-0" />
              <h4 className="font-bold text-gray-800">현직자 일대일 클리닉 리포트</h4>
            </div>

            <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap bg-gray-50/70 p-4 rounded-xl border border-gray-100 italic">
              "{editedStar.overallFeedback}"
            </div>

            {/* Keyword badges extraction */}
            <div className="space-y-2 pt-2">
              <span className="text-xs font-semibold text-gray-500 flex items-center gap-1">
                <Key className="w-3.5 h-3.5 text-primary" /> 이 경험에서 증명된 핵심 직무 역량
              </span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {editedStar.keyKeywords.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 text-xs font-mono font-medium bg-blue-50 text-blue-700 rounded-lg border border-blue-100/50"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Back Action button */}
          <button
            type="button"
            id="back-to-input-btn-dashboard"
            onClick={onBackToInput}
            className="w-full py-3.5 border border-gray-200 hover:bg-gray-50 text-gray-600 font-medium rounded-xl text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer bg-white"
          >
            <RefreshCw className="w-4 h-4" /> 정보 입력 단계로 돌아가기
          </button>
        </div>

        {/* Right column: Interactive editable STAR Cards */}
        <div className="lg:col-span-7 space-y-5">
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-gray-50">
              <div>
                <h3 className="font-bold text-gray-800 text-lg">STAR 경험 분해 & 교정 에디터</h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  AI가 정돈한 내 과거 스토리를 읽고 직접 내용을 보강해 더욱 단단하게 다듬어 보세요.
                </p>
              </div>
              <Edit3 className="w-5 h-5 text-gray-400" />
            </div>

            {/* STAR Input Blocks */}
            <div className="space-y-4">
              
              {/* S (Situation) */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-6 h-6 rounded-lg bg-orange-100 text-orange-700 font-bold font-display flex items-center justify-center text-sm shadow-sm">S</span>
                  <label htmlFor="star-situation" className="text-sm font-bold text-gray-800">Situation <span className="text-xs font-medium text-gray-400">(당시 어떤 난처한 상황이었는가)</span></label>
                </div>
                <textarea
                  id="star-situation"
                  rows={2}
                  value={editedStar.situation}
                  onChange={(e) => handleChange("situation", e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all text-sm leading-relaxed"
                />
              </div>

              {/* T (Task) */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 font-bold font-display flex items-center justify-center text-sm shadow-sm">T</span>
                  <label htmlFor="star-task" className="text-sm font-bold text-gray-800">Task <span className="text-xs font-medium text-gray-400">(해결해야 할 구체적 임무나 장애 장벽)</span></label>
                </div>
                <textarea
                  id="star-task"
                  rows={2}
                  value={editedStar.task}
                  onChange={(e) => handleChange("task", e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all text-sm leading-relaxed"
                />
              </div>

              {/* A (Action) */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-6 h-6 rounded-lg bg-violet-100 text-violet-700 font-bold font-display flex items-center justify-center text-sm shadow-sm">A</span>
                  <label htmlFor="star-action" className="text-sm font-bold text-gray-800">Action <span className="text-xs font-medium text-gray-400">(해결을 위한 본인의 행동 양식/가용한 수단)</span></label>
                </div>
                <textarea
                  id="star-action"
                  rows={3}
                  value={editedStar.action}
                  onChange={(e) => handleChange("action", e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all text-sm leading-relaxed"
                />
              </div>

              {/* R (Result) */}
              <div className="space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 font-bold font-display flex items-center justify-center text-sm shadow-sm">R</span>
                  <label htmlFor="star-result" className="text-sm font-bold text-gray-800">Result <span className="text-xs font-medium text-gray-400">(행동으로 발현된 정량 수치적 성과와 산출물)</span></label>
                </div>
                <textarea
                  id="star-result"
                  rows={2}
                  value={editedStar.result}
                  onChange={(e) => handleChange("result", e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/10 focus:border-primary outline-none transition-all text-sm leading-relaxed"
                />
              </div>

            </div>

            {/* Target Cover Letter Spec Card Overlay info */}
            <div className="bg-gray-50 rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs text-gray-500 border border-gray-100">
              <div className="space-y-1">
                <p className="font-semibold text-gray-700 flex items-center gap-1">
                  <CornerRightDown className="w-3.5 h-3.5 text-primary" /> 생성할 자기소개서 타겟 규격
                </p>
                <p className="text-[11px] leading-relaxed line-clamp-1">
                  <strong>문항:</strong> {config.question}
                </p>
              </div>
              <div className="shrink-0 bg-primary/5 text-primary border border-primary/20 px-2.5 py-1 rounded-lg font-mono font-bold">
                {config.targetLength}자 내외
              </div>
            </div>

            {/* Synthesis Action Button */}
            <button
              type="button"
              id="draft-cover-letter-btn"
              disabled={isGeneratingLetter}
              onClick={() => onGenerateCoverLetter(editedStar)}
              className={`w-full py-4 rounded-xl font-bold text-base transition-all flex items-center justify-center gap-2 shadow-md cursor-pointer ${
                isGeneratingLetter
                  ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                  : "bg-primary hover:bg-primary-hover text-white active:scale-[0.99]"
              }`}
            >
              {isGeneratingLetter ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  이상의 경험으로 자기소개서 완성본 집필 중...
                </>
              ) : (
                <>
                  완성된 STAR 스토리로 자소서 생성 <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
