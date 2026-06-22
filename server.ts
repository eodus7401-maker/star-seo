import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini client to prevent server crash if GEMINI_API_KEY is not defined at startup.
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY 환경 변수가 설정되어 있지 않습니다. AI Studio > Secrets 패널에서 키를 추가해 주세요.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return aiClient;
}

// Robust helper function with automatic retry + exponential backoff + dynamic secondary model fallback
async function generateContentWithRetry(
  ai: GoogleGenAI,
  params: {
    model: string;
    contents: any;
    config?: any;
  }
) {
  const modelsToTry = [params.model, "gemini-2.5-flash", "gemini-2.5-pro"];
  let lastError: any = null;

  for (const currentModel of modelsToTry) {
    let retries = 3;
    let delay = 1000; // 시작 지연시간 1초
    
    while (retries >= 0) {
      try {
        console.log(`[Star-SEO AI] Requesting Model: ${currentModel} (Remaining retries for this model: ${retries})`);
        const response = await ai.models.generateContent({
          ...params,
          model: currentModel,
        });
        return response;
      } catch (error: any) {
        lastError = error;
        const errorMessage = error.message || String(error);
        const errorStatus = error.status || 0;
        
        console.warn(`[Star-SEO AI Warning] Model ${currentModel} failed: ${errorMessage} (status: ${errorStatus})`);
        
        const isTemporary = 
          errorStatus === 503 || 
          errorStatus === 429 ||
          errorMessage.includes("503") ||
          errorMessage.includes("429") ||
          errorMessage.includes("UNAVAILABLE") ||
          errorMessage.includes("RESOURCE_EXHAUSTED") ||
          errorMessage.includes("high demand") ||
          errorMessage.includes("overloaded");

        if (isTemporary && retries > 0) {
          retries--;
          console.log(`[Star-SEO AI Backoff] Transient demand spike or rate limit. Retrying in ${delay}ms...`);
          await new Promise((resolve) => setTimeout(resolve, delay));
          delay *= 2; // exponential backoff
        } else {
          // Break inner retry loop to try the next fallback model in the list
          console.log(`[Star-SEO AI Failover] Moving to the next fallback model due to persistent/fatal error on ${currentModel}`);
          break;
        }
      }
    }
  }

  throw lastError || new Error("모든 AI 모델 서비스의 일시적인 혼잡으로 현재 이용이 어렵습니다. 잠시 후 다시 조치해 주세요.");
}

// 1. STAR Based Experience Organizer and Diagnostic API
app.post("/api/analyze-star", async (req, res) => {
  try {
    const { profile } = req.body;
    if (!profile || !profile.experience) {
      return res.status(400).json({ error: "경험 원문은 필수 입력 사항입니다." });
    }

    const ai = getGeminiClient();

    const systemInstruction = 
      "당신은 스타트업부터 대기업까지 아우르는 15년 차 최고의 채용 인사담당자이자 자기소개서 컨설턴트입니다. " +
      "구직자가 작성한 '지원 기업', '목표 직무', '채용공고', 그리고 가공되지 않은 자신의 '원 경험 기술'을 읽고, " +
      "인사담당자가 선호하는 고도화된 STAR 구조(Situation, Task, Action, Result)로 엄밀히 분류 및 재구성해 줍니다. " +
      "또한, 경험의 STAR 논리적 흐름이 얼마나 완결성이 있는지 0~100점 사이로 객관적 진단 점수(score)를 매기고, " +
      "글자수 제한 내에서 최고의 효과를 낼 수 있도록 강점과 논리적 공백(예: 구체적인 행동 결여, 정량적 수치 부족 등)을 지적해 주는 가이드 리포트(overallFeedback)를 한국어로 부드럽고 전문적인 어조로 작성하세요. " +
      "단순 원본 텍스트 복사가 아니라, 직무 어필에 적합하게 구체적이고 매끄럽게 구조화하여 작성하십시오.";

    const prompt = `
지원 기업: ${profile.company || "미정"}
목표 직무: ${profile.jobTitle || "미정"}
학교 및 전공: ${profile.school || ""} ${profile.major || ""}
스펙 및 자격증: ${profile.specs || ""}
핵심 역량 및 보유 기술: ${profile.skills || ""}

채용공고 전문:
${profile.jobPost || "제공되지 않음"}

구직자의 정제되지 않은 경험 원문:
${profile.experience}
`;

    const response = await generateContentWithRetry(ai, {
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: {
              type: Type.INTEGER,
              description: "STAR 논리성 평가 점수 (0-100 사이의 정수)",
            },
            overallFeedback: {
              type: Type.STRING,
              description: "STAR 논리 구조 진단 및 구체적 개선 방향 피드백 리포트 (한국어로 친절하고 직관적으로 서술)",
            },
            situation: {
              type: Type.STRING,
              description: "STAR의 S (Situation): 당시의 구체적인 상황 및 한계 요인. 한국어로 매끄럽게 정리된 텍스트.",
            },
            task: {
              type: Type.STRING,
              description: "STAR의 T (Task): 당면한 해결 과제 및 목표. 당시 해결해야 했던 문제 정의.",
            },
            action: {
              type: Type.STRING,
              description: "STAR의 A (Action): 문제를 극복하기 위해 본인이 실행한 구체적인 역할과 노하우, 행동 내용.",
            },
            result: {
              type: Type.STRING,
              description: "STAR의 R (Result): 성과, 해결의 결과 및 정량적인 변화 수치 위주의 마무리.",
            },
            keyKeywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "이 경험에서 어필할 수 있는 핵심 역량/직무 키워드 3~5개",
            },
          },
          required: ["score", "overallFeedback", "situation", "task", "action", "result", "keyKeywords"],
        },
      }
    });

    const parsedResult = JSON.parse(response.text || "{}");
    res.json(parsedResult);
  } catch (error: any) {
    console.error("Error in /api/analyze-star:", error);
    res.status(500).json({ error: error.message || "STAR 분석 과정에서 오류가 발생했습니다." });
  }
});

// 2. Draft Cover Letter Generator API based on edited STAR story
app.post("/api/generate-cover-letter", async (req, res) => {
  try {
    const { star, profile, config } = req.body;
    if (!star || !config) {
      return res.status(400).json({ error: "STAR 데이터와 문항 설정 정보가 필요합니다." });
    }

    const ai = getGeminiClient();

    const systemInstruction = 
      "당신은 구직자의 정제된 STAR 구조 경험 스토리를 활용해, 질문 문항에 완벽히 대응하는 고도화된 한국어 자기소개서를 생성하는 자소서 마스터 에디터입니다.\n\n" +
      "반드시 다음 조건들을 엄격하게 준수해서 작성하십시오:\n" +
      "1. 구조화된 STAR 구성요소를 완전하게 유기적으로 연결하여 스토리를 구성하세요. (Situation, Task, Action, Result 유기적 결합)\n" +
      "2. 글의 시작 부분에는 강렬하고 흥미로운 1줄 짜리 [소제목]을 반드시 명시하십시오. (예: [소제목 내용])\n" +
      "3. 지원 기업과 목표 직무에 걸맞은 전문적인 직무 성과 중심의 고운 어조(경어체)로 서술하세요.\n" +
      "4. **글자수 조건**: 요청된 목표 글자수 제한에 맞게 본문 전체 글자수(공백 포함)가 '신청 글자수의 90% 이상 100% 이하' 범위에 완벽하게 들어오도록 제어하십시오. 문장이 도중에 갑자기 잘리지 않고 아름답고 완전한 문장으로 마무리되게 제량하십시오.";

    const prompt = `
[컨텍스트 정보]
지원 기업: ${profile?.company || "미정"}
목표 직무: ${profile?.jobTitle || "미정"}

[사용자가 수정한 STAR 스토리 요약]
S (Situation): ${star.situation}
T (Task): ${star.task}
A (Action): ${star.action}
R (Result): ${star.result}

[자소서 문항]
문항 질문 내용: ${config.question}
목표 글자수 제한: ${config.targetLength}자 내외

위 문항에 정답과 강점으로 작용할 수 있도록 작성해주십시오. 반드시 글자수가 공백을 포함해 대략 ${Math.floor(config.targetLength * 0.9)} ~ ${config.targetLength}자 사이에 딱 맞아떨어지게 설정하여 마침표까지 완전하게 완성하십시오.
`;

    const response = await generateContentWithRetry(ai, {
      model: "gemini-3.5-flash",
      contents: prompt,
      config: { systemInstruction }
    });

    res.json({ coverLetter: response.text });
  } catch (error: any) {
    console.error("Error in /api/generate-cover-letter:", error);
    res.status(500).json({ error: error.message || "자기소개서 작성 중 오류가 발생했습니다." });
  }
});

// 3. Cover Letter Tone Adjustment API
app.post("/api/rewrite-tone", async (req, res) => {
  try {
    const { coverLetter, tone, targetLength, profile } = req.body;
    if (!coverLetter || !tone) {
      return res.status(400).json({ error: "자기소개서와 변경할 톤앤매너 값은 필수 사항입니다." });
    }

    const ai = getGeminiClient();

    const systemInstruction = 
      "당신은 기존 자기소개서의 주요 팩트(경험, 직무 내용, 전개 순서)는 100% 동일하게 유지하면서 문체(조사, 서술방법, 어휘 선택)만 지정된 톤앤매너 스타일로 완벽하게 변형하는 전문 글쓰기 튜너입니다.\n\n" +
      "선택 가능한 스타일 규격:\n" +
      "- 'confident': 자신감 넘치고 성취 지향적이며 주도성을 강하게 뿜어내는 정열적인 어조 (예시: '~해보였습니다' -> '~를 극복하고 강력한 결과를 도출했습니다', '~를 직접 발 벗고 나서서 정복했습니다')\n" +
      "- 'humble': 겸손하고 진솔하며 협업과 학습, 경청 및 팀을 앞세워 신뢰감을 주는 조화로운 어조 (예시: '~를 이끌었습니다' -> '~를 팀원분들과 머리를 맞대 한 단계 성장할 수 있었고, 많은 협동을 배웠습니다')\n" +
      "- 'professional': 수치를 인용하고 전문적이고 이성적이며 논리적인 구조를 정갈하게 드러내는 스마트한 전문직 분석 어조\n\n" +
      "추가 조건:\n" +
      "1. 기존 소제목의 유무나 명칭도 톤에 어울리게 세련되게 다듬어주세요.\n" +
      "2. 지정된 글자수 이내(${targetLength}자 내외, 90%~100% 준수)로 완벽한 종결 문장을 보장하세요.";

    const prompt = `
[원본 자기소개서 내용]
${coverLetter}

[경험자 추가 정보]
목표 직무: ${profile?.jobTitle || "지원 예정 직무"}
지원 기업: ${profile?.company || "지원 예정 기업"}

[변경할 톤앤매너 스타일 키]
${tone} (confident: 자신감 / humble: 겸손 및 협업 / professional: 분석적 전문가)

기존 글을 이 톤앤매너로 수정하여 풍부하고 촘촘한 글자수로 마침표까지 완전하게 문장을 완성해 내십시오.
`;

    const response = await generateContentWithRetry(ai, {
      model: "gemini-3.5-flash",
      contents: prompt,
      config: { systemInstruction }
    });

    res.json({ coverLetter: response.text });
  } catch (error: any) {
    console.error("Error in /api/rewrite-tone:", error);
    res.status(500).json({ error: error.message || "톤앤매너 수정 중 오류가 발생했습니다." });
  }
});

// Middleware to bind Vite server in development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
