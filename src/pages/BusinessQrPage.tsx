import React, { useState } from 'react';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { PageHeader } from '../components/PageHeader';
import { FormInput } from '../components/FormInput';
import { FormTextarea } from '../components/FormTextarea';
import { FormSelect } from '../components/FormSelect';
import { QrPreview } from '../components/QrPreview';
import { Button } from '../components/Button';
import { AlertMessage } from '../components/AlertMessage';
import { BusinessFormData, ValidationErrors } from '../types';
import { validateBusinessForm } from '../lib/validation';
import { generateBusinessVCard } from '../lib/vcard';
import { generateQrDataUrl } from '../lib/qr';
import { getCurrentSession } from '../lib/auth';
import { saveQrToHistory } from '../lib/qr-history';
import { trackFormSubmission, trackQrGeneration } from '../lib/tracking';
import { navigate } from '../router';
import { toast } from '../lib/toast';
import {
  Building2,
  User as UserIcon,
  Phone,
  Mail,
  MapPin,
  Globe,
  Tag,
  RotateCcw,
  Sparkles,
  ArrowLeft,
  Lock,
} from 'lucide-react';

const CATEGORY_OPTIONS = [
  { value: 'Technology & Software', label: 'Technology & Software' },
  { value: 'Retail & E-commerce', label: 'Retail & E-commerce' },
  { value: 'Professional Services', label: 'Professional Services & Consulting' },
  { value: 'Healthcare & Medical', label: 'Healthcare & Medical' },
  { value: 'Hospitality & Restaurants', label: 'Hospitality, Food & Beverage' },
  { value: 'Real Estate & Property', label: 'Real Estate & Property Management' },
  { value: 'Finance & Banking', label: 'Finance, Accounting & Banking' },
  { value: 'Education & Training', label: 'Education & Training' },
  { value: 'Creative & Marketing', label: 'Creative, Design & Marketing' },
  { value: 'Construction & Trades', label: 'Construction & Skilled Trades' },
  { value: 'Other Business', label: 'Other Business Category' },
];

const INITIAL_FORM_DATA: BusinessFormData = {
  businessName: '',
  ownerName: '',
  category: '',
  phone: '',
  email: '',
  website: '',
  address: '',
  description: '',
};

export const BusinessQrPage: React.FC = () => {
  const [formData, setFormData] = useState<BusinessFormData>(INITIAL_FORM_DATA);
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
    field: keyof BusinessFormData,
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

    const { isValid, errors: valErrors, normalizedData } = validateBusinessForm(formData);

    if (!isValid) {
      setErrors(valErrors);
      toast.error('Mandatory business fields required');
      setAlert({
        type: 'error',
        title: 'Mandatory Business Fields Required',
        message:
          valErrors.website
            ? `Business Website Error: ${valErrors.website}`
            : 'Please fix all highlighted business validation errors below before generating.',
      });
      return;
    }

    setErrors({});
    setIsGenerating(true);

    try {
      const vcard = generateBusinessVCard(normalizedData);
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
        title: normalizedData.businessName,
        qrType: 'BUSINESS',
        vcardText: vcard,
        dataUrl,
        contactData: {
          phone: normalizedData.phone,
          email: normalizedData.email,
          website: normalizedData.website,
          address: normalizedData.address,
          businessName: normalizedData.businessName,
          ownerName: normalizedData.ownerName,
          category: normalizedData.category,
        },
      });

      // Track Form Submission & QR Generation for Admin System
      trackFormSubmission({
        user: session.user,
        formType: 'Business Connect Card',
        formData: normalizedData,
        location: normalizedData.address || session.user.location || 'Web Client',
      });

      trackQrGeneration({
        user: session.user,
        qrType: 'BUSINESS',
        businessName: normalizedData.businessName,
        ownerName: normalizedData.ownerName,
        category: normalizedData.category,
        phone: normalizedData.phone,
        contactEmail: normalizedData.email,
        address: normalizedData.address,
        website: normalizedData.website,
        description: normalizedData.description,
        qrContent: vcard,
      });

      toast.success('Business QR code generated & saved to profile!', 'Success');
      setAlert({
        type: 'success',
        title: 'Business QR Code Generated & Saved!',
        message:
          'Your Business vCard 3.0 QR code has been created with high-res PNG download capability.',
      });
    } catch (err: any) {
      console.error(err);
      toast.error('Generation Error');
      setAlert({
        type: 'error',
        title: 'Generation Error',
        message: err?.message || 'An error occurred during QR encoding.',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFillSample = () => {
    setFormData({
      businessName: 'Apex Dynamics Global',
      ownerName: 'Elena Rostova (VP of Enterprise Logistics)',
      category: 'Technology & Software',
      phone: '+1 (800) 555-0199',
      email: 'contact@apexdynamics.io',
      website: 'apexdynamics.io',
      address: '100 Innovation Parkway, Suite 500, Austin, TX 78701',
      description: 'Next-generation cloud optimization platforms and automated enterprise data synchronization solutions.',
    });
    setErrors({});
    toast.info('Sample Business profile loaded.');
    setAlert({
      type: 'success',
      title: 'Sample Business Data Loaded',
      message: 'Business profile populated with normalized URL sample. Click "Generate Business QR" to test.',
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
      title: 'Form Reset',
      message: 'All business inputs and QR previews have been cleared.',
    });
    setTimeout(() => setAlert(null), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-purple-500/20 selection:text-purple-200">
      <Navbar />

      <main className="flex-1">
        <PageHeader
          badge="Business QR Code"
          title="Business Profile Generator"
          subtitle="Generate a verified business organization vCard 3.0 QR code for commercial branding, stores, and companies."
          accentColor="purple"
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
                    Organization Details
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    All marked business fields are mandatory for QR generation.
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
                  <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
                    Theme: Purple
                  </span>
                </div>
              </div>

              <form onSubmit={handleGenerate} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Business Name */}
                  <FormInput
                    id="businessName"
                    label="Business / Company Name"
                    required
                    placeholder="e.g. Acme Innovations Corp"
                    value={formData.businessName}
                    onChange={(e) => handleInputChange('businessName', e.target.value)}
                    error={errors.businessName}
                    icon={<Building2 className="w-4 h-4" />}
                    accentColor="purple"
                  />

                  {/* Owner or Primary Contact */}
                  <FormInput
                    id="ownerName"
                    label="Owner / Contact Person"
                    required
                    placeholder="e.g. Sarah Jenkins (CEO)"
                    value={formData.ownerName}
                    onChange={(e) => handleInputChange('ownerName', e.target.value)}
                    error={errors.ownerName}
                    icon={<UserIcon className="w-4 h-4" />}
                    accentColor="purple"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Business Category */}
                  <FormSelect
                    id="category"
                    label="Business Category"
                    required
                    options={CATEGORY_OPTIONS}
                    value={formData.category}
                    onChange={(e) => handleInputChange('category', e.target.value)}
                    error={errors.category}
                    icon={<Tag className="w-4 h-4" />}
                    accentColor="purple"
                  />

                  {/* Mandatory Business Website */}
                  <FormInput
                    id="website"
                    label="Business Website (Mandatory)"
                    required
                    placeholder="e.g. acmeinnovations.com"
                    helperText="Mandatory rule: Converts 'domain.com' to 'https://domain.com'."
                    value={formData.website}
                    onChange={(e) => handleInputChange('website', e.target.value)}
                    error={errors.website}
                    icon={<Globe className="w-4 h-4" />}
                    accentColor="purple"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Business Phone */}
                  <FormInput
                    id="phone"
                    label="Business Phone Number"
                    required
                    placeholder="+1 (800) 555-0199"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    error={errors.phone}
                    icon={<Phone className="w-4 h-4" />}
                    accentColor="purple"
                  />

                  {/* Business Email */}
                  <FormInput
                    id="email"
                    type="email"
                    label="Business Email Address"
                    required
                    placeholder="contact@acmeinnovations.com"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    error={errors.email}
                    icon={<Mail className="w-4 h-4" />}
                    accentColor="purple"
                  />
                </div>

                {/* Business Address */}
                <FormInput
                  id="address"
                  label="Official Business Address"
                  required
                  placeholder="e.g. 500 Enterprise Way, Suite 400, Chicago, IL"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  error={errors.address}
                  icon={<MapPin className="w-4 h-4" />}
                  accentColor="purple"
                />

                {/* Description (Optional) */}
                <FormTextarea
                  id="description"
                  label="Business Summary / Offerings (Optional)"
                  placeholder="e.g. Leading provider of AI-driven supply chain management tools and enterprise cloud architecture."
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  error={errors.description}
                  accentColor="purple"
                />

                {/* Form Buttons */}
                <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Button
                      type="submit"
                      variant="purple"
                      size="md"
                      isLoading={isGenerating}
                      icon={<Sparkles className="w-4 h-4" />}
                    >
                      Generate Business QR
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
                qrType="BUSINESS"
                title={formData.businessName.trim() || 'Business Name'}
                subtitle={
                  formData.website
                    ? `${formData.website} • ${formData.category || 'Business'}`
                    : undefined
                }
                contactData={{
                  phone: formData.phone,
                  email: formData.email,
                  website: formData.website,
                  address: formData.address,
                  description: formData.description,
                  ownerName: formData.ownerName,
                  category: formData.category,
                }}
                isGenerating={isGenerating}
                accentColor="purple"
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
