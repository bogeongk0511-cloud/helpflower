import React, { useState, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { motion, AnimatePresence } from "motion/react";
import { 
  Flower, 
  Sparkles, 
  Copy, 
  Check, 
  ArrowRight, 
  RefreshCw, 
  MessageSquare, 
  ExternalLink,
  ChevronRight,
  Heart,
  Star,
  Zap,
  Truck,
  Camera,
  Gift
} from "lucide-react";
import { TAROT_CARDS, FLOWER_MENUS } from './constants';

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

type MenuType = 'tarot' | 'saju';

interface MessageItem {
  text: string;
  effect: string;
}

interface FlowerRecommendation {
  menu: string;
  reason: string;
  effect: string;
}

interface TarotResult {
  card: typeof TAROT_CARDS[0];
  interpretation: string;
  solution: string;
  flowerRecommendations: FlowerRecommendation[];
  shortMessages: MessageItem[];
  longMessages: MessageItem[];
}

interface SajuResult {
  sajuAnalysis: string;
  solution: string;
  flowerRecommendations: FlowerRecommendation[];
  shortMessages: MessageItem[];
  longMessages: MessageItem[];
}

const Banner = () => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="mt-12 p-6 rounded-3xl bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-xl overflow-hidden relative"
  >
    <div className="absolute top-0 right-0 p-4 opacity-10">
      <Flower size={120} />
    </div>
    <div className="relative z-10">
      <h3 className="text-xl md:text-2xl font-bold mb-2 flex items-center gap-2">
        <Sparkles className="text-yellow-300" />
        도움플라워 바로가기
      </h3>
      <p className="text-rose-100 mb-6 text-sm leading-relaxed">
        넉넉한 적립금 • 재구매율 1위 • 배송 후 실제 사진 발송 • 장문 메시지 카드 무료<br />
        3시간 이내 전국 배송 • 화사하고 싱싱한 꽃 • 장문 메시지 카드 무료
      </p>
      <a 
        href="https://help-flower.kr/" 
        target="_blank" 
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 bg-white text-rose-600 px-6 py-3 rounded-full font-bold hover:bg-rose-50 transition-colors shadow-lg group"
      >
        꽃 배달 주문하기
        <ChevronRight className="group-hover:translate-x-1 transition-transform" />
      </a>
    </div>
  </motion.div>
);

const CopyButton = ({ text }: { text: string }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <button 
      onClick={handleCopy}
      className={`p-2 rounded-lg transition-all ${copied ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500 hover:bg-rose-100 hover:text-rose-600'}`}
      title="복사하기"
    >
      {copied ? <Check size={16} /> : <Copy size={16} />}
    </button>
  );
};

const TopPromoBanner = () => (
  <div className="w-full bg-white border-b border-rose-100 overflow-hidden">
    <div className="max-w-4xl mx-auto relative min-h-[240px] md:h-56 flex items-center px-6 py-8 md:py-0">
      {/* Background Illustration Pattern */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <img 
          src="https://picsum.photos/seed/flowers/1200/400" 
          alt="Flower background" 
          className="w-full h-full object-cover grayscale"
          referrerPolicy="no-referrer"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-transparent z-0" />
      
      <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 w-full">
        <div className="flex-1 text-center md:text-left">
          <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-100 text-rose-600 text-xs font-bold mb-3">
            <Star size={12} className="fill-rose-600" />
            재구매율 1위 꽃배달 서비스
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-gray-800 mb-2 leading-tight">
            마음을 전하는 가장 <span className="text-rose-500">아름다운 방법</span>
          </h2>
          <p className="text-gray-500 text-sm font-medium">
            3시간 이내 전국 배송 • 배송 후 실제 사진 발송 • 넉넉한 적립금 • 장문 메시지 카드 무료
          </p>
        </div>
        <a 
          href="https://help-flower.kr/" 
          target="_blank" 
          rel="noopener noreferrer"
          className="bg-rose-500 hover:bg-rose-600 text-white px-6 py-3 md:px-8 md:py-4 rounded-2xl font-bold shadow-lg shadow-rose-200 transition-all flex items-center gap-2 group text-sm md:text-base"
        >
          도움플라워 구경하기
          <ChevronRight className="group-hover:translate-x-1 transition-transform" />
        </a>
      </div>
    </div>
  </div>
);

export default function App() {
  const [activeMenu, setActiveMenu] = useState<MenuType>('tarot');
  const [loading, setLoading] = useState(false);
  const [question, setQuestion] = useState('');
  const [isSelfGift, setIsSelfGift] = useState(false);
  
  // Saju State
  const [birthDate, setBirthDate] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('female');
  const [calendarType, setCalendarType] = useState<'solar' | 'lunar'>('solar');

  const [tarotResult, setTarotResult] = useState<TarotResult | null>(null);
  const [sajuResult, setSajuResult] = useState<SajuResult | null>(null);
  const [selectedFlowerIdx, setSelectedFlowerIdx] = useState(0);

  const generateTarotReading = async () => {
    if (!question.trim()) return;
    setLoading(true);
    setTarotResult(null);
    setSelectedFlowerIdx(0);

    try {
      const selectedCard = TAROT_CARDS[Math.floor(Math.random() * TAROT_CARDS.length)];
      
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `사용자의 질문: "${question}"\n뽑힌 타로 카드: "${selectedCard.name}"\n나에게 선물하기 모드: ${isSelfGift ? 'ON' : 'OFF'}\n\n위 정보를 바탕으로 다음 형식의 JSON으로 응답해줘:\n{
          "interpretation": "카드에 대한 깊이 있는 풀이 (3-4문장)",
          "solution": "질문에 대한 구체적인 해결방안과 조언 (3-4문장)",
          "flowerRecommendations": [
            {
              "menu": "추천 꽃 메뉴 (${FLOWER_MENUS.join(', ')} 중 하나 선택)",
              "reason": "이 꽃 메뉴를 추천한 구체적인 이유 (2-3문장)",
              "effect": "이 꽃과 메시지를 사용했을 때 기대되는 긍정적인 효과 (2-3문장)"
            }
          ],
          "shortMessages": [{"text": "20자 이내 메시지", "effect": "이 메시지의 개별 효과"}],
          "longMessages": [{"text": "200자 이내 메시지", "effect": "이 메시지의 개별 효과"}]
        }\n\n**중요 지침**:\n1. 나에게 선물하기 모드가 ON인 경우, 모든 메시지에서 '너', '당신' 대신 '나', '나에게' 등 1인칭 시점을 사용하고, 문체는 친근한 '반말'로 작성해줘.\n2. flowerRecommendations는 서로 다른 메뉴로 3개를 생성해줘.\n3. shortMessages와 longMessages는 각각 5개씩 생성해줘.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              interpretation: { type: Type.STRING },
              solution: { type: Type.STRING },
              flowerRecommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    menu: { type: Type.STRING },
                    reason: { type: Type.STRING },
                    effect: { type: Type.STRING }
                  },
                  required: ["menu", "reason", "effect"]
                }
              },
              shortMessages: { 
                type: Type.ARRAY,
                items: { 
                  type: Type.OBJECT,
                  properties: {
                    text: { type: Type.STRING },
                    effect: { type: Type.STRING }
                  },
                  required: ["text", "effect"]
                }
              },
              longMessages: { 
                type: Type.ARRAY,
                items: { 
                  type: Type.OBJECT,
                  properties: {
                    text: { type: Type.STRING },
                    effect: { type: Type.STRING }
                  },
                  required: ["text", "effect"]
                }
              }
            },
            required: ["interpretation", "solution", "flowerRecommendations", "shortMessages", "longMessages"]
          }
        }
      });

      const data = JSON.parse(response.text || "{}");
      setTarotResult({
        card: selectedCard,
        ...data
      });
    } catch (error) {
      console.error("Error generating tarot reading:", error);
    } finally {
      setLoading(false);
    }
  };

  const generateSajuReading = async () => {
    if (!question.trim() || !birthDate) return;
    setLoading(true);
    setSajuResult(null);
    setSelectedFlowerIdx(0);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `사용자의 사주 정보: 생년월일(${birthDate}), 태어난 시간(${birthTime || '모름'}), 성별(${gender === 'male' ? '남성' : '여성'}), 양력/음력(${calendarType === 'solar' ? '양력' : '음력'})\n사용자의 고민 상황: "${question}"\n나에게 선물하기 모드: ${isSelfGift ? 'ON' : 'OFF'}\n\n위 정보를 바탕으로 사주 분석을 통한 고민 해결 솔루션과 꽃 추천, 메시지 카드를 다음 형식의 JSON으로 응답해줘:\n{
          "sajuAnalysis": "사용자의 사주를 바탕으로 한 현재 운세 및 성향 분석 (3-4문장)",
          "solution": "사주 분석을 바탕으로 한 따뜻한 고민 해결 솔루션 제안 (3-4문장)",
          "flowerRecommendations": [
            {
              "menu": "추천 꽃 메뉴 (${FLOWER_MENUS.join(', ')} 중 하나 선택)",
              "reason": "이 꽃 메뉴를 추천한 구체적인 이유 (2-3문장)",
              "effect": "이 꽃과 메시지를 사용했을 때 기대되는 긍정적인 효과 (2-3문장)"
            }
          ],
          "shortMessages": [{"text": "25자 이내 문장", "effect": "이 메시지의 개별 효과"}],
          "longMessages": [{"text": "200자 내외 문장", "effect": "이 메시지의 개별 효과"}]
        }\n\n**중요 지침**:\n1. 나에게 선물하기 모드가 ON인 경우, 모든 메시지에서 '너', '당신' 대신 '나', '나에게' 등 1인칭 시점을 사용하고, 문체는 친근한 '반말'로 작성해줘.\n2. flowerRecommendations는 서로 다른 메뉴로 3개를 생성해줘.\n3. shortMessages와 longMessages는 각각 5개씩 생성해줘.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sajuAnalysis: { type: Type.STRING },
              solution: { type: Type.STRING },
              flowerRecommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    menu: { type: Type.STRING },
                    reason: { type: Type.STRING },
                    effect: { type: Type.STRING }
                  },
                  required: ["menu", "reason", "effect"]
                }
              },
              shortMessages: { 
                type: Type.ARRAY,
                items: { 
                  type: Type.OBJECT,
                  properties: {
                    text: { type: Type.STRING },
                    effect: { type: Type.STRING }
                  },
                  required: ["text", "effect"]
                }
              },
              longMessages: { 
                type: Type.ARRAY,
                items: { 
                  type: Type.OBJECT,
                  properties: {
                    text: { type: Type.STRING },
                    effect: { type: Type.STRING }
                  },
                  required: ["text", "effect"]
                }
              }
            },
            required: ["sajuAnalysis", "solution", "flowerRecommendations", "shortMessages", "longMessages"]
          }
        }
      });

      const data = JSON.parse(response.text || "{}");
      setSajuResult(data);
    } catch (error) {
      console.error("Error generating saju reading:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF8F8] text-gray-900 font-sans selection:bg-rose-100">
      {/* Top Promo Banner */}
      <TopPromoBanner />

      {/* Header */}
      <header className="bg-white border-b border-rose-100 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 md:w-10 md:h-10 bg-rose-500 rounded-lg md:rounded-xl flex items-center justify-center text-white shadow-lg shadow-rose-200">
              <Flower size={20} className="md:w-6 md:h-6" />
            </div>
            <h1 className="text-base md:text-xl font-bold tracking-tight text-rose-600">도움플라워 <span className="hidden min-[400px]:inline text-gray-400 font-medium">타로</span></h1>
          </div>
          <nav className="flex gap-1 bg-rose-50 p-1 rounded-xl">
            <button 
              onClick={() => { setActiveMenu('tarot'); setQuestion(''); setTarotResult(null); setSajuResult(null); }}
              className={`px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all ${activeMenu === 'tarot' ? 'bg-white text-rose-600 shadow-sm' : 'text-rose-400 hover:text-rose-500'}`}
            >
              질문&타로
            </button>
            <button 
              onClick={() => { setActiveMenu('saju'); setQuestion(''); setTarotResult(null); setSajuResult(null); }}
              className={`px-3 md:px-4 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all ${activeMenu === 'saju' ? 'bg-white text-rose-600 shadow-sm' : 'text-rose-400 hover:text-rose-500'}`}
            >
              <span className="sm:hidden">사주 조언</span>
              <span className="hidden sm:inline">사주로 보는 고민 해결 조언</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 pb-24">
        {/* Intro Section */}
        <section className="mb-12 text-center px-2">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-block p-3 bg-rose-100 rounded-full text-rose-600 mb-4"
          >
            {activeMenu === 'tarot' ? <Sparkles size={24} /> : <MessageSquare size={24} />}
          </motion.div>
          <h2 className="text-2xl md:text-3xl font-extrabold mb-3 text-gray-800">
            {activeMenu === 'tarot' ? '꽃 처방전 타로' : '사주로 보는 고민 해결 조언'}
          </h2>
          <p className="text-sm md:text-base text-gray-500 max-w-lg mx-auto leading-relaxed">
            {activeMenu === 'tarot' 
              ? '궁금한 질문을 입력하고 타로 카드를 뽑아보세요. 당신에게 필요한 꽃과 조언을 전해드립니다.' 
              : '사주 정보를 입력하고 현재의 고민을 적어주세요. 사주 분석을 통한 맞춤 조언을 드립니다.'}
          </p>
        </section>

        {/* Input Section */}
        <section className="bg-white p-6 rounded-3xl shadow-xl shadow-rose-100/50 border border-rose-50 mb-8">
          {activeMenu === 'saju' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">생년월일</label>
                <input 
                  type="date" 
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="w-full p-3 rounded-xl border-2 border-rose-50 focus:border-rose-300 focus:ring-0 transition-all text-gray-700"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">태어난 시간 (선택)</label>
                <input 
                  type="time" 
                  value={birthTime}
                  onChange={(e) => setBirthTime(e.target.value)}
                  className="w-full p-3 rounded-xl border-2 border-rose-50 focus:border-rose-300 focus:ring-0 transition-all text-gray-700"
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">성별</label>
                  <div className="flex bg-rose-50 p-1 rounded-xl">
                    <button 
                      onClick={() => setGender('male')}
                      className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${gender === 'male' ? 'bg-white text-rose-600 shadow-sm' : 'text-rose-400'}`}
                    >남성</button>
                    <button 
                      onClick={() => setGender('female')}
                      className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${gender === 'female' ? 'bg-white text-rose-600 shadow-sm' : 'text-rose-400'}`}
                    >여성</button>
                  </div>
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">양력/음력</label>
                  <div className="flex bg-rose-50 p-1 rounded-xl">
                    <button 
                      onClick={() => setCalendarType('solar')}
                      className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${calendarType === 'solar' ? 'bg-white text-rose-600 shadow-sm' : 'text-rose-400'}`}
                    >양력</button>
                    <button 
                      onClick={() => setCalendarType('lunar')}
                      className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${calendarType === 'lunar' ? 'bg-white text-rose-600 shadow-sm' : 'text-rose-400'}`}
                    >음력</button>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="mb-4">
            <label className="block text-sm font-bold text-gray-700 mb-2 ml-1">
              {activeMenu === 'tarot' ? '당신의 질문은 무엇인가요?' : '어떤 고민이 있으신가요?'}
            </label>
            <textarea 
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={activeMenu === 'tarot' ? '예: 올해 연애운이 궁금해요, 이직을 해도 될까요?' : '예: 올해 전반적인 재물운이 궁금해요, 지금 하는 일이 저랑 잘 맞을까요?'}
              className="w-full p-4 rounded-2xl border-2 border-rose-50 focus:border-rose-300 focus:ring-0 transition-all resize-none h-32 text-gray-700"
            />
          </div>
          
          <div className="mb-6 flex items-center gap-3 bg-rose-50 p-3 rounded-2xl border border-rose-100">
            <button 
              onClick={() => setIsSelfGift(!isSelfGift)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus:outline-none ${isSelfGift ? 'bg-rose-500' : 'bg-gray-200'}`}
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isSelfGift ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
            <span className="text-xs md:text-sm font-bold text-rose-700 flex items-center gap-1 leading-tight">
              <Heart size={14} className={isSelfGift ? 'fill-rose-500' : ''} />
              나에게 선물하기 (행운의 메시지 & 확언 모드)
            </span>
          </div>

          <button 
            onClick={activeMenu === 'tarot' ? generateTarotReading : generateSajuReading}
            disabled={loading || !question.trim() || (activeMenu === 'saju' && !birthDate)}
            className="w-full bg-rose-500 hover:bg-rose-600 disabled:bg-rose-200 text-white font-bold py-4 rounded-2xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-rose-200"
          >
            {loading ? (
              <>
                <RefreshCw className="animate-spin" size={20} />
                AI가 분석 중...
              </>
            ) : (
              <>
                {activeMenu === 'tarot' ? '타로 카드 뽑기' : '조언 받기'}
                <ArrowRight size={20} />
              </>
            )}
          </button>
        </section>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {activeMenu === 'tarot' && tarotResult && (
            <motion.div 
              key="tarot-result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="grid md:grid-cols-2 gap-8 items-start">
                <div className="bg-white p-4 rounded-3xl shadow-lg border border-rose-50 flex flex-col items-center">
                  <div className="text-xs font-bold text-rose-400 mb-2 uppercase tracking-widest">Selected Card</div>
                  <img 
                    src={tarotResult.card.image} 
                    alt={tarotResult.card.name} 
                    className="w-full max-w-[260px] rounded-xl shadow-md mb-4"
                    referrerPolicy="no-referrer"
                  />
                  <h3 className="text-2xl font-black text-gray-800">{tarotResult.card.name}</h3>
                </div>
                
                <div className="space-y-6">
                  <div className="bg-white p-6 rounded-3xl shadow-lg border border-rose-50">
                    <h4 className="text-lg font-bold text-rose-600 mb-3 flex items-center gap-2">
                      <Sparkles size={18} /> 카드 풀이
                    </h4>
                    <p className="text-gray-600 leading-relaxed">{tarotResult.interpretation}</p>
                  </div>
                  
                  <div className="bg-rose-50 p-6 rounded-3xl border border-rose-100">
                    <h4 className="text-lg font-bold text-rose-700 mb-3 flex items-center gap-2">
                      <Zap size={18} /> 해결 방안
                    </h4>
                    <p className="text-gray-700 leading-relaxed font-medium">{tarotResult.solution}</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-8 rounded-3xl shadow-lg border border-rose-50">
                <div className="mb-8">
                  <h4 className="text-xl font-bold text-gray-800 mb-1">오늘의 꽃 처방전</h4>
                  <p className="text-gray-500 text-sm mb-6">당신의 상황에 가장 잘 어울리는 추천 메뉴입니다. 버튼을 눌러 상세 내용을 확인해보세요.</p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
                    {tarotResult.flowerRecommendations.map((rec, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedFlowerIdx(idx)}
                        className={`px-4 py-3 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 shadow-md ${selectedFlowerIdx === idx ? 'bg-rose-500 text-white shadow-rose-200 scale-105' : 'bg-rose-50 text-rose-400 hover:bg-rose-100'}`}
                      >
                        <Flower size={18} />
                        <span className="truncate">{rec.menu}</span>
                      </button>
                    ))}
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={selectedFlowerIdx}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="space-y-4"
                    >
                      <div className="p-6 bg-rose-50 rounded-2xl border border-rose-100">
                        <h5 className="text-sm font-bold text-rose-700 mb-2 flex items-center gap-2">
                          <Star size={14} /> 추천 이유
                        </h5>
                        <p className="text-gray-700 text-sm leading-relaxed">{tarotResult.flowerRecommendations[selectedFlowerIdx].reason}</p>
                      </div>

                      <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-100">
                        <h5 className="text-sm font-bold text-emerald-700 mb-2 flex items-center gap-2">
                          <Zap size={14} /> 기대 효과
                        </h5>
                        <p className="text-gray-700 text-sm leading-relaxed">{tarotResult.flowerRecommendations[selectedFlowerIdx].effect}</p>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="space-y-12">
                  <section>
                    <h5 className="text-sm font-bold text-rose-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <Zap size={16} /> 짧은 문장 (20자 이내)
                    </h5>
                    <div className="grid gap-3">
                      {tarotResult.shortMessages.map((msg, idx) => (
                        <div key={idx} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-rose-200 transition-colors group">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-gray-700 font-medium">{msg.text}</span>
                            <CopyButton text={msg.text} />
                          </div>
                          <div className="text-[11px] text-rose-400 font-bold flex items-center gap-1">
                            <Sparkles size={10} /> {msg.effect}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section>
                    <h5 className="text-sm font-bold text-rose-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <Heart size={16} /> 정성스러운 긴 문장 (200자)
                    </h5>
                    <div className="grid gap-4">
                      {tarotResult.longMessages.map((msg, idx) => (
                        <div key={idx} className="p-6 bg-gray-50 rounded-3xl border border-gray-100 hover:border-rose-200 transition-colors relative group">
                          <p className="text-gray-600 leading-relaxed mb-4">{msg.text}</p>
                          <div className="flex items-center justify-between">
                            <div className="text-[11px] text-rose-400 font-bold flex items-center gap-1">
                              <Sparkles size={10} /> {msg.effect}
                            </div>
                            <CopyButton text={msg.text} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
              <Banner />
            </motion.div>
          )}

          {activeMenu === 'saju' && sajuResult && (
            <motion.div 
              key="saju-result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="bg-white p-8 rounded-3xl shadow-lg border border-rose-50">
                <div className="mb-8 p-6 bg-rose-50 rounded-2xl border border-rose-100">
                  <h4 className="text-lg font-bold text-rose-700 mb-3 flex items-center gap-2">
                    <Sparkles size={18} /> 사주 분석
                  </h4>
                  <p className="text-gray-700 leading-relaxed">{sajuResult.sajuAnalysis}</p>
                </div>

                <div className="mb-8 p-6 bg-rose-50 rounded-2xl border border-rose-100">
                  <h4 className="text-lg font-bold text-rose-700 mb-3 flex items-center gap-2">
                    <Zap size={18} /> AI 솔루션
                  </h4>
                  <p className="text-gray-700 leading-relaxed">{sajuResult.solution}</p>
                </div>

                <div className="mb-8">
                  <h4 className="text-xl font-bold text-gray-800 mb-1">추천 꽃 메뉴</h4>
                  <p className="text-gray-500 text-sm mb-6">이 상황에 가장 적합한 꽃 선물입니다. 버튼을 눌러 상세 내용을 확인해보세요.</p>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
                    {sajuResult.flowerRecommendations.map((rec, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedFlowerIdx(idx)}
                        className={`px-4 py-3 rounded-2xl font-bold transition-all flex items-center justify-center gap-2 shadow-md ${selectedFlowerIdx === idx ? 'bg-rose-500 text-white shadow-rose-200 scale-105' : 'bg-rose-50 text-rose-400 hover:bg-rose-100'}`}
                      >
                        <Flower size={18} />
                        <span className="truncate">{rec.menu}</span>
                      </button>
                    ))}
                  </div>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={selectedFlowerIdx}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      className="space-y-4"
                    >
                      <div className="p-6 bg-rose-50 rounded-2xl border border-rose-100">
                        <h5 className="text-sm font-bold text-rose-700 mb-2 flex items-center gap-2">
                          <Star size={14} /> 추천 이유
                        </h5>
                        <p className="text-gray-700 text-sm leading-relaxed">{sajuResult.flowerRecommendations[selectedFlowerIdx].reason}</p>
                      </div>

                      <div className="p-6 bg-emerald-50 rounded-2xl border border-emerald-100">
                        <h5 className="text-sm font-bold text-emerald-700 mb-2 flex items-center gap-2">
                          <Zap size={14} /> 기대 효과
                        </h5>
                        <p className="text-gray-700 text-sm leading-relaxed">{sajuResult.flowerRecommendations[selectedFlowerIdx].effect}</p>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="space-y-12">
                  <section>
                    <h5 className="text-sm font-bold text-rose-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <Zap size={16} /> 짧은 문장 (25자 이내)
                    </h5>
                    <div className="grid gap-3">
                      {sajuResult.shortMessages.map((msg, idx) => (
                        <div key={idx} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:border-rose-200 transition-colors group">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-gray-700 font-medium">{msg.text}</span>
                            <CopyButton text={msg.text} />
                          </div>
                          <div className="text-[11px] text-rose-400 font-bold flex items-center gap-1">
                            <Sparkles size={10} /> {msg.effect}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section>
                    <h5 className="text-sm font-bold text-rose-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <Heart size={16} /> 정성스러운 긴 문장 (200자)
                    </h5>
                    <div className="grid gap-4">
                      {sajuResult.longMessages.map((msg, idx) => (
                        <div key={idx} className="p-6 bg-gray-50 rounded-3xl border border-gray-100 hover:border-rose-200 transition-colors relative group">
                          <p className="text-gray-600 leading-relaxed mb-4">{msg.text}</p>
                          <div className="flex items-center justify-between">
                            <div className="text-[11px] text-rose-400 font-bold flex items-center gap-1">
                              <Sparkles size={10} /> {msg.effect}
                            </div>
                            <CopyButton text={msg.text} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
              <Banner />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Features Section (Static) */}
        {!tarotResult && !sajuResult && !loading && (
          <section className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-12">
            {[
              { icon: <Truck size={20} />, label: "3시간 전국배송" },
              { icon: <Camera size={20} />, label: "배송사진 전송" },
              { icon: <Star size={20} />, label: "높은 재구매율" },
              { icon: <Gift size={20} />, label: "넉넉한 적립금" },
            ].map((feature, i) => (
              <div key={i} className="bg-white p-4 rounded-2xl border border-rose-50 flex flex-col items-center justify-center text-center gap-2 shadow-sm">
                <div className="text-rose-500">{feature.icon}</div>
                <span className="text-xs font-bold text-gray-600">{feature.label}</span>
              </div>
            ))}
          </section>
        )}
      </main>

      {/* Footer Banner (Sticky or at bottom) */}
      <footer className="bg-white border-t border-rose-100 py-8 mt-12">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-gray-400 text-sm mb-4">© 2024 도움플라워 타로 메시지. All rights reserved.</p>
          <div className="flex justify-center gap-6">
            <a href="https://help-flower.kr/" className="text-gray-400 hover:text-rose-500 transition-colors"><ExternalLink size={20} /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}
