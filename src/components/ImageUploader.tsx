import React, { useRef, useState } from 'react';
import { Upload, Loader, XCircle, Link2, Plus } from 'lucide-react';
import { compressImage } from '../firebase/compress';
import { useLanguage } from '../context/LanguageContext';

const IMPORT_IMAGE_ENDPOINT = 'https://secretpromts.vercel.app/api/import-image';

interface ImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  uploading: boolean;
  onUploadingChange: (uploading: boolean) => void;
  maxImages?: number;
  required?: boolean;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  images,
  onChange,
  uploading,
  onUploadingChange,
  maxImages = 3,
  required = false,
}) => {
  const { language } = useLanguage();
  const isSv = language === 'sv';
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [urlInput, setUrlInput] = useState('');
  const [urlError, setUrlError] = useState('');
  const [checkingUrl, setCheckingUrl] = useState(false);

  const processFiles = async (files: File[]) => {
    const slice = files.slice(0, maxImages - images.length);
    if (!slice.length) return;
    onUploadingChange(true);
    setUrlError('');
    try {
      const dataUrls = await Promise.all(slice.map((f) => compressImage(f)));
      onChange([...images, ...dataUrls].slice(0, maxImages));
    } catch (err) {
      console.error('[SecretPrompts:ImageUploader] File read failed:', err);
      setUrlError(isSv ? 'Kunde inte läsa bildfilen.' : 'Could not read image file.');
    } finally {
      onUploadingChange(false);
    }
  };

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    await processFiles(Array.from(e.target.files || []));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = Array.from(e.clipboardData?.items || []);
    const imageFiles = items
      .filter((item) => item.type.startsWith('image/'))
      .map((item) => item.getAsFile())
      .filter((f): f is File => Boolean(f));
    if (imageFiles.length > 0) {
      e.preventDefault();
      await processFiles(imageFiles);
    }
  };

  const verifyImageLoads = (url: string): Promise<boolean> =>
    new Promise((resolve) => {
      const img = new Image();
      const timer = window.setTimeout(() => resolve(false), 8000);
      img.onload = () => { window.clearTimeout(timer); resolve(img.naturalWidth > 0); };
      img.onerror = () => { window.clearTimeout(timer); resolve(false); };
      img.src = url;
    });

  const importViaServer = async (url: string): Promise<string | null> => {
    try {
      const res = await fetch(IMPORT_IMAGE_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as { dataUrl?: string };
      if (!data.dataUrl) return null;
      // Compress imported image to keep Firestore documents lightweight
      const blob = await (await fetch(data.dataUrl)).blob();
      const file = new File([blob], 'imported-image.webp', { type: blob.type || 'image/webp' });
      return await compressImage(file);
    } catch (err) {
      console.warn('[SecretPrompts:ImageUploader] Server import failed:', err);
      return null;
    }
  };

  const handleAddUrl = async () => {
    const trimmed = urlInput.trim();
    if (!trimmed || checkingUrl) return;
    if (images.length >= maxImages) return;

    if (/^blob:/i.test(trimmed)) {
      setUrlError(
        isSv
          ? 'blob:-länkar (t.ex. från Gemini) är tillfälliga och fungerar inte på andra sidor. Högerklicka på bilden → "Kopiera bild" och tryck Ctrl+V här istället!'
          : 'blob: links (e.g. from Gemini) are temporary and cannot be loaded by other sites. Right-click the image → "Copy image" and press Ctrl+V here instead!'
      );
      return;
    }

    const isHttp = /^https?:\/\/.+/i.test(trimmed);
    const isDataImg = /^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(trimmed);
    if (!isHttp && !isDataImg) {
      setUrlError(isSv ? 'Ange en giltig bildlänk som börjar med https://' : 'Enter a valid image URL starting with https://');
      return;
    }
    if (images.includes(trimmed)) {
      setUrlError(isSv ? 'Den bildlänken är redan tillagd.' : 'That image URL is already added.');
      return;
    }

    setCheckingUrl(true);
    setUrlError('');

    // 1. Try loading directly in browser first
    const directOk = await verifyImageLoads(trimmed);
    if (directOk) {
      setCheckingUrl(false);
      onChange([...images, trimmed].slice(0, maxImages));
      setUrlInput('');
      return;
    }

    // 2. Fallback: import via server (handles CORP same-origin hosts like muse.ai)
    const importedDataUrl = isHttp ? await importViaServer(trimmed) : null;
    setCheckingUrl(false);

    if (importedDataUrl) {
      onChange([...images, importedDataUrl].slice(0, maxImages));
      setUrlInput('');
      return;
    }

    setUrlError(
      isSv
        ? 'Länken kunde inte laddas som en bild (t.ex. privat sida eller 404). Använd en direkt bildlänk (.jpg/.png/.webp), eller högerklicka på bilden → "Kopiera bild" och tryck Ctrl+V här.'
        : 'This URL could not be loaded as an image (e.g. private page or 404). Use a direct image URL (.jpg/.png/.webp), or right-click the image → "Copy image" and press Ctrl+V here.'
    );
  };

  const removeImage = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  const isFull = images.length >= maxImages;

  return (
    <div className="space-y-2.5" onPaste={handlePaste}>
      <label className="block text-xs font-bold text-zinc-300 uppercase">
        {isSv ? `Bilder (max ${maxImages})` : `Images (max ${maxImages})`}{' '}
        {required && <span className="text-red-400">*</span>}
      </label>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleFiles}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading || isFull}
          className="px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl border border-zinc-700 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 disabled:opacity-40 shrink-0"
        >
          {uploading ? <Loader className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
          <span>{isSv ? `Ladda upp fil (${images.length}/${maxImages})` : `Upload file (${images.length}/${maxImages})`}</span>
        </button>

        <div className="flex-1 flex gap-1.5">
          <div className="relative flex-1">
            <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500 pointer-events-none" />
            <input
              type="url"
              value={urlInput}
              onChange={(e) => { setUrlInput(e.target.value); if (urlError) setUrlError(''); }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddUrl();
                }
              }}
              disabled={isFull}
              placeholder={isSv ? 'Klistra in bildlänk (https://...) eller bild (Ctrl+V)' : 'Paste image URL (https://...) or image (Ctrl+V)'}
              className="w-full pl-8 pr-3 py-2 bg-zinc-950 rounded-xl border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-zinc-600 disabled:opacity-40"
            />
          </div>
          <button
            type="button"
            onClick={handleAddUrl}
            disabled={isFull || checkingUrl || !urlInput.trim()}
            className="px-3 py-2 bg-purple-600/20 hover:bg-purple-600/35 text-purple-200 rounded-xl border border-purple-500/40 text-xs font-bold transition-colors inline-flex items-center gap-1 disabled:opacity-40 shrink-0"
          >
            {checkingUrl ? <Loader className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{isSv ? 'Lägg till' : 'Add'}</span>
          </button>
        </div>
      </div>

      {urlError && (
        <p className="text-[11px] text-red-400 font-medium">{urlError}</p>
      )}

      {images.length > 0 && (
        <div className="flex flex-wrap gap-2.5 pt-1">
          {images.map((url, i) => (
            <div key={`${i}-${url.slice(0, 24)}`} className="relative group">
              <img
                src={url}
                alt=""
                className="w-16 h-16 rounded-xl object-cover bg-zinc-900 border border-zinc-800"
              />
              <button
                type="button"
                onClick={() => removeImage(i)}
                aria-label={isSv ? 'Ta bort bild' : 'Remove image'}
                className="absolute -top-1.5 -right-1.5 p-0.5 rounded-full bg-red-600 text-white shadow-md hover:scale-110 transition-transform"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
