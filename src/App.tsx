/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, X, Instagram, Phone, Send, Info } from 'lucide-react';
import { cn } from './lib/utils';
import { submitResponse } from './lib/firebase';

import nagatoImg from './assets/nagato.jpg';
import tsukuyomiVideo from './assets/infinite-tsukuyomi-naruto.960x540.mp4';

// --- Specialized Components ---

const AkatsukiCloud = ({ className, ...props }: React.SVGProps<SVGSVGElement>) => (
  <svg
    viewBox="0 0 100 60"
    fill="currentColor"
    className={cn("akatsuki-cloud", className)}
    {...props}
  >
    <path d="M20 40 Q10 40 10 30 Q10 20 25 20 Q30 5 50 5 Q70 5 75 20 Q90 20 90 35 Q90 50 70 50 L30 50 Q20 50 20 40" />
    <path 
      d="M30 45 Q40 35 55 45" 
      fill="none" 
      stroke="rgba(255,255,255,0.3)" 
      strokeWidth="1" 
    />
  </svg>
);

const Shuriken = ({ style, speed, delay }: { style: React.CSSProperties; speed: number; delay: number; key?: React.Key }) => (
  <motion.div
    style={style}
    className="absolute pointer-events-none opacity-20"
    initial={{ y: '-10vh', rotate: 0 }}
    animate={{
      rotate: 360,
      y: '110vh',
    }}
    transition={{
      rotate: { duration: 4, repeat: Infinity, ease: "linear" },
      y: { duration: speed, repeat: Infinity, ease: "linear", delay: delay }
    }}
  >
    <svg width="30" height="30" viewBox="0 0 100 100" fill="gray">
      <path d="M50 0 L60 40 L100 50 L60 60 L50 100 L40 60 L0 50 L40 40 Z" />
      <circle cx="50" cy="50" r="10" fill="darkred" />
    </svg>
  </motion.div>
);

const NagatoIcon = ({ className }: { className?: string }) => (
  <div className={cn("relative w-32 h-32 rounded-full border-4 border-[#B19CD9] rinnegan-glow overflow-hidden mb-6", className)}>
    <img 
      src={nagatoImg} 
      alt="Nagato" 
      className="w-full h-full object-cover"
      referrerPolicy="no-referrer"
    />
  </div>
);

// --- Main Application ---

type Path = 'introvert' | 'extrovert' | null;

interface FormData {
  name: string;
  path: Path;
  q2: string;
  q3: string;
  q4: string;
  q5: string;
  contact: {
    number: string;
    instagram: string;
    telegram: string;
  };
}

export default function App() {
  const [step, setStep] = useState<'intro' | 'logic' | 'questions' | 'contact' | 'success' | 'rejected' | 'stopped'>('intro');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    path: null,
    q2: '',
    q3: '',
    q4: '',
    q5: '',
    contact: {
      number: '',
      instagram: '',
      telegram: '',
    }
  });
  const [loading, setLoading] = useState(false);

  // Background shurikens
  const [shurikens, setShurikens] = useState<{ id: number; style: any; speed: number; delay: number }[]>([]);
  useEffect(() => {
    setShurikens(Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      style: {
        left: `${Math.random() * 100}%`,
        scale: 0.3 + Math.random() * 0.5,
      },
      speed: 12 + Math.random() * 15,
      delay: -Math.random() * 25,
    })));
  }, []);

  const handleStart = (answer: boolean) => {
    if (answer) {
      setStep('logic');
    } else {
      setStep('stopped');
    }
  };

  const handlePathSelection = (path: Path) => {
    setFormData(prev => ({ ...prev, path }));
    setStep('questions');
    setCurrentQuestionIndex(2); // Since Q0 and Q1 are already done
  };

  const handleQuestionSubmit = (value: string) => {
    const qKey = `q${currentQuestionIndex}` as keyof FormData;
    
    // Eligibility check for extroverts on Q2
    if (formData.path === 'extrovert' && currentQuestionIndex === 2) {
      const friendCount = parseInt(value);
      if (!isNaN(friendCount) && friendCount > 5) {
        setStep('rejected');
        return;
      }
    }

    // Eligibility check for extroverts on Q3
    if (formData.path === 'extrovert' && currentQuestionIndex === 3) {
      const lowerVal = value.toLowerCase();
      const isEligible = lowerVal.includes('parent') || lowerVal.includes('female') || lowerVal.includes('mom') || lowerVal.includes('dad');
      const isMaleFriend = lowerVal.includes('male') || lowerVal.includes('boy') || lowerVal.includes('guy') || lowerVal.includes('brother') || lowerVal.includes('friend');
      
      // Rejection logic for male friends if not other mentioned eligible categories
      if (isMaleFriend && !isEligible) {
        setStep('rejected');
        return;
      }
    }

    setFormData(prev => ({ ...prev, [qKey]: value }));
    
    if (currentQuestionIndex < 5) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setStep('contact');
    }
  };

  const handleFinalSubmit = async () => {
    setLoading(true);
    try {
      await submitResponse(formData);
      setStep('success');
    } catch (error) {
      alert("The world shall know pain... (Submission failed)");
    } finally {
      setLoading(false);
    }
  };

  const introvertQuestions = [
    "", // index 0
    "", // index 1
    "How many friends do you actually have?",
    "How many friends do you talk to daily to share your daily hustle or fun?",
    "When you feel alone, to whom do you talk, or what do you do to remove loneliness?",
    "What does a bestie mean to you?"
  ];

  const extrovertQuestions = [
    "", // index 0
    "", // index 1
    "How many friends do you actually have? (Just a rough estimate is fine)",
    "To whom do you talk daily to share all your feelings and hustle?",
    "When you feel alone, to whom do you talk, or what do you do to remove loneliness?",
    "What does a bestie mean to you?"
  ];

  const getQuestionText = () => {
    return formData.path === 'introvert' 
      ? introvertQuestions[currentQuestionIndex] 
      : extrovertQuestions[currentQuestionIndex];
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Video */}
      <video
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none z-0"
      >
        <source src={tsukuyomiVideo} type="video/mp4" />
      </video>
      
      {/* Overlay to darken and add dramatic depth */}
      <div className="absolute inset-0 bg-black/65 backdrop-blur-[1px] pointer-events-none z-0" />

      {/* Background Shurikens */}
      {shurikens.map(s => (
        <Shuriken key={s.id} style={s.style} speed={s.speed} delay={s.delay} />
      ))}

      <AnimatePresence mode="wait">
        {/* Step: Intro (Q0) */}
        {step === 'intro' && (
          <motion.div
            key="intro"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="z-10 text-center max-w-lg"
          >
            <div className="flex justify-center mb-8">
              <NagatoIcon />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-6 text-red-100 drop-shadow-lg tracking-tight">
              Pain's Bestie Agreement
            </h1>
            <p className="text-xl mb-10 text-red-200">
              "Do you want to be Pain's Bestie? "
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleStart(true)}
                className="relative group px-12 py-4 bg-red-600 rounded-full font-bold text-lg"
              >
                <AkatsukiCloud className="absolute -top-6 -left-6 w-12 h-12 text-red-800 opacity-50 group-hover:opacity-100 transition-opacity" />
                Yes, I do I think
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleStart(false)}
                className="px-12 py-4 bg-black/40 border border-red-900 rounded-full font-bold text-lg"
              >
                No.
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* Step: Path Selection (Q1) */}
        {step === 'logic' && (
          <motion.div
            key="logic"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="z-10 text-center max-w-lg"
          >
            <h2 className="text-3xl font-bold mb-8 text-red-100 italic">
              "Are you an introvert or extrovert?"
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <motion.button
                whileHover={{ scale: 1.05, backgroundColor: '#450a0a' }}
                onClick={() => handlePathSelection('introvert')}
                className="p-8 rounded-2xl bg-red-950/60 border border-red-800 flex flex-col items-center gap-4 group"
              >
                <div className="w-16 h-16 rounded-full bg-red-900/50 flex items-center justify-center group-hover:rotate-12 transition-transform text-3xl">
                  😶‍🌫️
                </div>
                <span className="font-bold text-xl">Introvert</span>
                <p className="text-sm text-red-400">Silent observer of the world's pain.</p>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05, backgroundColor: '#450a0a' }}
                onClick={() => handlePathSelection('extrovert')}
                className="p-8 rounded-2xl bg-red-950/60 border border-red-800 flex flex-col items-center gap-4 group"
              >
                <div className="w-16 h-16 rounded-full bg-red-900/50 flex items-center justify-center group-hover:-rotate-12 transition-transform text-3xl">
                  😈
                </div>
                <span className="font-bold text-xl">Extrovert</span>
                <p className="text-sm text-red-400">Speaker against everything </p>
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* Step: Questions */}
        {step === 'questions' && (
          <motion.div
            key="questions"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="z-10 w-full max-w-xl bg-black/40 p-8 rounded-3xl border border-red-950 backdrop-blur-sm"
          >
            <div className="flex justify-between items-center mb-10">
              <span className="text-red-500 font-bold uppercase tracking-widest text-sm">Question {currentQuestionIndex - 1} / 4</span>
              <AkatsukiCloud className="w-10 h-6 text-red-700 opacity-30" />
            </div>
            <h3 className="text-2xl font-bold mb-8 text-red-100 min-h-[4rem]">
              {getQuestionText()}
            </h3>
            <textarea
              autoFocus
              className="w-full bg-red-950/30 border border-red-900/50 rounded-xl p-4 text-red-100 focus:outline-none focus:border-red-600 transition-colors mb-8 min-h-[120px] resize-none"
              placeholder="Speak your truth..."
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleQuestionSubmit((e.target as HTMLTextAreaElement).value);
                  (e.target as HTMLTextAreaElement).value = '';
                }
              }}
            />
            <div className="flex justify-end">
              <button
                onClick={() => {
                  const el = document.querySelector('textarea') as HTMLTextAreaElement;
                  handleQuestionSubmit(el.value);
                  el.value = '';
                }}
                className="bg-red-700 hover:bg-red-600 text-white px-8 py-3 rounded-full font-bold flex items-center gap-2 group transition-all"
              >
                Next
                <Send className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </motion.div>
        )}

        {/* Step: Contact Section */}
        {step === 'contact' && (
          <motion.div
            key="contact"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="z-10 w-full max-w-md bg-black/60 p-10 rounded-3xl border border-red-900 shadow-2xl"
          >
            <h2 className="text-3xl font-bold mb-2 text-red-100">Final Step</h2>
            <p className="text-red-400 mb-8 text-sm italic">
              "Tell me your name and how I can find you."
            </p>
            
            <div className="space-y-6 mb-10">
              <div className="relative">
                <Info className="absolute left-4 top-1/2 -translate-y-1/2 text-red-500 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Mention your name (Mandatory)"
                  className="w-full bg-red-950/20 border border-red-900/30 rounded-xl py-4 pl-12 pr-4 text-red-100 focus:outline-none focus:border-red-600"
                  value={formData.name}
                  onChange={e => setFormData(p => ({ ...p, name: e.target.value }))}
                />
              </div>
              <p className="text-xs text-red-500 uppercase tracking-widest font-bold">Mandatory: Provide at least one</p>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-red-500 w-5 h-5" />
                <input
                  type="text"
                  placeholder="WhatsApp No."
                  className="w-full bg-red-950/20 border border-red-900/30 rounded-xl py-4 pl-12 pr-4 text-red-100 focus:outline-none focus:border-red-600"
                  value={formData.contact.number}
                  onChange={e => setFormData(p => ({ ...p, contact: { ...p.contact, number: e.target.value } }))}
                />
              </div>
              <div className="relative">
                <Instagram className="absolute left-4 top-1/2 -translate-y-1/2 text-red-500 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Insta ID"
                  className="w-full bg-red-950/20 border border-red-900/30 rounded-xl py-4 pl-12 pr-4 text-red-100 focus:outline-none focus:border-red-600"
                  value={formData.contact.instagram}
                  onChange={e => setFormData(p => ({ ...p, contact: { ...p.contact, instagram: e.target.value } }))}
                />
              </div>
              <div className="relative">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-red-500 font-bold">@</div>
                <input
                  type="text"
                  placeholder="Telegram ID"
                  className="w-full bg-red-950/20 border border-red-900/30 rounded-xl py-4 pl-12 pr-4 text-red-100 focus:outline-none focus:border-red-600"
                  value={formData.contact.telegram}
                  onChange={e => setFormData(p => ({ ...p, contact: { ...p.contact, telegram: e.target.value } }))}
                />
              </div>
            </div>

            <motion.button
              disabled={loading || !formData.name || (!formData.contact.number && !formData.contact.instagram && !formData.contact.telegram)}
              whileHover={{ scale: formData.name && (formData.contact.number || formData.contact.instagram || formData.contact.telegram) ? 1.02 : 1 }}
              whileTap={{ scale: formData.name && (formData.contact.number || formData.contact.instagram || formData.contact.telegram) ? 0.98 : 1 }}
              onClick={handleFinalSubmit}
              className={cn(
                "w-full relative group py-5 rounded-2xl font-bold text-xl overflow-hidden shadow-[0_0_20px_rgba(185,28,28,0.4)] transition-all",
                (formData.name && (formData.contact.number || formData.contact.instagram || formData.contact.telegram))
                  ? "bg-red-700 opacity-100"
                  : "bg-gray-800 opacity-50 cursor-not-allowed"
              )}
            >
              <AkatsukiCloud className="absolute -top-4 -right-4 w-16 h-16 text-red-900/40" />
              {loading ? "Submitting to the Six Paths..." : "Submit Answers"}
            </motion.button>
          </motion.div>
        )}

        {/* Step: Success */}
        {step === 'success' && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="z-10 text-center"
          >
            <div className="mb-8 flex justify-center">
              <div className="w-24 h-24 rounded-full bg-green-900/50 flex items-center justify-center border-4 border-green-500 animate-pulse">
                <Sparkles className="w-12 h-12 text-green-400" />
              </div>
            </div>
            <h1 className="text-3xl font-bold text-white mb-4 italic">Your response is submitted successfully.</h1>
            <p className="text-xl text-red-200">I'll tell you if you can be my bestie or not 😅</p>
          </motion.div>
        )}

        {/* Step: Rejected */}
        {step === 'rejected' && (
          <motion.div
            key="rejected"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="z-10 text-center max-w-md"
          >
            <X className="w-20 h-20 text-red-600 mx-auto mb-8" />
            <h2 className="text-3xl font-bold text-red-100 mb-6">Sorry, you’re not eligible to be a best friend.</h2>
            <p className="text-red-400">One must understand true isolation to understand Pain.</p>
            <button 
              onClick={() => window.location.reload()}
              className="mt-10 text-red-500 hover:underline font-bold"
            >
              Retry (if you dare)
            </button>
          </motion.div>
        )}

        {/* Step: Stopped (Q0 No) */}
        {step === 'stopped' && (
          <motion.div
            key="stopped"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="z-10 text-center"
          >
            <h2 className="text-4xl font-bold text-red-100 mb-8 italic">“Why are you here then? 😑”</h2>
            <button 
              onClick={() => window.location.reload()}
              className="text-red-500 hover:underline font-bold text-xl"
            >
              Leave this place.
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Info */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        className="fixed bottom-6 flex items-center gap-2 text-xs text-red-400/50 uppercase tracking-widest"
      >
        <Info className="w-3 h-3" />
        Admin Access: Check Firebase Console responses collection
      </motion.div>
    </div>
  );
}
