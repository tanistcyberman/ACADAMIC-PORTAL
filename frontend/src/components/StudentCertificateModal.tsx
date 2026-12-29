import React from 'react';
import { Award, Printer, X, Shield, CheckCircle2 } from 'lucide-react';
import { formatSectionLabel, hasGrade9Section } from '../utils/section';

interface StudentCertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: {
    fullName: string;
    fullNameAmharic: string;
    studentCode: string;
    gradeLevel: number;
    section?: string | null;
    status: string;
  };
  averageScore: number;
  academicYear?: string;
}

export const StudentCertificateModal: React.FC<StudentCertificateModalProps> = ({
  isOpen,
  onClose,
  student,
  averageScore,
  academicYear = '2026 ዓ.ም'
}) => {
  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const nextGrade = student.gradeLevel + 1;
  const certificateSerial = `EN-KUS-CERT-2026-${student.studentCode}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/70 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl border-4 border-[#d4af37] shadow-2xl w-full max-w-3xl overflow-hidden relative my-auto">
        
        {/* Top Control Bar (Non-printable) */}
        <div className="print:hidden bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#d4af37]" />
            <span className="font-bold text-sm text-slate-100 font-['Noto_Sans_Ethiopic']">
              ኦፊሴላዊ የትምህርት ማጠቃለያ የምስክር ወረቀት
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#d4af37] hover:bg-[#c49f2e] text-navy-950 font-semibold text-xs shadow-sm transition-colors duration-150 font-['Noto_Sans_Ethiopic']"
            >
              <Printer className="w-4 h-4" />
              <span>አትም / አውርድ</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Certificate Printable Body */}
        <div className="p-6 sm:p-10 relative bg-[#fffdfa] text-slate-900 select-none">
          
          {/* Ornate Double Golden Border Frame */}
          <div className="border-4 border-[#d4af37] p-5 sm:p-8 rounded-2xl relative shadow-inner">
            <div className="border border-[#b48a1e]/60 p-4 sm:p-6 rounded-xl relative">
              
              {/* Corner Cross Motifs */}
              <div className="absolute top-2 left-2 text-[#b48a1e] font-serif text-lg font-bold">✟</div>
              <div className="absolute top-2 right-2 text-[#b48a1e] font-serif text-lg font-bold">✟</div>
              <div className="absolute bottom-2 left-2 text-[#b48a1e] font-serif text-lg font-bold">✟</div>
              <div className="absolute bottom-2 right-2 text-[#b48a1e] font-serif text-lg font-bold">✟</div>

              {/* Watermark Background Seal */}
              <div className="absolute inset-0 flex items-center justify-center opacity-[0.04] pointer-events-none">
                <img src="/logo.jpg" alt="Watermark" className="w-96 h-96 object-contain rounded-full" />
              </div>

              {/* Certificate Header */}
              <div className="text-center space-y-2 mb-6">
                <img
                  src="/logo.jpg"
                  alt="እንጦጦ መንበረ ንግሥት ቁስቋም ማርያም ቤ/ክ"
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-full object-cover ring-4 ring-[#d4af37]/80 shadow-md mx-auto"
                />
                
                <h2 className="text-lg sm:text-2xl font-black text-navy-950 font-['Noto_Sans_Ethiopic'] tracking-wide">
                  በኢትዮጵያ ኦርቶዶክስ ተዋሕዶ ቤተክርስቲያን
                </h2>
                <h3 className="text-base sm:text-xl font-extrabold text-[#996515] font-['Noto_Sans_Ethiopic']">
                  እንጦጦ መንበረ ንግሥት ቁስቋም ማርያም ቤተ ክርስቲያን
                </h3>
                <p className="text-xs sm:text-sm font-bold text-slate-700 font-['Noto_Sans_Ethiopic']">
                  የሰንበት ትምህርት ቤት የተከታታይ ትምህርት ክትትል ክፍል
                </p>

                <div className="py-2">
                  <span className="inline-block px-5 py-1.5 rounded-full bg-[#d4af37] text-navy-950 font-extrabold text-xs sm:text-sm shadow tracking-wider uppercase">
                    የትምህርት ማጠቃለያና የማለፊያ የምስክር ወረቀት
                  </span>
                  <div className="text-[10px] sm:text-xs text-slate-500 font-serif italic mt-1">
                    Certificate of Academic Completion and Promotion
                  </div>
                </div>

                <div className="text-[10px] font-mono text-slate-400 font-bold">
                  ተ.ቁ (Serial No): <span className="text-navy-900">{certificateSerial}</span>
                </div>
              </div>

              {/* Certificate Recipient Text */}
              <div className="text-center my-6 space-y-4 max-w-xl mx-auto font-['Noto_Sans_Ethiopic'] text-slate-800">
                <p className="text-xs sm:text-sm leading-relaxed">
                  ይህ የምስክር ወረቀት ለተማሪ{' '}
                  <span className="font-black text-navy-950 text-base sm:text-lg border-b-2 border-[#d4af37] px-2 inline-block">
                    {student.fullNameAmharic || student.fullName}
                  </span>
                  {' '}(የተማሪ መለያ ቁጥር፡ <span className="font-mono font-bold">{student.studentCode}</span>) የተሰጠ ሲሆን፤
                </p>

                <p className="text-xs sm:text-sm leading-relaxed">
                  በ<span className="font-bold text-[#996515]">{academicYear}</span> የትምህርት ዘመን በክፍሉ የተሰጡ የትምህርት ዓይነቶችን በሙሉ ተከታትሎ/ላ በአማካይ ውጤት{' '}
                  <span className="font-extrabold text-navy-950 text-base bg-amber-100/70 px-2 py-0.5 rounded-md border border-[#d4af37]/60">
                    {averageScore}%
                  </span>{' '}
                  በማስመዝገብ የ<span className="font-black text-navy-950">{student.gradeLevel}ኛ ክፍል{hasGrade9Section(student.gradeLevel, student.section) ? ` (${formatSectionLabel(student.gradeLevel, student.section)})` : ''}</span> ትምህርቱን/ቷን በከፍተኛ ውጤት አጠናቆ/ቃ ወደ{' '}
                  <span className="font-black text-[#996515] text-sm sm:text-base underline decoration-[#d4af37] decoration-2">
                    {nextGrade}ኛ ክፍል
                  </span>{' '}
                  የተሸጋገረ/ች መሆኑን እናረጋግጣለን።
                </p>

                <p className="text-xs text-slate-600 italic">
                  &ldquo;እግዚአብሔርን መፍራት የጥበብ መጀመሪያ ነው፤ ለሚያደርጓትም ሁሉ በጎ ማስተዋል አላቸው።&rdquo; (መዝ 110:10)
                </p>
              </div>

              {/* 3 Official Signatures */}
              <div className="grid grid-cols-3 gap-3 pt-8 pb-3 mt-6 border-t border-[#d4af37]/40 text-center font-['Noto_Sans_Ethiopic']">
                <div>
                  <div className="h-10 sm:h-12 border-b border-dashed border-slate-400 mb-2 flex items-end justify-center">
                    <span className="text-[10px] text-slate-400 italic">ፊርማ</span>
                  </div>
                  <h5 className="font-bold text-xs text-navy-950">የክፍሉ ኃላፊ / ሰብሳቢ</h5>
                  <p className="text-[10px] text-slate-500">Department Chairperson</p>
                </div>

                <div>
                  <div className="h-10 sm:h-12 border-b border-dashed border-slate-400 mb-2 flex items-end justify-center">
                    <span className="text-[10px] text-slate-400 italic">ፊርማ</span>
                  </div>
                  <h5 className="font-bold text-xs text-navy-950">የትምህርት አስተባባሪ</h5>
                  <p className="text-[10px] text-slate-500">Academic Coordinator</p>
                </div>

                <div>
                  <div className="h-10 sm:h-12 border-b border-dashed border-slate-400 mb-2 flex items-end justify-center">
                    <span className="text-[10px] text-slate-400 italic">ፊርማ</span>
                  </div>
                  <h5 className="font-bold text-xs text-navy-950">የመንፈሳዊ መምህር / ቄስ</h5>
                  <p className="text-[10px] text-slate-500">Spiritual Instructor</p>
                </div>
              </div>

              {/* Bottom Official Seal Badge */}
              <div className="text-center pt-3 text-[10px] text-slate-400 font-mono">
                ማኅተም (Official Stamp) • እንጦጦ መንበረ ንግሥት ቁስቋም ማርያም ቤ/ክ የተከታታይ ትምህርት ክፍል
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default StudentCertificateModal;