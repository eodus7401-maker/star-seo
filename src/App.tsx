import { useState, useEffect } from "react";
import CandidateForm from "./components/CandidateForm";
import StarDashboard from "./components/StarDashboard";
import CoverLetterViewer from "./components/CoverLetterViewer";
import ResumeHistory from "./components/ResumeHistory";
import { CandidateProfile, StarAnalysis, CoverLetterConfig, SavedStarResume } from "./types";
import { Sparkles, RefreshCw, Bookmark, HelpCircle, FileText, Layout, ArrowLeft, RefreshCw as ResetIcon, AlertCircle } from "lucide-react";
import { motion } from "motion/react";

export default function App() {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [profile, setProfile] = useState<CandidateProfile | undefined>(undefined);
  const [starAnalysis, setStarAnalysis] = useState<StarAnalysis | undefined>(undefined);
  const [letterConfig, setLetterConfig] = useState<CoverLetterConfig | undefined>(undefined);
  const [coverLetter, setCoverLetter] = useState<string>("");
  
  // Loading flags
  const [loadingStar, setLoadingStar] = useState(false);
  const [loadingLetter, setLoadingLetter] = useState(false);
  const [loadingTone, setLoadingTone] = useState(false);
  
  // Storage and tabs
  const [savedResumes, setSavedResumes] = useState<SavedStarResume[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load saved list
  useEffect(() => {
    const list = localStorage.getItem("starseo_saved_resumes");
    if (list) {
      try {
        setSavedResumes(JSON.parse(list));
      } catch (_) {}
    }
  }, []);

  const saveToHistory = (list: SavedStarResume[]) => {
    setSavedResumes(list);
    localStorage.setItem("starseo_saved_resumes", JSON.stringify(list));
  };

  // STEP 1 -> STEP 2: Analyze STAR structure
  const handleAnalyzeStar = async (formProfile: CandidateProfile, formConfig: CoverLetterConfig) => {
    setLoadingStar(true);
    setError(null);
    setProfile(formProfile);
    setLetterConfig(formConfig);

    try {
      const res = await fetch("/api/analyze-star", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile: formProfile }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || "STAR 분석 전송 중 오류가 발생했습니다.");
      }

      const data = await res.json();
      setStarAnalysis(data);
      setCurrentStep(2);
    } catch (err: any) {
      setError(err.message || "서버 통신 중 장애가 일어났습니다. 잠시 후 다시 조치해 주세요.");
    } finally {
      setLoadingStar(false);
    }
  };

  // STEP 2 -> STEP 3: Weave final cover letter matching target specifications
  const handleGenerateLetter = async (updatedStar: StarAnalysis) => {
    if (!profile || !letterConfig) return;
    setLoadingLetter(true);
    setError(null);
    setStarAnalysis(updatedStar);

    try {
      const res = await fetch("/api/generate-cover-letter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          star: updatedStar,
          profile,
          config: letterConfig,
        }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || "자소서 본문 빌드 과정 중 결함 발생.");
      }

      const data = await res.json();
      setCoverLetter(data.coverLetter);
      setCurrentStep(3);
    } catch (err: any) {
      setError(err.message || "자소서를 도출해내지 못했습니다. 기입한 각 STAR 요소를 보강한 뒤 재시도 하십시오.");
    } finally {
      setLoadingLetter(false);
    }
  };

  // Step 3 Modification: Core tone transformation
  const handleRewriteTone = async (toneKey: "confident" | "humble" | "professional") => {
    if (!coverLetter) return;
    setLoadingTone(true);
    setError(null);

    try {
      const res = await fetch("/api/rewrite-tone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          coverLetter,
          tone: toneKey,
          targetLength: letterConfig?.targetLength || 700,
          profile,
        }),
      });

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || "톤 변경에 대처하지 못했습니다.");
      }

      const data = await res.json();
      setCoverLetter(data.coverLetter);
    } catch (err: any) {
      setError(err.message || "분위기 개조에 에러가 부딪혔습니다.");
    } finally {
      setLoadingTone(false);
    }
  };

  // Push cover letter record safely into history list
  const handleSaveToHistory = (finalContent: string, activeTone: "confident" | "humble" | "professional") => {
    if (!profile || !starAnalysis || !letterConfig) return;

    const newItem: SavedStarResume = {
      id: Math.random().toString(36).substring(2, 11),
      timestamp: new Date().toISOString(),
      profile,
      analysis: starAnalysis,
      coverLetterConfig: letterConfig,
      coverLetter: finalContent,
      tone: activeTone,
    };

    const updated = [newItem, ...savedResumes];
    saveToHistory(updated);
  };

  const handleDeleteHistory = (id: string) => {
    const filtered = savedResumes.filter((item) => item.id !== id);
    saveToHistory(filtered);
  };

  const handleSelectHistory = (item: SavedStarResume) => {
    setProfile(item.profile);
    setStarAnalysis(item.analysis);
    setLetterConfig(item.coverLetterConfig);
    setCoverLetter(item.coverLetter);
    setCurrentStep(3);
    setShowHistory(false);
  };

  const handleResetApp = () => {
    if (window.confirm("정말로 새로 작성하시겠습니까? 현재 진행 중인 작성 내용은 초기화됩니다.")) {
      setProfile(undefined);
      setStarAnalysis(undefined);
      setLetterConfig(undefined);
      setCoverLetter("");
      setCurrentStep(1);
      setError(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-soft flex flex-col justify-between">
      
      {/* Dynamic Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-white font-extrabold shadow-sm font-display text-lg tracking-wide select-none">
              ★
            </div>
            <div>
              <h1 className="font-extrabold text-gray-900 text-lg flex items-center gap-1.5 leading-none">
                스타서 <span className="text-xs font-bold text-primary px-1.5 py-0.5 bg-primary/10 rounded-full font-mono uppercase">STAR-SEO</span>
              </h1>
              <p className="text-[10px] text-gray-400 font-medium mt-0.5">합격을 사수하는 STAR 스마트 자기소개서 클리닉</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Show or Hide storage archive */}
            <button
              type="button"
              id="toggle-history-btn"
              onClick={() => setShowHistory(!showHistory)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                showHistory 
                  ? "bg-primary text-white" 
                  : "bg-white hover:bg-gray-50 text-gray-700 border border-gray-200"
              }`}
            >
              <Bookmark className="w-4 h-4" /> 
              {showHistory ? "편집 보드로 가기" : `보관함 열기 (${savedResumes.length})`}
            </button>

            {currentStep > 1 && (
              <button
                type="button"
                id="reset-app-btn"
                onClick={handleResetApp}
                className="p-2 border border-gray-200 hover:border-red-200 text-gray-400 hover:text-red-500 rounded-xl transition-all cursor-pointer bg-white"
                title="처음부터 새로 쓰기"
              >
                <ResetIcon className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Core View Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8">
        
        {/* Absolute Gorgeous Alert box for Errors */}
        {error && (
          <div className="max-w-2xl mx-auto mb-6 bg-red-50 border border-red-100 rounded-2xl p-4 text-sm text-red-700 flex gap-3 leading-relaxed">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">알림: 분석 중 오류가 발생했습니다</p>
              <p className="text-xs opacity-90 mt-0.5">{error}</p>
            </div>
          </div>
        )}

        {showHistory ? (
          /* Storage Board Tab view */
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="max-w-4xl mx-auto flex items-center justify-between pb-2">
              <div>
                <h2 className="font-extrabold text-gray-800 text-xl">마이 스타서 보관함</h2>
                <p className="text-xs text-gray-400">클라우드와 동일하게 로컬에 영구 보존된 본인의 수작업 자소서 흔적들입니다.</p>
              </div>
              <button
                type="button"
                id="close-history-btn"
                onClick={() => setShowHistory(false)}
                className="px-3.5 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-lg transition-all"
              >
                자소서 에디터 창으로
              </button>
            </div>
            <ResumeHistory
              items={savedResumes}
              onSelect={handleSelectHistory}
              onDelete={handleDeleteHistory}
            />
          </motion.div>
        ) : (
          /* Sequential Core Flow */
          <div className="space-y-6">
            
            {/* Step Wizard top progress status guide bar */}
            <div className="max-w-xl mx-auto flex items-center justify-center gap-2 text-xs font-semibold text-gray-400 uppercase tracking-widest pt-2 pb-6">
              <span className={currentStep === 1 ? "text-primary font-bold" : ""}>1. 기본 정보 등록</span>
              <span className="text-gray-300 font-normal">&middot;</span>
              <span className={currentStep === 2 ? "text-primary font-bold" : ""}>2. STAR 조율</span>
              <span className="text-gray-300 font-normal">&middot;</span>
              <span className={currentStep === 3 ? "text-primary font-bold" : ""}>3. 완성형 튜닝</span>
            </div>

            {currentStep === 1 && (
              <CandidateForm
                onAnalyze={handleAnalyzeStar}
                isLoading={loadingStar}
                initialProfile={profile}
                initialConfig={letterConfig}
              />
            )}

            {currentStep === 2 && starAnalysis && profile && letterConfig && (
              <StarDashboard
                analysis={starAnalysis}
                profile={profile}
                config={letterConfig}
                onModify={(updated) => setStarAnalysis(updated)}
                onGenerateCoverLetter={handleGenerateLetter}
                isGeneratingLetter={loadingLetter}
                onBackToInput={() => setCurrentStep(1)}
              />
            )}

            {currentStep === 3 && profile && letterConfig && starAnalysis && (
              <CoverLetterViewer
                coverLetter={coverLetter}
                profile={profile}
                config={letterConfig}
                star={starAnalysis}
                onRewriteTone={handleRewriteTone}
                isRewriting={loadingTone}
                onBackToStar={() => setCurrentStep(2)}
                onSaveProfile={handleSaveToHistory}
              />
            )}

          </div>
        )}

      </main>

      {/* Modern Compact Floating Footer */}
      <footer className="bg-white border-t border-gray-100/80 py-6 mt-12 text-center text-xs text-gray-400">
        <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <p>&copy; {new Date().getFullYear()} 스타서 (STAR-SEO). All rights reserved.</p>
          <div className="flex gap-4">
            <span className="cursor-default hover:text-gray-600 transition-colors">이용약관</span>
            <span className="cursor-default hover:text-gray-600 transition-colors">개인정보처리방침</span>
            <span className="text-primary font-bold">100% 합격 STAR 연동 공식 가이드라인 제공</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
