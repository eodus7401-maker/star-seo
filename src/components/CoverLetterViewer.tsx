import { useState, useEffect } from "react";
import { StarAnalysis, CandidateProfile, CoverLetterConfig } from "../types";
import { Check, Clipboard, RefreshCw, Undo, Sparkles, Sliders, Save, BookOpen, Smile, Info } from "lucide-react";
import { motion } from "motion/react";

interface CoverLetterViewerProps {
  coverLetter: string;
  profile: CandidateProfile;
  config: CoverLetterConfig;
  star: StarAnalysis;
  onRewriteTone: (tone: "confident" | "humble" | "professional") => void;
  isRewriting: boolean;
  onBackToStar: () => void;
  onSaveProfile: (coverLetterContent: string, currentToneKey: "confident" | "humble" | "professional") => void;
}

export default function CoverLetterViewer({
  coverLetter,
  profile,
  config,
  star,
  onRewriteTone,
  isRewriting,
  onBackToStar,
  onSaveProfile,
}: CoverLetterViewerProps) {
  const [currentTone, setCurrentTone] = useState<"confident" | "humble" | "professional">("professional");
  const [editedText, setEditedText] = useState(coverLetter);
  const [copied, setCopied] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    setEditedText(coverLetter);
  }, [coverLetter]);

  // Calculate stats
  const charCount = editedText.length;
  const targetMin = Math.floor(config.targetLength * 0.9);
  const targetMax = config.targetLength;
  const wordClosenessPercentage = Math.min(100, Math.floor((charCount / targetMax) * 100));

  // Determine indicator color
  const getLengthStatusColor = () => {
    if (charCount >= targetMin && charCount <= targetMax) {
      return "text-success bg-success/5 border-success/30";
    }
    if (charCount > targetMax) {
      return "text-warning bg-warning/5 border-warning/30";
    }
    return "text-blue-500 bg-blue-50 border-blue-100";
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(editedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToneChange = (tone: "confident" | "humble" | "professional") => {
    setCurrentTone(tone);
    onRewriteTone(tone);
  };

  const handleSave = () => {
    onSaveProfile(editedText, currentTone);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  return (
    <div id="cover-letter-viewer-container" className="w-full max-w-4xl mx-auto space-y-6">
      
      {/* Target Spec Summary Row */}
      <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-xs font-semibold text-primary/80 uppercase tracking-wider block">Target Destination</span>
          <h2 className="font-bold text-gray-800 text-lg flex items-center gap-1.5 mt-0.5">
            {profile.company || "회사 미지정"} &middot; <span className="text-primary font-semibold">{profile.jobTitle || "직무 미지정"}</span>
          </h2>
          <p className="text-xs text-gray-400 font-mono mt-0.5 truncate max-w-lg">
            Q: {config.question}
          </p>
        </div>
        
        {/* Progress gauge metrics */}
        <div className="flex items-center gap-4 w-full md:w-auto shrink-0 border-t md:border-t-0 pt-3 md:pt-0">
          <div className="text-right">
            <span className="text-xs text-gray-400 block font-medium">현재 글자 수 (공백 포함)</span>
            <div className="flex items-baseline justify-end gap-1 mt-0.5">
              <span className="text-2xl font-black font-display text-gray-800">{charCount}</span>
              <span className="text-xs text-gray-400 font-mono">/ {config.targetLength}자</span>
            </div>
          </div>
          
          <div id="length-badge" className={`px-3.5 py-2.5 rounded-xl border text-center font-bold text-xs flex flex-col items-center justify-center ${getLengthStatusColor()}`}>
            {charCount >= targetMin && charCount <= targetMax ? "합격 규격 충족" : charCount > targetMax ? "분량 다소 초과" : "분량 보강 권장"}
            <span className="text-[10px] font-mono opacity-80 mt-0.5">{wordClosenessPercentage}% 도달</span>
          </div>
        </div>
      </div>

      {/* Main Core Editor block */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Tone Custom Controls Dashboard panel */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-5">
            <div className="flex items-center gap-2 pb-3 border-b border-gray-50">
              <Sliders className="w-5 h-5 text-primary" />
              <h3 className="font-bold text-gray-800">톤앤매너 실시간 변경</h3>
            </div>

            <p className="text-xs text-gray-500 leading-relaxed">
              본문 내용을 그대로 유지한 채 분위기만 즉각 변경합니다. 면접용, 이성적 분석용 등 전형 조건에 맞춰 클릭해 보세요.
            </p>

            {/* Tone selector triggers */}
            <div className="space-y-2">
              <button
                type="button"
                id="tone-professional-btn"
                disabled={isRewriting}
                onClick={() => handleToneChange("professional")}
                className={`w-full p-3.5 rounded-xl text-left border flex items-center justify-between transition-all cursor-pointer ${
                  currentTone === "professional"
                    ? "bg-primary/5 border-primary text-primary font-bold shadow-sm"
                    : "border-gray-100 hover:border-gray-200 text-gray-700 bg-white"
                }`}
              >
                <div>
                  <span className="text-sm block">📊 분석적이고 전문적인 어조</span>
                  <span className="text-[10px] opacity-70 font-normal">경험과 성과 수치를 이성적으로 전개</span>
                </div>
                {currentTone === "professional" && <span className="w-2 h-2 bg-primary rounded-full"></span>}
              </button>

              <button
                type="button"
                id="tone-confident-btn"
                disabled={isRewriting}
                onClick={() => handleToneChange("confident")}
                className={`w-full p-3.5 rounded-xl text-left border flex items-center justify-between transition-all cursor-pointer ${
                  currentTone === "confident"
                    ? "bg-primary/5 border-primary text-primary font-bold shadow-sm"
                    : "border-gray-100 hover:border-gray-200 text-gray-700 bg-white"
                }`}
              >
                <div>
                  <span className="text-sm block">🔥 자신감 넘치고 성취 중심</span>
                  <span className="text-[10px] opacity-70 font-normal">목표를 극복한 주도성을 적극 서술</span>
                </div>
                {currentTone === "confident" && <span className="w-2 h-2 bg-primary rounded-full"></span>}
              </button>

              <button
                type="button"
                id="tone-humble-btn"
                disabled={isRewriting}
                onClick={() => handleToneChange("humble")}
                className={`w-full p-3.5 rounded-xl text-left border flex items-center justify-between transition-all cursor-pointer ${
                  currentTone === "humble"
                    ? "bg-primary/5 border-primary text-primary font-bold shadow-sm"
                    : "border-gray-100 hover:border-gray-200 text-gray-700 bg-white"
                }`}
              >
                <div>
                  <span className="text-sm block">🌱 겸손하고 협업 중심</span>
                  <span className="text-[10px] opacity-70 font-normal">배움과 소통 및 조화를 친근하게 표현</span>
                </div>
                {currentTone === "humble" && <span className="w-2 h-2 bg-primary rounded-full"></span>}
              </button>
            </div>

            {/* Hint guidelines box */}
            <div className="bg-gray-50 rounded-xl p-4 text-xs text-gray-500 border border-gray-100 flex gap-2">
              <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <p className="leading-normal">
                글자수를 채워 완성했지만, 여전히 본인이 손보고 싶은 구절이 있다면 오른쪽 자소서 에디터에서 직접 글자를 추가하거나 지워 최종 정비가 가능합니다.
              </p>
            </div>

            <button
              type="button"
              id="back-to-star-btn"
              onClick={onBackToStar}
              className="w-full py-3.5 border border-gray-200 hover:bg-gray-50 text-gray-600 font-medium rounded-xl text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer bg-white"
            >
              <Undo className="w-4 h-4" /> STAR 에디터로 돌아가기
            </button>
          </div>
        </div>

        {/* Right Side: Generated Cover Letter view & realtime direct custom tweaking textarea */}
        <div className="lg:col-span-8 flex flex-col space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm flex-1 flex flex-col overflow-hidden">
            
            {/* Header toolbar Controls */}
            <div className="bg-gray-50/50 border-b border-gray-100 px-6 py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" />
                <span className="font-bold text-gray-800 text-sm">최종 완성형 자기소개서 초안</span>
              </div>
              <div className="flex items-center gap-2">
                
                {/* Save Draft in history */}
                <button
                  type="button"
                  id="save-profile-btn"
                  onClick={handleSave}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-1 transition-all cursor-pointer ${
                    saveSuccess
                      ? "bg-green-50 border-success text-success"
                      : "bg-white hover:bg-gray-100 border-gray-200 text-gray-700"
                  }`}
                >
                  {saveSuccess ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> 마이페이지 저장됨
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" /> 보관함 저장
                    </>
                  )}
                </button>

                {/* Instant Copy to Clipboard */}
                <button
                  type="button"
                  id="copy-to-clipboard-btn"
                  onClick={handleCopy}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-all cursor-pointer ${
                    copied
                      ? "bg-success text-white border-success"
                      : "bg-primary hover:bg-primary-hover text-white border-primary shadow-sm"
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> 복사 완료!
                    </>
                  ) : (
                    <>
                      <Clipboard className="w-3.5 h-3.5" /> 전체 복사
                    </>
                  )}
                </button>

              </div>
            </div>

            {/* Document body text */}
            <div className="p-6 flex-1 relative min-h-[400px] flex flex-col">
              {isRewriting && (
                <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] flex flex-col items-center justify-center gap-3 z-10">
                  <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                  <div className="text-center">
                    <p className="font-bold text-gray-800">톤앤매너 재구성 집필 중...</p>
                    <p className="text-xs text-gray-400 mt-1">지정한 스타일에 맞게 아름다운 표현으로 다듬고 있습니다.</p>
                  </div>
                </div>
              )}

              <textarea
                id="final-letter-textarea"
                value={editedText}
                onChange={(e) => setEditedText(e.target.value)}
                className="w-full flex-1 border-0 focus:ring-0 outline-none text-base leading-relaxed resize-none p-2 placeholder-gray-400 focus:outline-none"
                placeholder="자기소개서 집필을 시작하는 중입니다..."
                style={{ fontFamily: 'inherit' }}
              />
            </div>

            {/* Footer indicator instructions */}
            <div className="bg-blue-50/30 border-t border-gray-100 px-6 py-3.5 text-xs text-blue-700/80 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary shrink-0" />
              <span>실제 작성된 자기소개서를 기업 채용 사이트 양식에 넣기 직전 여기서 몇 마디 맞춤형 어휘 수정을 적용해 완성해 보세요.</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
