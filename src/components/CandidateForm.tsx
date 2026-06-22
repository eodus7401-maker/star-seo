import { useState, useEffect, FormEvent } from "react";
import { CandidateProfile, CoverLetterConfig } from "../types";
import { Briefcase, School, BookOpen, FileText, Sparkles, AlertCircle } from "lucide-react";
import { motion } from "motion/react";

interface CandidateFormProps {
  onAnalyze: (profile: CandidateProfile, config: CoverLetterConfig) => void;
  isLoading: boolean;
  initialProfile?: CandidateProfile;
  initialConfig?: CoverLetterConfig;
}

const SAMPLE_PROFILES = [
  {
    name: "🚀 토스 프론트엔드 개발자 인턴",
    profile: {
      company: "비바리퍼블리카 (토스)",
      jobTitle: "프론트엔드 개발자 (인턴)",
      jobPost: "토스팀의 프론트엔드 실무 개발자로서 금융 환경에 혁신을 가져올 웹뷰 기반 고속 웹앱을 설계하고 최적화합니다. 사용성 극대화, 빠른 웹뷰 로딩 성능, 코드 모듈화 및 탄탄한 네트워크 비동기 상태 제어를 선호합니다.",
      school: "한국대학교",
      major: "컴퓨터공학과",
      specs: "SQLD 자격증보유, OPIc AL",
      skills: "React, TypeScript, Next.js, Redux, Performance Tuning",
      experience: "대학생 연합 동아리에서 6명 규모의 소셜 네트워킹 모바일 연동 토이 프로젝트를 제작한 적이 있습니다. 당시 웹뷰 속도가 너무 느려서 사용자들이 메인 피드를 불러올 때 이탈하는 심각한 이슈가 발송했습니다. 저는 이미지 레이지 로딩과 Webpack 번들링 최적화를 적용하고 API 응답 캐싱을 적용했습니다. 결과적으로 초기 메인 피드 렌더링에 걸리는 시간을 기존 약 4.8초에서 1.2초로 무려 75% 대폭 감축시키는 성과를 경험했고 사용자 이탈율을 40%에서 5%대로 극적으로 안착시켰습니다. 이때 성능 측정에 크롬 성능 탭과 등대(Lighthouse) 툴을 요긴하게 썼습니다."
    },
    config: {
      question: "본인이 경험에 비추어 기술 성능이나 비효율을 극적으로 극대화하거나 개선했던 구체적인 노하우를 직무 성과와 결합해 상술해 주십시오.",
      targetLength: 800
    }
  },
  {
    name: "📊 스타트업 마케팅 기획자 신입",
    profile: {
      company: "플랜잇 (커머스 플랫폼)",
      jobTitle: "퍼포먼스 마케팅 기획자",
      jobPost: "신규 회원의 가입 및 구매 유기 프로세스를 설계하고, 정량 지표 데이터(AARRR)를 기반으로 고효율 마케팅 캠페인을 집행할 성취 중심의 마케터 채용. 메타 광고 집행 기술, 랜딩페이지 전환율 최적화(CRO) 경험 필수.",
      school: "강릉대학교",
      major: "경영학과",
      specs: "구글 애널리틱스(GA4) 자격증보유, TOEIC 890점",
      skills: "GA4, SQL, Kakao/Meta Ads, Figma",
      experience: "학교 프로젝트로 대학가 축제 인근 상권 매칭 배달 쿠폰 어플 마케팅을 담당하였습니다. 초반에 인스타그램 광고 홍보에 50만원을 태웠으나 신규앱 다운로드 수가 12회에 불과할 정도로 효율이 극악이었습니다. 저는 원인을 분석하기 위해 타겟 설문과 이탈율을 조회했으며, 기존의 복잡했던 가입 양식이 이탈 주범임을 포착했습니다. 이후 가입 폼 단계를 1단계로 줄이고 혜택 카피를 자극적으로 재배치한 '3초 가입' 랜딩페이지를 제작했습니다. 추가로 타겟팅 조건을 기존 광대역 전체 연령에서 축제 방문 성향이 높은 20-24세 인근 거주 대학생으로 핀포인트 변경했습니다. 수정 집행 후 3일 만에 무려 340명의 신규 가입자를 일거에 확보했고 고객 획득 비용(CAC)을 단숨에 10분의 1 수준으로 하락시키는 돌빛 성과를 확보했습니다."
    },
    config: {
      question: "지원한 직무의 전문성을 확보하기 위해 기울인 노력을 정량적 성공 사례와 그 과정에서 마주친 고비 극복 위주로 서술하십시오.",
      targetLength: 700
    }
  }
];

export default function CandidateForm({ onAnalyze, isLoading, initialProfile, initialConfig }: CandidateFormProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  
  const [profile, setProfile] = useState<CandidateProfile>({
    company: "",
    jobTitle: "",
    jobPost: "",
    school: "",
    major: "",
    specs: "",
    skills: "",
    experience: ""
  });

  const [config, setConfig] = useState<CoverLetterConfig>({
    question: "",
    targetLength: 700
  });

  // Persistent storage and initial values bind
  useEffect(() => {
    // Attempt local storage restoring
    const savedProfile = localStorage.getItem("starseo_temp_profile");
    const savedConfig = localStorage.getItem("starseo_temp_config");
    
    if (initialProfile) {
      setProfile(initialProfile);
    } else if (savedProfile) {
      try { setProfile(JSON.parse(savedProfile)); } catch (_) {}
    }

    if (initialConfig) {
      setConfig(initialConfig);
    } else if (savedConfig) {
      try { setConfig(JSON.parse(savedConfig)); } catch (_) {}
    }
  }, [initialProfile, initialConfig]);

  // Handle updates & save temp state
  const updateProfile = (fields: Partial<CandidateProfile>) => {
    const updated = { ...profile, ...fields };
    setProfile(updated);
    localStorage.setItem("starseo_temp_profile", JSON.stringify(updated));
  };

  const updateConfig = (fields: Partial<CoverLetterConfig>) => {
    const updated = { ...config, ...fields };
    setConfig(updated);
    localStorage.setItem("starseo_temp_config", JSON.stringify(updated));
  };

  const loadSample = (sampleIdx: number) => {
    const sample = SAMPLE_PROFILES[sampleIdx];
    setProfile(sample.profile);
    setConfig(sample.config);
    localStorage.setItem("starseo_temp_profile", JSON.stringify(sample.profile));
    localStorage.setItem("starseo_temp_config", JSON.stringify(sample.config));
    // Slide to final step so they can click Analyze immediately, or stay at 1 to let them inspect
    setStep(1);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      setStep((prev) => (prev + 1) as any);
    } else {
      onAnalyze(profile, config);
    }
  };

  return (
    <div id="candidate-form-container" className="w-full max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Wizard Header Progress Indicator */}
      <div className="bg-gray-50 border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-6 bg-primary rounded-full"></div>
          <span className="font-semibold text-gray-800 text-base">정보 등록 단계</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${step >= 1 ? "bg-primary text-white" : "bg-gray-200 text-gray-400"}`}>1</span>
          <div className={`w-4 h-0.5 ${step >= 2 ? "bg-primary" : "bg-gray-200"}`}></div>
          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${step >= 2 ? "bg-primary text-white" : "bg-gray-200 text-gray-400"}`}>2</span>
          <div className={`w-4 h-0.5 ${step >= 3 ? "bg-primary" : "bg-gray-200"}`}></div>
          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold ${step >= 3 ? "bg-primary text-white" : "bg-gray-200 text-gray-400"}`}>3</span>
        </div>
      </div>

      {/* Hero Sample Presets Loader */}
      {step === 1 && (
        <div className="px-6 pt-5 pb-3 bg-blue-50/50 border-b border-blue-50 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary shrink-0" />
            <div className="text-sm">
              <span className="font-semibold text-primary">샘플 데이터로 간편 체험해 보세요!</span>
              <p className="text-xs text-gray-500">대기업 채용공고와 원본 경험글을 불러옵니다.</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_PROFILES.map((sample, idx) => (
              <button
                key={idx}
                type="button"
                id={`load-sample-btn-${idx}`}
                onClick={() => loadSample(idx)}
                className="px-3 py-1.5 text-xs font-medium border border-blue-200 bg-white hover:bg-blue-100 hover:border-primary text-blue-700 rounded-lg transition-colors cursor-pointer"
              >
                {sample.name.split(" ")[1] + " " + sample.name.split(" ")[2]}
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="p-6 space-y-6">
        {/* Step 1: Corporate and Job */}
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2 mb-2">
              <Briefcase className="w-5 h-5 text-primary" />
              <h3 className="font-medium text-gray-800">우선, 지원하려는 정보를 입력하세요.</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="company-input" className="block text-sm font-medium text-gray-700 mb-1">지원 기업명 <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  id="company-input"
                  required
                  placeholder="예: 비바리퍼블리카, 네이버, 카카오"
                  value={profile.company}
                  onChange={(e) => updateProfile({ company: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-base placeholder-gray-400"
                />
              </div>

              <div>
                <label htmlFor="job-title-input" className="block text-sm font-medium text-gray-700 mb-1">목표 직무명 <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  id="job-title-input"
                  required
                  placeholder="예: 프론트엔드 개발자, 신입 마케터"
                  value={profile.jobTitle}
                  onChange={(e) => updateProfile({ jobTitle: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-base placeholder-gray-400"
                />
              </div>
            </div>

            <div>
              <label htmlFor="job-post-input" className="block text-sm font-medium text-gray-700 mb-1">채용공고 전문 (또는 직무 역량 부문) <span className="text-gray-400 font-normal">(선택)</span></label>
              <textarea
                id="job-post-input"
                rows={6}
                placeholder="채용공고 본문 또는 원하는 우대사항을 복사하여 통째로 붙여넣어 주세요. 공고의 맥락과 키워드를 분석해 자소서에 완벽히 활용해 드립니다."
                value={profile.jobPost}
                onChange={(e) => updateProfile({ jobPost: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-base leading-relaxed placeholder-gray-400 resize-y"
              ></textarea>
              <p className="text-right text-xs text-gray-400 mt-1">{profile.jobPost.length} / 5000자</p>
            </div>
          </motion.div>
        )}

        {/* Step 2: Academic, spec, RAW Experience */}
        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2 mb-2">
              <School className="w-5 h-5 text-primary" />
              <h3 className="font-medium text-gray-800">본인의 강점과 원경험 기술 내용을 적어주세요.</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="school-input" className="block text-sm font-medium text-gray-700 mb-1">학력/학교 <span className="text-gray-400 font-normal">(선택)</span></label>
                <input
                  type="text"
                  id="school-input"
                  placeholder="예: 한국대학교"
                  value={profile.school}
                  onChange={(e) => updateProfile({ school: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-base"
                />
              </div>

              <div>
                <label htmlFor="major-input" className="block text-sm font-medium text-gray-700 mb-1">학부/전공 <span className="text-gray-400 font-normal">(선택)</span></label>
                <input
                  type="text"
                  id="major-input"
                  placeholder="예: 디자인학과, 컴퓨터공학과"
                  value={profile.major}
                  onChange={(e) => updateProfile({ major: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-base"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="specs-input" className="block text-sm font-medium text-gray-700 mb-1">자격증 및 어학 성적 <span className="text-gray-400 font-normal">(선택)</span></label>
                <input
                  type="text"
                  id="specs-input"
                  placeholder="예: 컴퓨터활용능력1급, TOEIC 900"
                  value={profile.specs}
                  onChange={(e) => updateProfile({ specs: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-base"
                />
              </div>

              <div>
                <label htmlFor="skills-input" className="block text-sm font-medium text-gray-700 mb-1">핵심 직무 역량 / 보유 기술 <span className="text-gray-400 font-normal">(선택)</span></label>
                <input
                  type="text"
                  id="skills-input"
                  placeholder="예: React, Figma, SQL, 프로젝트 기획"
                  value={profile.skills}
                  onChange={(e) => updateProfile({ skills: e.target.value })}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-base"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="experience-input" className="block text-sm font-medium text-gray-700">말하듯이 편안히 적은 경험 원본 <span className="text-red-500">*</span></label>
                <span className="text-xs text-primary font-medium flex items-center gap-0.5"><AlertCircle className="w-3.5 h-3.5" /> 형식은 일기나 낙서 같아도 괜찮습니다.</span>
              </div>
              <textarea
                id="experience-input"
                required
                rows={7}
                placeholder="어떤 프로젝트나 역할을 수행했었는지 상황, 어려움, 정밀한 성과 등을 자유분방하게 적어주세요. 예: '지난 해 동아리 전시회 때... 웹뷰가 너무 느려서 다들 이탈했다... 그래서 레이지 로딩을 입혔더니 피드가 잘 나왔고 가입자도 껑충 늘었다'"
                value={profile.experience}
                onChange={(e) => updateProfile({ experience: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-base leading-relaxed resize-y placeholder-gray-400"
              ></textarea>
              <p className="text-right text-xs text-gray-400 mt-1">{profile.experience.length} / 5000자</p>
            </div>
          </motion.div>
        )}

        {/* Step 3: Job cover letter configuration */}
        {step === 3 && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2 mb-2">
              <BookOpen className="w-5 h-5 text-primary" />
              <h3 className="font-medium text-gray-800">최종 생성할 자소서 문항 조건을 입력하고 제출하세요.</h3>
            </div>

            <div>
              <label htmlFor="question-input" className="block text-sm font-medium text-gray-700 mb-1">지원하려는 자소서 질문 문항 <span className="text-red-500">*</span></label>
              <textarea
                id="question-input"
                required
                rows={3}
                placeholder="예: 해당 직무를 수행하기 위해 본인이 실행했던 창의적인 고난 극복 성과와 깨달은 변화를 서술해 주십시오."
                value={config.question}
                onChange={(e) => updateConfig({ question: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all text-base placeholder-gray-400"
              ></textarea>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label htmlFor="length-input" className="block text-sm font-medium text-gray-700">목표 글자수 (공백 포함) <span className="text-red-500">*</span></label>
                <span className="text-sm font-bold text-primary">{config.targetLength}자 내외</span>
              </div>
              <input
                type="range"
                id="length-input"
                min="300"
                max="1500"
                step="100"
                value={config.targetLength}
                onChange={(e) => updateConfig({ targetLength: parseInt(e.target.value) })}
                className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary"
              />
              <div className="flex justify-between text-xs text-gray-400 mt-1 mt-3 grid grid-cols-5 text-center">
                <span>300자</span>
                <span>600자</span>
                <span>900자</span>
                <span>1200자</span>
                <span>1500자</span>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-100/50 rounded-xl p-4 flex gap-3 text-sm text-blue-800 leading-relaxed">
              <Sparkles className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">합격을 만드는 스타서 비책</p>
                <p className="text-xs text-blue-700/90 mt-0.5">
                  입력된 소중한 경험을 정교한 AI가 분석하여 인사담당자들이 극찬하는 S(상황) - T(과제) - A(결과 행동) - R(수치 성과)의 4각 완결 스토리를 끄집어냅니다. 이후 바로 문장을 쓰지 않고 검증 과정을 거칩니다.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Interaction Controls */}
        <div className="flex gap-3 justify-between items-center pt-4 border-t border-gray-50">
          {step > 1 ? (
            <button
              type="button"
              id="prev-step-btn"
              onClick={() => setStep((prev) => (prev - 1) as any)}
              className="px-5 py-3 text-base font-semibold border border-gray-200 hover:bg-gray-50 text-gray-600 rounded-xl transition-all cursor-pointer"
            >
              이전 단계
            </button>
          ) : (
            <div />
          )}

          <button
            type="submit"
            id="next-step-btn"
            disabled={isLoading}
            className={`px-6 py-3 rounded-xl font-bold text-base transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm ${
              isLoading
                ? "bg-gray-200 text-gray-400"
                : "bg-primary hover:bg-primary-hover text-white active:scale-[0.98]"
            }`}
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                경험 구조 분석 중...
              </>
            ) : step < 3 ? (
              "다음으로"
            ) : (
              <>
                <Sparkles className="w-4 h-4" /> STAR 분석 시작
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
