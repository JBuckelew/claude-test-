import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ArrowRight, Loader2, CheckCircle, Users, DollarSign, Link as LinkIcon, Copy, Check } from 'lucide-react';
import { base44 } from '@/api/base44Client';

export default function AffiliateSignup() {
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState('');
  const [affiliateLink, setAffiliateLink] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.full_name || !formData.email) {
      setError('Please fill in all fields.');
      return;
    }

    // Split full name into first and last
    const nameParts = formData.full_name.trim().split(/\s+/);
    const first_name = nameParts[0];
    const last_name = nameParts.length > 1 ? nameParts.slice(1).join(' ') : '';

    if (!last_name) {
      setError('Please enter your full name (first and last).');
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await base44.functions.invoke('createRewardfulAffiliate', {
        first_name,
        last_name,
        email: formData.email,
      });

      if (result.affiliate && result.affiliate.link) {
        setAffiliateLink(result.affiliate.link);
      }
      setIsSuccess(true);
    } catch (err) {
      console.error('Affiliate signup error:', err);
      setError('There was an error submitting your application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyLink = async () => {
    if (affiliateLink) {
      await navigator.clipboard.writeText(affiliateLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4 py-16 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-r from-purple-600/20 to-transparent rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-l from-green-600/20 to-transparent rounded-full blur-3xl animate-pulse [animation-delay:2s]"></div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-lg"
      >
        <Card className="bg-black/40 backdrop-blur-lg border border-white/10 shadow-2xl shadow-purple-500/10">
          <CardHeader className="text-center">
            <CardTitle className="text-4xl font-bold mb-2 tracking-tight leading-none bg-gradient-to-r from-purple-500 via-yellow-400 to-green-500 bg-clip-text text-transparent">
              CRE AI Studio
            </CardTitle>
            <CardDescription className="text-slate-300 text-lg">
              Apply for Our Referral Program
            </CardDescription>
          </CardHeader>

          <CardContent className="px-8 pb-8">
            {!isSuccess ? (
              <>
                {/* Benefits */}
                <div className="space-y-3 mb-8">
                  <div className="flex items-center gap-3 text-slate-300">
                    <div className="w-8 h-8 bg-purple-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <LinkIcon className="w-4 h-4 text-purple-400" />
                    </div>
                    <span className="text-sm">Get your unique referral link instantly</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-300">
                    <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <DollarSign className="w-4 h-4 text-green-400" />
                    </div>
                    <span className="text-sm">Earn commissions on every referral</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-300">
                    <div className="w-8 h-8 bg-blue-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                      <Users className="w-4 h-4 text-blue-400" />
                    </div>
                    <span className="text-sm">Help CRE professionals discover AI training</span>
                  </div>
                </div>

                {/* Error Message */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-red-500/10 border border-red-500/30 text-red-300 px-4 py-3 rounded-xl mb-6 text-sm"
                  >
                    {error}
                  </motion.div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="text-sm text-slate-400 mb-1 block">Full Name</label>
                    <Input
                      type="text"
                      placeholder="John Smith"
                      value={formData.full_name}
                      onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                      className="h-12 bg-white/10 border-white/20 text-white placeholder:text-gray-500 focus:border-purple-400 rounded-xl"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-sm text-slate-400 mb-1 block">Email Address</label>
                    <Input
                      type="email"
                      placeholder="john@company.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="h-12 bg-white/10 border-white/20 text-white placeholder:text-gray-500 focus:border-purple-400 rounded-xl"
                      required
                    />
                  </div>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full h-12 bg-gradient-to-r from-purple-600 to-green-600 hover:from-purple-700 hover:to-green-700 text-white font-bold rounded-xl transition-all duration-300 group disabled:opacity-70"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Submitting Application...
                      </>
                    ) : (
                      <>
                        Submit Application
                        <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </Button>
                </form>

                <p className="text-xs text-slate-500 text-center mt-4">
                  By applying, you agree to our referral program terms. We'll send you a welcome email with your affiliate details.
                </p>
              </>
            ) : (
              /* Success State */
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-4"
              >
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-3 text-white">You're In!</h3>
                <p className="text-slate-300 mb-6">
                  Welcome to the CRE AI Studio Referral Program! Check your email for your affiliate dashboard access.
                </p>

                {affiliateLink && (
                  <div className="bg-white/5 border border-white/10 rounded-xl p-4 mb-6">
                    <p className="text-sm text-slate-400 mb-2">Your Referral Link</p>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 bg-black/30 rounded-lg px-3 py-2 text-sm text-green-400 overflow-x-auto">
                        {affiliateLink}
                      </code>
                      <Button
                        onClick={handleCopyLink}
                        size="sm"
                        className="bg-white/10 hover:bg-white/20 text-white flex-shrink-0"
                      >
                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                )}

                <p className="text-sm text-slate-400">
                  You'll also receive an email from Rewardful with full access to your affiliate dashboard where you can track referrals and commissions.
                </p>
              </motion.div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
