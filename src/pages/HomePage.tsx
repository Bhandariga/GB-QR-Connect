import React from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { QrTypeCard } from '../components/QrTypeCard';
import { FeatureCard } from '../components/FeatureCard';
import { Button } from '../components/Button';
import { navigate } from '../router';
import {
  Zap,
  Smartphone,
  ShieldCheck,
  BarChart3,
  UserCheck,
  Building2,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  QrCode,
  Download,
} from 'lucide-react';
import { ScrollReveal } from '../components/motion/FadeIn';
import { StaggerContainer, StaggerItem } from '../components/motion/StaggerContainer';

export const HomePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500/20 selection:text-cyan-200">
      <Navbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="relative pt-12 pb-20 lg:pt-20 lg:pb-28 overflow-hidden">
          {/* Animated Background Gradients */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-gradient-to-r from-blue-600/20 via-cyan-500/10 to-purple-600/20 rounded-full blur-[120px] pointer-events-none" />

          <StaggerContainer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            {/* Top Badge */}
            <StaggerItem>
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-xs text-cyan-300 font-medium mb-6 shadow-inner">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>GB QR Connect • Designed & Developed by Ganesh Bhandari</span>
              </div>
            </StaggerItem>

            {/* Main Headline */}
            <StaggerItem>
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.1] max-w-4xl mx-auto">
                Your identity, inside <br className="hidden sm:inline" />
                <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-purple-400 bg-clip-text text-transparent">
                  one QR code.
                </span>
              </h1>
            </StaggerItem>

            {/* Supporting Paragraph */}
            <StaggerItem>
              <p className="mt-6 text-base sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed font-normal">
                Create high-resolution, instant-scanning Personal and Business QR profiles. Share contact details, company information, and digital vCards effortlessly.
              </p>
            </StaggerItem>

            {/* Key Benefit Pills */}
            <StaggerItem>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5 max-w-3xl mx-auto">
                {[
                  'Fast Generation',
                  'Secure Architecture',
                  'iPhone Compatible',
                  'Android Compatible',
                  'PNG Download',
                ].map((benefit) => (
                  <div
                    key={benefit}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900/80 border border-slate-800 text-xs font-medium text-slate-300 shadow-sm"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
            </StaggerItem>

            {/* CTA Buttons */}
            <StaggerItem>
              <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
                <Button
                  variant="blue"
                  size="lg"
                  onClick={() => navigate('/personal')}
                  icon={<UserCheck className="w-5 h-5" />}
                  className="w-full sm:w-auto"
                >
                  Create Personal QR
                </Button>

                <Button
                  variant="purple"
                  size="lg"
                  onClick={() => navigate('/business')}
                  icon={<Building2 className="w-5 h-5" />}
                  className="w-full sm:w-auto"
                >
                  Create Business QR
                </Button>
              </div>
            </StaggerItem>
          </StaggerContainer>
        </section>

        {/* QR TYPE SELECTION SECTION */}
        <section className="py-16 bg-slate-900/40 border-y border-slate-800/80 relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="text-center max-w-2xl mx-auto mb-12">
                <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  Select Your QR Profile Type
                </h2>
                <p className="text-sm text-slate-400 mt-2">
                  Choose between individual contact sharing or business organization vCard encoding.
                </p>
              </div>
            </ScrollReveal>

            <StaggerContainer className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
              {/* Personal QR Card */}
              <StaggerItem>
                <QrTypeCard
                  type="PERSONAL"
                  title="Personal QR Profile"
                  description="Suitable for individuals, freelancers, professionals, students, and personal contact sharing."
                  targetAudience={['Individuals', 'Freelancers', 'Executives', 'Students', 'Consultants']}
                  features={[
                    'Full Contact Info Encoding (vCard 3.0)',
                    'Optional Personal Website URL',
                    'Instant Camera Scan & Save to Contacts',
                    'High-Resolution 1024px PNG Output',
                  ]}
                  route="/personal"
                />
              </StaggerItem>

              {/* Business QR Card */}
              <StaggerItem>
                <QrTypeCard
                  type="BUSINESS"
                  title="Business QR Profile"
                  description="Suitable for businesses, companies, shops, brands, and professional service providers."
                  targetAudience={['Companies', 'Local Shops', 'Brands', 'Agencies', 'Service Providers']}
                  features={[
                    'Mandatory Business Website Validation',
                    'Category & Primary Owner Attributes',
                    'Complete Office Address & Description',
                    'High-Resolution 1024px PNG Output',
                  ]}
                  route="/business"
                />
              </StaggerItem>
            </StaggerContainer>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section id="features" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="text-center max-w-2xl mx-auto mb-14">
              <span className="text-xs font-mono font-semibold px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 uppercase tracking-widest">
                Core Capabilities
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight mt-3">
                Engineered for Speed, Reliability, & Security
              </h2>
              <p className="text-sm text-slate-400 mt-2">
                Built with modern web standards to ensure your QR code works anywhere, anytime.
              </p>
            </div>
          </ScrollReveal>

          <StaggerContainer className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StaggerItem>
              <FeatureCard
                icon={<Zap className="w-6 h-6" />}
                title="Fast QR Generation"
                description="Renders crisp 1024px QR codes in milliseconds right in your browser using high error correction standards."
                badge="INSTANT"
              />
            </StaggerItem>

            <StaggerItem>
              <FeatureCard
                icon={<Smartphone className="w-6 h-6" />}
                title="Cross-Device Compatible"
                description="Guaranteed smooth scanning across all modern iPhone iOS Camera apps and Android Google Lens apps."
                badge="100% SCAN"
              />
            </StaggerItem>

            <StaggerItem>
              <FeatureCard
                icon={<ShieldCheck className="w-6 h-6" />}
                title="Secure Processing"
                description="All form input data remains strictly confidential and processed with client-side zero telemetry leaks."
                badge="PRIVATE"
              />
            </StaggerItem>

            <StaggerItem>
              <FeatureCard
                icon={<BarChart3 className="w-6 h-6" />}
                title="Analytics Readiness"
                description="Architected for seamless future upgrades to dynamic QR analytics, scan tracking, and cloud profiles."
                badge="SCALABLE"
              />
            </StaggerItem>
          </StaggerContainer>
        </section>

        {/* HOW IT WORKS SECTION */}
        <section id="how-it-works" className="py-16 bg-slate-900/60 border-t border-slate-800/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <ScrollReveal>
              <div className="text-center max-w-2xl mx-auto mb-14">
                <span className="text-xs font-mono font-semibold px-3 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase tracking-widest">
                  Simple 3-Step Process
                </span>
                <h2 className="text-3xl font-extrabold text-white tracking-tight mt-3">
                  How GB QR Connect Works
                </h2>
                <p className="text-sm text-slate-400 mt-2">
                  Generate and download your digital contact card in under 60 seconds.
                </p>
              </div>
            </ScrollReveal>

            <StaggerContainer className="grid grid-cols-1 md:grid-cols-3 gap-8 relative max-w-5xl mx-auto">
              {[
                {
                  step: '01',
                  title: 'Select QR Type',
                  desc: 'Choose whether you are creating an individual Personal profile or an official Business profile.',
                  icon: <QrCode className="w-6 h-6 text-blue-400" />,
                },
                {
                  step: '02',
                  title: 'Enter Information',
                  desc: 'Fill in your contact details, phone, email, website URL, address, and short bio description.',
                  icon: <UserCheck className="w-6 h-6 text-cyan-400" />,
                },
                {
                  step: '03',
                  title: 'Generate & Download',
                  desc: 'Preview your live high-resolution QR code instantly and download high-quality PNG for printing.',
                  icon: <Download className="w-6 h-6 text-purple-400" />,
                },
              ].map((item) => (
                <StaggerItem key={item.step}>
                  <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-6 relative flex flex-col justify-between group hover:border-slate-700 transition-colors h-full">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-12 h-12 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center">
                          {item.icon}
                        </div>
                        <span className="text-3xl font-extrabold font-mono text-slate-800 group-hover:text-slate-700 transition-colors">
                          {item.step}
                        </span>
                      </div>
                      <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                      <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>

        {/* BOTTOM CTA BANNER */}
        <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ScrollReveal>
            <div className="relative rounded-3xl bg-gradient-to-r from-blue-900/40 via-slate-900 to-purple-900/40 border border-slate-800 p-8 sm:p-12 text-center overflow-hidden shadow-2xl">
              <div className="relative z-10 max-w-2xl mx-auto space-y-4">
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  Ready to create your professional QR code?
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Generate your personal contact card or business QR profile today with high resolution and instant camera compatibility.
                </p>
                <div className="pt-4 flex flex-col sm:flex-row justify-center gap-3">
                  <Button
                    variant="blue"
                    size="lg"
                    onClick={() => navigate('/personal')}
                    icon={<ArrowRight className="w-4 h-4" />}
                  >
                    Create Personal QR
                  </Button>
                  <Button
                    variant="purple"
                    size="lg"
                    onClick={() => navigate('/business')}
                    icon={<ArrowRight className="w-4 h-4" />}
                  >
                    Create Business QR
                  </Button>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </section>
      </main>

      <Footer />
    </div>
  );
};
