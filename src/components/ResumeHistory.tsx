import { SavedStarResume } from "../types";
import { FolderHeart, ChevronRight, Compass, Trash2, Calendar, FileCheck, Bookmark } from "lucide-react";
import { motion } from "motion/react";

interface ResumeHistoryProps {
  items: SavedStarResume[];
  onSelect: (item: SavedStarResume) => void;
  onDelete: (id: string) => void;
}

export default function ResumeHistory({ items, onSelect, onDelete }: ResumeHistoryProps) {
  if (!items || items.length === 0) {
    return (
      <div id="empty-history" className="bg-white rounded-2xl p-8 border border-gray-100 text-center space-y-3 max-w-md mx-auto shadow-sm">
        <div className="w-12 h-12 rounded-full bg-blue-50 text-primary flex items-center justify-center mx-auto">
          <Bookmark className="w-6 h-6" />
        </div>
        <div>
          <h4 className="font-bold text-gray-800">아직 저장된 자소서가 없네요</h4>
          <p className="text-xs text-gray-400 mt-1 leading-relaxed">
            자소서를 가공하고 우측 상단 '보관함 저장' 단추를 클릭하면 본 보관함에 안전하게 누적 기록됩니다.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div id="resume-history-container" className="w-full max-w-4xl mx-auto space-y-4">
      <div className="flex items-center gap-2 mb-2 px-1">
        <FolderHeart className="w-5 h-5 text-primary" />
        <h3 className="font-bold text-gray-800 text-base">내 스타서 자소서 보관함</h3>
        <span className="bg-primary/10 text-primary text-xs px-2.5 py-0.5 rounded-full font-bold font-mono">
          {items.length}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {items.map((item) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-md hover:border-primary/20 transition-all flex flex-col justify-between gap-4 group"
          >
            {/* Upper description */}
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-3">
                <span className="text-xs text-gray-400 font-mono flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(item.timestamp).toLocaleString("ko-KR", {
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
                
                <button
                  type="button"
                  id={`delete-resume-btn-${item.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(item.id);
                  }}
                  className="text-gray-300 hover:text-red-500 p-1 rounded-lg hover:bg-red-50 transition-all cursor-pointer"
                  title="삭제하기"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div>
                <h4 className="font-bold text-gray-800 group-hover:text-primary transition-colors line-clamp-1">
                  {item.profile.company} &middot; {item.profile.jobTitle}
                </h4>
                <p className="text-xs text-gray-400 mt-0.5 font-sans line-clamp-1">
                  Q: {item.coverLetterConfig.question}
                </p>
              </div>

              {/* STAR Score badge */}
              <div className="flex items-center gap-2 pt-1">
                <span className="text-[10px] font-bold bg-success/10 text-success px-2 py-0.5 rounded-md">
                  STAR 구조 {item.analysis.score}점
                </span>
                <span className="text-[10px] font-bold bg-gray-100 text-gray-600 px-2 py-0.5 rounded-md capitalize">
                  {item.tone === "confident" ? "자신감 스타일" : item.tone === "humble" ? "겸손 스타일" : "전문가 스타일"}
                </span>
              </div>
            </div>

            {/* Resume short view and open action */}
            <div className="flex items-center justify-between pt-3 border-t border-gray-50">
              <span className="text-xs text-gray-500 font-mono">
                총 {item.coverLetter.length}자 분량
              </span>
              
              <button
                type="button"
                id={`select-resume-btn-${item.id}`}
                onClick={() => onSelect(item)}
                className="px-3.5 py-1.5 bg-blue-50 hover:bg-primary hover:text-white text-primary text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer"
              >
                열어서 편집하기 <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
