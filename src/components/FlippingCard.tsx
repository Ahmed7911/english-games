import { useState , useEffect} from "react";
import MainCard from "./MainCard";

// ─── Data ─────────────────────────────────────────────────────────────────────
interface Question {
  id:           number;
  imageUrl:     string;
  imageLabel?:  string;       // shown under main card (optional, for teacher config)
  correctId:    number;       // which card id holds the correct answer
  cards: {
    id:     number;
    face1:  string;           // shown first (e.g. Arabic hint or number)
    face2:  string;           // revealed on flip (the English word)
  }[];
}

const QUESTIONS: Question[] = [
  {
    id:        1,
    imageUrl:  "https://images.unsplash.com/photo-1580582932707-520aed937b7b?w=800&q=80",
    correctId: 2,
    cards: [
      { id: 1, face1: "١", face2: "House"   },
      { id: 2, face1: "٢", face2: "School"  },
      { id: 3, face1: "٣", face2: "Garden"  },
    ],
  },
  {
    id:        2,
    imageUrl:  "https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&q=80",
    correctId: 1,
    cards: [
      { id: 1, face1: "١", face2: "Camera"  },
      { id: 2, face1: "٢", face2: "Phone"   },
      { id: 3, face1: "٣", face2: "Laptop"  },
    ],
  },
];

// ─── Single flipping card ─────────────────────────────────────────────────────
interface CardProps {
  face1:     string;
  face2:     string;
  state:     "idle" | "correct" | "wrong";  // feedback state
  onSelect:  () => void;
}

function SingleCard({ face1, face2, state, onSelect }: CardProps) {
  const [flipped, setFlipped] = useState(false);
useEffect(() => {
    if (!flipped) return;         // only run when flipped to face2
    if (state !== "idle") return; // don't flip back if already answered

    const timer = setTimeout(() => {
      setFlipped(false);
    }, 1000);

    return () => clearTimeout(timer); // cleanup if card is clicked again before 3s
  }, [flipped, state]);
  const borderColor =
    state === "correct" ? "border-emerald-500"  :
    state === "wrong"   ? "border-red-500"       :
                          "border-amber-500/20";

  const bgBack =
    state === "correct" ? "bg-emerald-900/60"   :
    state === "wrong"   ? "bg-red-900/60"        :
                          "bg-slate-800";

  return (
    <div
      className="relative w-40 h-52 cursor-pointer flex-shrink-0"
      style={{ perspective: "1000px" }}
      onClick={() => setFlipped((v) => !v)}
    >
      <div
        className="relative w-full h-full transition-transform duration-600"
        style={{
          transformStyle: "preserve-3d",
          transform:       flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          transitionDuration: "600ms",
        }}
      >
        {/* Face 1 — front */}
        <div
          className={`absolute inset-0 rounded-2xl
            bg-slate-900 ${borderColor} border-2
            shadow-xl shadow-black/40
            flex flex-col items-center justify-center gap-3 p-4`}
          style={{ backfaceVisibility: "hidden" }}
        >
          <h1 className="text-4xl font-extrabold text-slate-100">{face1}</h1>
          <span className="text-[10px] text-amber-400/60 tracking-wide">
            انقر للكشف ↩
          </span>
        </div>

        {/* Face 2 — back */}
        <div
          className={`absolute inset-0 rounded-2xl
            ${bgBack} ${borderColor} border-2
            shadow-xl shadow-black/40
            flex flex-col items-center justify-center gap-4 p-4`}
          style={{
            backfaceVisibility: "hidden",
            transform:           "rotateY(180deg)",
          }}
        >
          <h1 className={`text-xl font-bold text-center leading-snug
            ${state === "correct" ? "text-emerald-300" :
              state === "wrong"   ? "text-red-300"     : "text-amber-400"}`}>
            {face2}
          </h1>

          {/* State icons */}
          {state === "correct" && (
            <span className="text-3xl">✅</span>
          )}
          {state === "wrong" && (
            <span className="text-3xl">❌</span>
          )}

          {/* Select button — only when idle */}
          {state === "idle" && (
            <button
              className="px-4 py-2 bg-amber-500 hover:bg-amber-400
                text-slate-900 text-xs font-bold rounded-xl
                shadow-lg shadow-amber-500/30 transition-colors duration-150"
              onClick={(e) => {
                e.stopPropagation();
                onSelect();
              }}
            >
              هذه إجابتي ✓
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main game component ──────────────────────────────────────────────────────
export default function FlippingCardGame() {
  const [questionIndex, setQuestionIndex] = useState(0);
  const [cardStates,    setCardStates]    = useState<Record<number, "idle" | "correct" | "wrong">>({});
  const [answered,      setAnswered]      = useState(false);
  const [score,         setScore]         = useState(0);
  const [finished,      setFinished]      = useState(false);

  const question = QUESTIONS[questionIndex];

  const handleSelect = (cardId: number) => {
    if (answered) return;

    const isCorrect = cardId === question.correctId;

    // Mark every card
    const newStates: Record<number, "idle" | "correct" | "wrong"> = {};
    question.cards.forEach((c) => {
      newStates[c.id] = c.id === question.correctId ? "correct" : "wrong";
    });

    setCardStates(newStates);
    setAnswered(true);
    if (isCorrect) setScore((s) => s + 1);
  };

  const handleNext = () => {
    if (questionIndex + 1 >= QUESTIONS.length) {
      setFinished(true);
      return;
    }
    setQuestionIndex((i) => i + 1);
    setCardStates({});
    setAnswered(false);
  };

  const handleRestart = () => {
    setQuestionIndex(0);
    setCardStates({});
    setAnswered(false);
    setScore(0);
    setFinished(false);
  };

  // ── Finished screen ─────────────────────────────────────────────────────────
  if (finished) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-6 p-8">
        <span className="text-6xl">🎉</span>
        <h1 className="text-3xl font-extrabold text-slate-100">انتهت الأسئلة!</h1>
        <div className="bg-slate-900 border border-amber-500/20 rounded-2xl px-10 py-6 text-center">
          <p className="text-slate-400 text-sm mb-1">نتيجتك</p>
          <p className="text-5xl font-extrabold text-amber-400">
            {score} / {QUESTIONS.length}
          </p>
        </div>
        <button
          onClick={handleRestart}
          className="px-8 py-3 bg-amber-500 hover:bg-amber-400
            text-slate-900 font-bold rounded-xl transition-colors"
        >
          إعادة المحاولة 🔄
        </button>
      </div>
    );
  }

  // ── Game screen ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center gap-10 p-8">

      {/* Progress + score */}
      <div className="flex items-center gap-4 w-full max-w-lg">
        <span className="text-xs text-slate-500">
          {questionIndex + 1} / {QUESTIONS.length}
        </span>
        <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-amber-500 rounded-full transition-all duration-500"
            style={{ width: `${((questionIndex + 1) / QUESTIONS.length) * 100}%` }}
          />
        </div>
        <span className="text-xs text-amber-400 font-semibold">
          {score} ✓
        </span>
      </div>

      {/* Main card — centred image */}
      <MainCard imageUrl={question.imageUrl} />

      {/* Feedback message */}
      {answered && (
        <div className={`text-sm font-semibold px-5 py-2.5 rounded-xl border
          ${cardStates[question.correctId] === "correct"
            ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
            : "bg-red-500/10 border-red-500/30 text-red-400"}`}>
          {Object.values(cardStates).some((s, _, arr) => s === "correct") &&
          cardStates[question.cards.find((c) => c.id === question.correctId)!.id] === "correct"
            ? "إجابة صحيحة! 🎉"
            : `الإجابة الصحيحة: ${question.cards.find((c) => c.id === question.correctId)?.face2}`
          }
        </div>
      )}

      {/* Three flipping cards in a row */}
      <div className="flex flex-row items-center justify-center gap-5 flex-wrap">
        {question.cards.map((card) => (
          <SingleCard
            key={card.id}
            face1={card.face1}
            face2={card.face2}
            state={cardStates[card.id] ?? "idle"}
            onSelect={() => handleSelect(card.id)}
          />
        ))}
      </div>

      {/* Next button — appears after answering */}
      {answered && (
        <button
          onClick={handleNext}
          className="px-8 py-3 bg-slate-800 hover:bg-slate-700 border border-white/8
            text-slate-200 font-semibold rounded-xl transition-colors duration-150"
        >
          {questionIndex + 1 >= QUESTIONS.length ? "عرض النتيجة 🏆" : "السؤال التالي ←"}
        </button>
      )}

    </div>
  );
}
