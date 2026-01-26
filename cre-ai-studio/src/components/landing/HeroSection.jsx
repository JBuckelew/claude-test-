import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from '@/utils';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Logo URL for CRE Daily
const CRE_DAILY_LOGO = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68a7d83d574299e5af5ccbd3/f61f154d1_cre-daily-logo.png";

// 5 Different Badge Design Options
const BadgeDesign1 = () => (
  // Design 1: Clean & Minimal - Simple white border with subtle glow
  <div className="inline-flex items-center gap-4 px-6 py-3 rounded-full border-2 border-white/30 bg-white/5 backdrop-blur-sm">
    <span className="text-white text-base font-medium">In Partnership with</span>
    <img src={CRE_DAILY_LOGO} alt="CRE Daily" className="h-7 object-contain" />
  </div>
);

const BadgeDesign2 = () => (
  // Design 2: Golden Accent - Premium gold/amber styling
  <div className="inline-flex items-center gap-4 px-6 py-3 rounded-lg bg-gradient-to-r from-amber-500/20 via-yellow-500/10 to-amber-500/20 border border-amber-400/40 shadow-lg shadow-amber-500/20">
    <span className="text-amber-100 text-base font-semibold tracking-wide">In Partnership with</span>
    <div className="w-px h-6 bg-amber-400/50"></div>
    <img src={CRE_DAILY_LOGO} alt="CRE Daily" className="h-8 object-contain" />
  </div>
);

const BadgeDesign3 = () => (
  // Design 3: Stacked Vertical - Logo on top, text below
  <div className="inline-flex flex-col items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-b from-white/10 to-white/5 border border-white/20 backdrop-blur-sm">
    <span className="text-slate-400 text-xs font-medium uppercase tracking-widest">In Partnership with</span>
    <img src={CRE_DAILY_LOGO} alt="CRE Daily" className="h-10 object-contain" />
  </div>
);

const BadgeDesign4 = () => (
  // Design 4: Bold & Modern - Strong gradient with vibrant colors
  <div className="relative inline-flex items-center gap-4 px-7 py-4 rounded-xl overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-r from-blue-600/30 via-indigo-600/30 to-purple-600/30" />
    <div className="absolute inset-0 border-2 border-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 rounded-xl" style={{WebkitMask: 'linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0)', WebkitMaskComposite: 'xor', maskComposite: 'exclude', padding: '2px'}} />
    <span className="relative text-white text-lg font-bold">In Partnership with</span>
    <img src={CRE_DAILY_LOGO} alt="CRE Daily" className="relative h-9 object-contain" />
  </div>
);

const BadgeDesign5 = () => (
  // Design 5: Sleek Tag - Minimal tag-style with accent line
  <div className="inline-flex items-center">
    <div className="w-1 h-10 bg-gradient-to-b from-blue-400 via-purple-400 to-pink-400 rounded-full mr-4"></div>
    <div className="flex items-center gap-3">
      <span className="text-slate-300 text-sm font-medium">In Partnership with</span>
      <img src={CRE_DAILY_LOGO} alt="CRE Daily" className="h-7 object-contain" />
    </div>
  </div>
);

export default function HeroSection() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    company: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentWord, setCurrentWord] = useState(0);
  const [selectedDesign, setSelectedDesign] = useState(1);
  const words = ["Skills", "Company", "Future"];

  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentWord((prev) => (prev + 1) % words.length);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.first_name || !formData.last_name || !formData.email || !formData.company) {
      alert("Please fill in all fields");
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Save to database
      await base44.entities.ContactSignup.create({
        first_name: formData.first_name,
        last_name: formData.last_name,
        email: formData.email,
        company: formData.company,
        source: "hero_signup"
      });
      
      // Download the AI Primer PDF
      const pdfUrl = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68a7d83d574299e5af5ccbd3/ec97862b9_CREAIStudio-AIPrimer.pdf";
      const link = document.createElement('a');
      link.href = pdfUrl;
      link.download = 'CRE-AI-Studio-AI-Primer.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Show success message
      alert("Success! Your free AI Primer guide is downloading now. Check your downloads folder.");
      setFormData({ first_name: "", last_name: "", email: "", company: "" });
      setIsDialogOpen(false);
      setIsSubmitting(false);
    } catch (error) {
      console.error('Hero signup error:', error);
      alert("There was an error. Please try again.");
      setIsSubmitting(false);
    }
  };

  return (
    <section className="bg-slate-900 py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-7xl px-6 sm:px-12 lg:px-16">
        
        <style>{`
          @keyframes scroll {
            0% { transform: translateX(0); }
            100% { transform: translateX(-50%); }
          }
        `}</style>
        
        <div className="flex flex-col items-start justify-start min-h-[70vh] py-10 sm:py-16">
          <div className="flex-1 flex items-center justify-start w-full">
            {/* Content Container - Left Aligned */}
            <div className="relative max-w-2xl">
              <div className="relative">

                {/* Left-Aligned Content */}
                <div>
                  {/* Partnership Badge Design Preview */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, ease: "easeOut" }}
                    className="mb-10"
                  >
                    {/* Design Selector - Remove this after choosing */}
                    <div className="mb-6 p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                      <p className="text-white text-sm mb-3 font-medium">Select a design (1-5):</p>
                      <div className="flex gap-2">
                        {[1, 2, 3, 4, 5].map((num) => (
                          <button
                            key={num}
                            onClick={() => setSelectedDesign(num)}
                            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                              selectedDesign === num
                                ? 'bg-blue-600 text-white'
                                : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                            }`}
                          >
                            Design {num}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Selected Badge Design */}
                    {selectedDesign === 1 && <BadgeDesign1 />}
                    {selectedDesign === 2 && <BadgeDesign2 />}
                    {selectedDesign === 3 && <BadgeDesign3 />}
                    {selectedDesign === 4 && <BadgeDesign4 />}
                    {selectedDesign === 5 && <BadgeDesign5 />}
                  </motion.div>

                  {/* Headline */}
                  <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
                    className="text-4xl lg:text-6xl font-bold text-slate-900 leading-tight mb-6"
                  >
                    <span className="text-5xl lg:text-7xl">AI Training</span> that{' '}
                    <span className="italic text-blue-600">transforms</span>
                    {' '}your<br />
                    <span className="text-5xl lg:text-7xl">Commercial Real Estate</span>{' '}
                    <motion.span
                      key={currentWord}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ duration: 0.5 }}
                      className="inline-block text-5xl lg:text-7xl bg-gradient-to-r from-purple-600 via-pink-600 to-orange-600 bg-clip-text text-transparent"
                    >
                      {words[currentWord]}
                    </motion.span>
                  </motion.h1>

                  {/* Description */}
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
                    className="text-lg lg:text-xl text-slate-600 leading-relaxed mb-8"
                  >
                    Learn to integrate AI tools into your daily CRE workflows through<br />
                    hands-on training, webinars, and a community of 200+ professionals.
                  </motion.p>

                  {/* CTA Buttons */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
                    className="flex flex-col sm:flex-row gap-3"
                  >
                    <Button
                      onClick={() => setIsDialogOpen(true)}
                      className="h-12 bg-slate-900 text-white hover:bg-slate-800 font-medium rounded-lg px-8 text-base transition-all duration-300 group"
                    >
                      Get the Free AI Tools + Prompts Guide
                      <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Button>
                    <Button
                      onClick={() => window.location.href = createPageUrl('FreeTrialPayment')}
                      className="h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg px-8 text-base transition-all duration-300"
                    >
                      Join for Free
                    </Button>
                  </motion.div>
                </div>

                {/* Popup Dialog */}
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                  <DialogContent className="bg-white border-slate-200 text-slate-900">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-bold text-slate-900">Get the Free AI Tools + Prompts Guide</DialogTitle>
                      <DialogDescription className="text-slate-600">
                        Fill in your details to download the CRE AI Primer
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                      <div>
                        <Input
                          type="text"
                          placeholder="First Name"
                          value={formData.first_name}
                          onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                          className="bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-500"
                          required
                        />
                      </div>
                      <div>
                        <Input
                          type="text"
                          placeholder="Last Name"
                          value={formData.last_name}
                          onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                          className="bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-500"
                          required
                        />
                      </div>
                      <div>
                        <Input
                          type="email"
                          placeholder="Email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-500"
                          required
                        />
                      </div>
                      <div>
                        <Input
                          type="text"
                          placeholder="Company"
                          value={formData.company}
                          onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                          className="bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-500"
                          required
                        />
                      </div>
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full h-12 bg-blue-600 text-white hover:bg-blue-700 font-medium rounded-lg transition-all duration-300 group disabled:opacity-50"
                      >
                        {isSubmitting ? "Processing..." : "Get the Free AI Tools + Prompts Guide"}
                        <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </form>
                  </DialogContent>
                </Dialog>
                
              </div>
            </div>
          </div>

          {/* Organizations Represented Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6, ease: "easeOut" }}
            className="mt-20 pt-8 border-t border-slate-200 w-full overflow-hidden"
          >
            <p className="text-slate-500 text-sm md:text-base font-medium uppercase tracking-wide mb-6">Organizations Represented by Our Members</p>
            <div className="relative overflow-hidden">
              <div className="animate-[scroll_30s_linear_infinite] flex gap-12 whitespace-nowrap">
                {[...Array(2)].map((_, index) => (
                  <div key={index} className="flex gap-12 items-center">
                    <span className="text-2xl md:text-3xl font-bold text-slate-800">CBRE</span>
                    <span className="text-2xl md:text-3xl font-bold text-slate-800">Newmark</span>
                    <span className="text-2xl md:text-3xl font-bold text-slate-800">MetLife</span>
                    <span className="text-2xl md:text-3xl font-bold text-slate-800">Avison Young</span>
                    <span className="text-2xl md:text-3xl font-bold text-slate-800">Colliers</span>
                    <span className="text-2xl md:text-3xl font-bold text-slate-800">Beacon Capital</span>
                    <span className="text-2xl md:text-3xl font-bold text-slate-800">Cushman & Wakefield</span>
                    <span className="text-2xl md:text-3xl font-bold text-slate-800">Savills</span>
                    <span className="text-2xl md:text-3xl font-bold text-slate-800">Compass</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}