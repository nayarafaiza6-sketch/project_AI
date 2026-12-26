import React, { useState, useRef, useEffect } from 'react';

export default function ChatComposer({
  onSendMessage,
  onSend,
  onUploadPhoto,
  disabled = false,
  selectedGender = null,
  onSelectGender,
  showDisclaimer = false,
}) {
  const [inputText, setInputText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
  const textareaRef = useRef(null);
  const recognitionRef = useRef(null);
  const baseTextBeforeVoiceRef = useRef('');

  const sendHandler = onSendMessage || onSend;

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const handleToggleVoice = () => {
    setVoiceError('');
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceError('Browser Anda belum mendukung fitur voice prompt. Gunakan Chrome atau Edge.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'id-ID';
      recognition.interimResults = true;
      recognition.continuous = false;

      baseTextBeforeVoiceRef.current = inputText ? `${inputText.trim()} ` : '';

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onresult = (event) => {
        let transcript = '';
        for (let i = 0; i < event.results.length; i += 1) {
          transcript += event.results[i][0].transcript;
        }
        setInputText(baseTextBeforeVoiceRef.current + transcript);
      };

      recognition.onerror = (event) => {
        if (event.error === 'not-allowed') {
          setVoiceError('Izin mikrofon ditolak. Aktifkan izin mikrofon di browser.');
        } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
          setVoiceError('Gagal mengenali suara. Silakan coba lagi.');
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setVoiceError('Tidak dapat memulai mikrofon.');
      setIsListening(false);
    }
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 140) + 'px';
    }
  }, [inputText]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Hanya file gambar (JPEG, PNG, WebP) yang diperbolehkan.');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert('Ukuran file foto maksimal 5 MB.');
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setShowAttachMenu(false);
    }
  };

  const handleRemoveFile = () => {
    setSelectedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (cameraInputRef.current) cameraInputRef.current.value = '';
  };

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (disabled) return;

    const textToSend = inputText.trim();

    if (selectedFile && onUploadPhoto) {
      onUploadPhoto(selectedFile, textToSend || null);
      handleRemoveFile();
      setInputText('');
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
      return;
    }

    if (!textToSend) return;

    setInputText('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';

    if (sendHandler) {
      sendHandler(textToSend);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="w-full flex flex-col items-center gap-2">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        disabled={disabled}
      />
      <input
        type="file"
        ref={cameraInputRef}
        onChange={handleFileChange}
        accept="image/*"
        capture="user"
        className="hidden"
        disabled={disabled}
      />

      {selectedFile && previewUrl && (
        <div className="w-full max-w-3xl flex items-center gap-3 p-2.5 rounded-2xl bg-surface border border-primary/30 shadow-sm mb-1">
          <img
            src={previewUrl}
            alt="Preview upload"
            className="w-11 h-11 rounded-xl object-cover border border-border"
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-text-primary truncate">{selectedFile.name}</p>
            <p className="text-[11px] text-text-muted">{(selectedFile.size / 1024).toFixed(1)} KB • Siap dianalisis</p>
          </div>
          <button
            type="button"
            onClick={handleRemoveFile}
            className="p-1.5 rounded-full text-text-muted hover:text-red-600 transition-colors cursor-pointer"
            title="Batal lampirkan"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      )}

      {/* Pill-style Single-Row Composer */}
      <div className="w-full max-w-3xl bg-surface-raised rounded-full border border-border/80 shadow-[0_6px_26px_rgba(23,71,57,0.06)] px-3 py-2 transition-all focus-within:border-primary/50 focus-within:shadow-[0_8px_30px_rgba(23,71,57,0.1)] relative">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          {/* Left: + Attach Photo */}
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={() => setShowAttachMenu(!showAttachMenu)}
              disabled={disabled}
              className="w-9 h-9 rounded-full flex items-center justify-center text-text-secondary hover:text-primary hover:bg-surface-mint/60 transition-colors cursor-pointer disabled:opacity-40"
              title="Lampirkan foto wajah"
            >
              <span className="material-symbols-outlined text-[21px]">add</span>
            </button>

            {showAttachMenu && (
              <div className="absolute bottom-12 left-0 bg-surface rounded-2xl p-1.5 shadow-xl border border-border z-30 flex flex-col gap-1 min-w-[170px]">
                <button
                  type="button"
                  onClick={() => {
                    setShowAttachMenu(false);
                    cameraInputRef.current?.click();
                  }}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-text-primary hover:bg-surface-mint hover:text-primary transition-colors text-left cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">photo_camera</span>
                  <span>Ambil Foto Selfie</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowAttachMenu(false);
                    fileInputRef.current?.click();
                  }}
                  className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-text-primary hover:bg-surface-mint hover:text-primary transition-colors text-left cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[18px]">add_photo_alternate</span>
                  <span>Pilih dari Galeri</span>
                </button>
              </div>
            )}
          </div>

          {/* Middle: Input */}
          <textarea
            ref={textareaRef}
            rows={1}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              isListening
                ? 'Mendengarkan... silakan bicara'
                : selectedFile
                ? 'Tekan kirim untuk menganalisis foto ini...'
                : 'Kirim pesan ke HairAI...'
            }
            disabled={disabled}
            className="flex-1 bg-transparent resize-none border-none outline-none text-sm sm:text-[15px] text-text-primary placeholder:text-text-muted leading-snug max-h-32 py-1.5"
          />

          {/* Inline Gender Selector Pill (like Standard v in reference) */}
          {onSelectGender && (
            <select
              value={selectedGender || ''}
              onChange={(e) => onSelectGender(e.target.value)}
              aria-label="Pilih Kategori Gender"
              className="px-3 py-1.5 rounded-full bg-surface border border-border/70 text-xs font-semibold text-text-primary hover:border-primary/40 focus:outline-none cursor-pointer shrink-0"
            >
              <option value="" disabled>
                Gender
              </option>
              <option value="male">Pria</option>
              <option value="female">Wanita</option>
            </select>
          )}

          {/* Voice Prompt Button (Web Speech API id-ID) */}
          <button
            type="button"
            onClick={handleToggleVoice}
            disabled={disabled}
            title={isListening ? 'Hentikan rekaman suara' : 'Bicara (Voice Prompt)'}
            aria-label={isListening ? 'Hentikan rekaman suara' : 'Voice Prompt'}
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all shrink-0 cursor-pointer disabled:opacity-40 ${
              isListening
                ? 'bg-red-500 text-white animate-pulse shadow-sm'
                : 'text-text-secondary hover:text-primary hover:bg-surface-mint/70'
            }`}
          >
            <span className="material-symbols-outlined text-[19px]">
              {isListening ? 'stop' : 'mic'}
            </span>
          </button>

          {/* Right: Send Button */}
          <button
            type="submit"
            disabled={(!inputText.trim() && !selectedFile) || disabled}
            className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center hover:bg-primary-container disabled:opacity-30 disabled:pointer-events-none transition-all shadow-sm shrink-0 cursor-pointer"
            aria-label="Kirim pesan"
          >
            <span className="material-symbols-outlined text-[18px]">
              {selectedFile ? 'upload' : 'arrow_upward'}
            </span>
          </button>
        </form>
      </div>

      {voiceError && (
        <p className="text-[11px] text-red-600 text-center">{voiceError}</p>
      )}

      {showDisclaimer && (
        <p className="text-[11px] text-text-muted text-center">
          HairAI adalah asisten AI gaya rambut. Harap periksa kembali rekomendasi sebelum memotong rambut.
        </p>
      )}
    </div>
  );
}
