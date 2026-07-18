interface MainCardProps {
  imageUrl: string;
  label?:   string;
}

export default function MainCard({ imageUrl, label }: MainCardProps) {
  return (
    <div className="flex flex-col items-center gap-3">
      <p className="text-xs text-slate-500 tracking-widest uppercase font-semibold">
        ما الكلمة المناسبة لهذه الصورة؟
      </p>
      <div className="w-64 h-56 rounded-2xl overflow-hidden
        border-2 border-amber-500/30
        shadow-2xl shadow-amber-500/10">
        <img
          src={imageUrl}
          alt="الصورة الرئيسية"
          className="w-full h-full object-cover"
        />
      </div>
      {label && (
        <span className="text-sm text-amber-400 font-semibold">{label}</span>
      )}
    </div>
  );
}
