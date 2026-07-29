import React, { useState } from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PageHeader } from '../components/PageHeader';
import { FormInput } from '../components/FormInput';
import { FormTextarea } from '../components/FormTextarea';
import { QrPreview } from '../components/QrPreview';
import { Button } from '../components/Button';
import { AlertMessage } from '../components/AlertMessage';
import { PersonalFormData, ValidationErrors } from '../types';
import { validatePersonalForm } from '../lib/validation';
import { generatePersonalVCard } from '../lib/vcard';
import { generateQrDataUrl } from '../lib/qr';
import { getCurrentSession } from '../lib/auth';
import { saveQrToHistory } from '../lib/qr-history';
import { trackFormSubmission, trackQrGeneration } from '../lib/tracking';
import { navigate } from '../router';
import { toast } from '../lib/toast';
import {
  User as UserIcon,
  Phone,
  Mail,
  MapPin,
  Globe,
  RotateCcw,
  Sparkles,
  ArrowLeft,
  Lock,
} from 'lucide-react';

const INITIAL_FORM_DATA: PersonalFormData = {
  fullName: '',
  phone: '',
  email: '',
  address: '',
  website: '',
  description: '',
};

export const PersonalQrPage: React.FC = () => {
  const [formData, setFormData] = useState<PersonalFormData>(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [generatedDataUrl, setGeneratedDataUrl] = useState<string | null>(null);
  const [generatedVCard, setGeneratedVCard] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [alert, setAlert] = useState<{
    type: 'success' | 'error';
    title: string;
    message: string;
  } | null>(null);

  const handleInputChange = (
    field: keyof PersonalFormData,
    value: string
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setAlert(null);

    // 1. Check Authentication Status First
    const session = getCurrentSession();
    if (!session.isAuthenticated || !session.user) {
      toast.error('Please login first to generate QR codes.');
      setAlert({
        type: 'error',
        title: 'Authentication Required',
        message: 'Please login first to generate QR codes. Redirecting you to login page...',
      });
      setTimeout(() => {
        navigate('/auth');
      }, 1500);
      return;
    }

    const { isValid, errors: valErrors, normalizedData } = validatePersonalForm(formData);

    if (!isValid) {
      setErrors(valErrors);
      toast.error('Please fix validation errors');
      setAlert({
        type: 'error',
        title: 'Validation Error',
        message: 'Please resolve the highlighted form errors before generating your QR code.',
      });
      return;
    }

    setErrors({});
    setIsGenerating(true);

    try {
      const vcard = generatePersonalVCard(normalizedData);
      setGeneratedVCard(vcard);

      const dataUrl = await generateQrDataUrl(vcard, {
        errorCorrectionLevel: 'M',
        margin: 4,
        width: 1024,
        darkColor: '#000000',
        lightColor: '#ffffff',
      });

      setGeneratedDataUrl(dataUrl);
      if (normalizedData.website !== formData.website) {
        setFormData((prev) => ({ ...prev, website: normalizedData.website }));
      }

      // Save to authenticated user history
      saveQrToHistory(session.user, {
        title: normalizedData.fullName,
        qrType: 'PERSONAL',
        vcardText: vcard,
        dataUrl,
        contactData: {
          phone: normalizedData.phone,
          email: normalizedData.email,
          website: normalizedData.website,
          address: normalizedData.address,
        },
      });

      // Track Form Submission & QR Generation for Admin System
      trackFormSubmission({
        user: session.user,
        formType: 'Personal Contact Card',
        formData: normalizedData,
        location: normalizedData.address || session.user.location || 'Web Client',
      });

      trackQrGeneration({
        user: session.user,
        qrType: 'PERSONAL',
        fullName: normalizedData.fullName,
        phone: normalizedData.phone,
        contactEmail: normalizedData.email,
        address: normalizedData.address,
        website: normalizedData.website,
        description: normalizedData.description,
        qrContent: vcard,
      });

      toast.success('Personal QR code generated & saved to profile!', 'Success');
      setAlert({
        type: 'success',
        title: 'QR Code Generated & Saved!',
        message:
          'Your Personal vCard 3.0 QR code is ready. Preview it on the right and download the high-resolution PNG.',
      });
    } catch (err: any) {
      console.error(err);
      toast.error('Failed to generate QR code');
      setAlert({
        type: 'error',
        title: 'Generation Failed',
        message: err?.message || 'An unexpected error occurred while encoding your QR code.',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFillSample = () => {
    setFormData({
      fullName: 'Alex Morgan',
      phone: '+1 (555) 234-5678',
      email: 'alex.morgan@techlead.io',
      address: '742 Evergreen Terrace, San Francisco, CA 94107',
      website: 'alexmorgan.dev',
      description: 'Principal Solutions Architect specializing in React, Cloud Systems, and High-Resolution Digital Credentials.',
    });
    setErrors({});
    toast.info('Sample Personal profile loaded.');
    setAlert({
      type: 'success',
      title: 'Sample Data Loaded',
      message: 'Sample Personal profile details populated. Click "Generate QR Code" to create your QR code.',
    });
  };

  const handleClear = () => {
    setFormData(INITIAL_FORM_DATA);
    setErrors({});
    setGeneratedDataUrl(null);
    setGeneratedVCard(null);
    toast.info('Form cleared.');
    setAlert({
      type: 'success',
      title: 'Form Cleared',
      message: 'All input fields and preview states have been reset.',
    });
    setTimeout(() => setAlert(null), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-blue-500/20 selection:text-blue-200">
      <Navbar />

      <main className="flex-1">
        <PageHeader
          badge="Personal QR Code"
          title="Personal Profile Generator"
          subtitle="Generate a scannable vCard 3.0 digital contact card for individuals, freelancers, and professionals."
          accentColor="blue"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          {alert && (
            <div className="mb-6">
              <AlertMessage
                type={alert.type}
                title={alert.title}
                message={alert.message}
                onClose={() => setAlert(null)}
              />
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* LEFT COLUMN: FORM */}
            <div className="lg:col-span-7 bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 backdrop-blur-xl shadow-xl space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    Personal Details
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Enter your contact information below.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleFillSample}
                    className="text-xs font-mono px-2.5 py-1 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/20 transition-colors cursor-pointer"
                  >
                    ⚡ Fill Sample Data
                  </button>
                  <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    Theme: Blue
                  </span>
                </div>
              </div>

              <form onSubmit={handleGenerate} className="space-y-5">
                {/* Full Name */}
                <FormInput
                  id="fullName"
                  label="Full Name"
                  required
                  placeholder="e.g. Alex Morgan"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  error={errors.fullName}
                  icon={<UserIcon className="w-4 h-4" />}
                  accentColor="blue"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Phone Number */}
                  <FormInput
                    id="phone"
                    label="Phone Number"
                    required
                    placeholder="+1 (555) 234-5678"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    error={errors.phone}
                    icon={<Phone className="w-4 h-4" />}
                    accentColor="blue"
                  />

                  {/* Email Address */}
                  <FormInput
                    id="email"
                    type="email"
                    label="Email Address"
                    required
                    placeholder="alex@domain.com"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    error={errors.email}
                    icon={<Mail className="w-4 h-4" />}
                    accentColor="blue"
                  />
                </div>

                {/* Address (Optional) */}
                <FormInput
                  id="address"
                  label="Physical Address (Optional)"
                  placeholder="e.g. 100 Innovation Way, San Francisco, CA"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  error={errors.address}
                  icon={<MapPin className="w-4 h-4" />}
                  accentColor="blue"
                />

                {/* Website URL (Optional) */}
                <FormInput
                  id="website"
                  label="Website or Portfolio URL (Optional)"
                  placeholder="e.g. alexmorgan.com"
                  helperText="Website is optional for Personal QR codes. You can leave this blank."
                  value={formData.website}
                  onChange={(e) => handleInputChange('website', e.target.value)}
                  error={errors.website}
                  icon={<Globe className="w-4 h-4" />}
                  accentColor="blue"
                />

                {/* Description (Optional) */}
                <FormTextarea
                  id="description"
                  label="Short Bio / Note (Optional)"
                  placeholder="e.g. Senior Software Consultant specializing in React and Cloud Systems."
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  error={errors.description}
                  accentColor="blue"
                />

                {/* Form Buttons */}
                <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Button
                      type="submit"
                      variant="blue"
                      size="md"
                      isLoading={isGenerating}
                      icon={<Sparkles className="w-4 h-4" />}
                    >
                      Generate QR Code
                    </Button>

                    <Button
                      type="button"
                      variant="outline"
                      size="md"
                      onClick={handleClear}
                      icon={<RotateCcw className="w-4 h-4" />}
                    >
                      Clear Form
                    </Button>
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => navigate('/')}
                    icon={<ArrowLeft className="w-4 h-4" />}
                  >
                    Back to Home
                  </Button>
                </div>
              </form>
            </div>

            {/* RIGHT COLUMN: PREVIEW PANEL */}
            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <QrPreview
                dataUrl={generatedDataUrl}
                vcardText={generatedVCard}
                qrType="PERSONAL"
                title={formData.fullName.trim() || 'Your Name'}
                subtitle={formData.email ? `${formData.email} • ${formData.phone}` : undefined}
                contactData={{
                  phone: formData.phone,
                  email: formData.email,
                  website: formData.website,
                  address: formData.address,
                  description: formData.description,
                }}
                isGenerating={isGenerating}
                accentColor="blue"
                onOptionsChange={async (opts) => {
                  if (generatedVCard) {
                    try {
                      const dataUrl = await generateQrDataUrl(generatedVCard, opts);
                      setGeneratedDataUrl(dataUrl);
                    } catch (e) {
                      console.error(e);
                    }
                  }
                }}
              />
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
