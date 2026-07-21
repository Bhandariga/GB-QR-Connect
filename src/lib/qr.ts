import QRCode from 'qrcode';
import { QrOptions } from '../types';

const DEFAULT_OPTIONS: QrOptions = {
  width: 1024,
  margin: 4,
  errorCorrectionLevel: 'M',
  darkColor: '#000000',
  lightColor: '#ffffff',
};

/**
 * Generates a high-resolution PNG data URL from a string content (e.g. vCard)
 */
export async function generateQrDataUrl(
  text: string,
  customOptions?: QrOptions
): Promise<string> {
  const opts = { ...DEFAULT_OPTIONS, ...customOptions };

  try {
    const dataUrl = await QRCode.toDataURL(text, {
      width: opts.width,
      margin: opts.margin,
      errorCorrectionLevel: opts.errorCorrectionLevel,
      color: {
        dark: opts.darkColor || '#000000',
        light: opts.lightColor || '#ffffff',
      },
    });
    return dataUrl;
  } catch (err) {
    console.error('Failed to generate QR code:', err);
    throw new Error('QR code generation failed. Please check the provided information.');
  }
}

/**
 * Generates a vector SVG string from a string content
 */
export async function generateQrSvg(
  text: string,
  customOptions?: QrOptions
): Promise<string> {
  const opts = { ...DEFAULT_OPTIONS, ...customOptions };

  try {
    const svgString = await QRCode.toString(text, {
      type: 'svg',
      margin: opts.margin,
      errorCorrectionLevel: opts.errorCorrectionLevel,
      color: {
        dark: opts.darkColor || '#000000',
        light: opts.lightColor || '#ffffff',
      },
    });
    return svgString;
  } catch (err) {
    console.error('Failed to generate SVG QR code:', err);
    throw new Error('SVG QR code generation failed.');
  }
}

/**
 * Initiates a PNG file download in the user's browser
 */
export function downloadQrPng(dataUrl: string, filename: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename.endsWith('.png') ? filename : `${filename}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Initiates an SVG file download in the user's browser
 */
export function downloadQrSvg(svgContent: string, filename: string) {
  const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename.endsWith('.svg') ? filename : `${filename}.svg`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Helper to parse hex color to RGB
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } {
  let cleanHex = hex.replace('#', '');
  if (cleanHex.length === 3) {
    cleanHex = cleanHex.split('').map((c) => c + c).join('');
  }
  const num = parseInt(cleanHex, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

/**
 * Calculates relative luminance for WCAG contrast
 */
function getLuminance(r: number, g: number, b: number): number {
  const a = [r, g, b].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

/**
 * Returns contrast ratio between dark and light colors (range 1 to 21)
 */
export function checkQrContrastRatio(darkHex: string, lightHex: string): number {
  try {
    const dark = hexToRgb(darkHex);
    const light = hexToRgb(lightHex);
    const lum1 = getLuminance(dark.r, dark.g, dark.b);
    const lum2 = getLuminance(light.r, light.g, light.b);
    const brightest = Math.max(lum1, lum2);
    const darkest = Math.min(lum1, lum2);
    return Number(((brightest + 0.05) / (darkest + 0.05)).toFixed(2));
  } catch {
    return 21;
  }
}

