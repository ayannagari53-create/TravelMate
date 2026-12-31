import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Camera,
  Heart,
  MapPin,
  X,
  Plus,
  Trash2,
  Share2,
  Upload,
  ChevronLeft,
  ChevronRight,
  Search,
  ArrowRight,
  Image as ImageIcon,
  Calendar,
  User,
  Check,
  Compass,
  Link as LinkIcon,
} from 'lucide-react';

export type GalleryCategory = 'Heritage' | 'Nature' | 'Culture' | 'Stays' | 'Global';

export interface GalleryMemory {
  id: string;
  title: string;
  destination: string;
  category: GalleryCategory;
  author: string;
  date: string;
  story: string;
  imageUrl: string;
  likes: number;
  liked?: boolean;
  isUserUpload?: boolean;
  createdAt: number;
}

export const INITIAL_GALLERY_MEMORIES: GalleryMemory[] = [
  {
    id: 'snap-taj-dawn',
    title: 'First Light Over Marble & Mist',
    destination: 'Agra, India',
    category: 'Heritage',
    author: 'Ananya Rao',
    date: '2026-02-14',
    story: 'Arrived at the East Gate before sunrise. As the mist lifted off the Yamuna, the marble shifted softly from slate blue to warm ivory.',
    imageUrl: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=80',
    likes: 184,
    createdAt: 1739500000000,
  },
  {
    id: 'snap-udaipur-pichola',
    title: 'Dusk on Lake Pichola',
    destination: 'Udaipur, Rajasthan',
    category: 'Stays',
    author: 'Vikramaditya Nair',
    date: '2026-01-22',
    story: 'A quiet wooden boat gliding past illuminated sandstone domes while musicians tuned sitars along the palace terrace.',
    imageUrl: 'https://images.unsplash.com/photo-1615836245337-f5b9b2303f10?auto=format&fit=crop&w=1200&q=80',
    likes: 142,
    createdAt: 1737500000000,
  },
  {
    id: 'snap-kerala-backwaters',
    title: 'Slow Mornings Along the Lagoons',
    destination: 'Alleppey, Kerala',
    category: 'Nature',
    author: 'Meera Krishnan',
    date: '2025-12-18',
    story: 'Coconut palms mirrored in glassy green water, fresh appam on the deck, and only the rhythmic dip of the boatman’s pole.',
    imageUrl: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80',
    likes: 129,
    createdAt: 1734500000000,
  },
  {
    id: 'snap-varanasi-ghats',
    title: 'Lanterns & Bells at Dashashwamedh',
    destination: 'Varanasi, Uttar Pradesh',
    category: 'Culture',
    author: 'Kabir Sengupta',
    date: '2025-11-29',
    story: 'Watching the evening aarti from the river — brass lamps rising in unison while incense drifted across the wooden oars.',
    imageUrl: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=1200&q=80',
    likes: 167,
    createdAt: 1732800000000,
  },
  {
    id: 'snap-ladakh-pangong',
    title: 'High-Altitude Turquoise Silence',
    destination: 'Pangong Tso, Ladakh',
    category: 'Nature',
    author: 'Rohan Deshmukh',
    date: '2025-09-10',
    story: 'Every cloud crossing the valley repainted the lake a different shade of cobalt and teal at 14,000 feet.',
    imageUrl: 'https://images.unsplash.com/photo-1581793745862-99fde7fa73d2?auto=format&fit=crop&w=1200&q=80',
    likes: 203,
    createdAt: 1726000000000,
  },
  {
    id: 'snap-hampi-boulders',
    title: 'Golden Hour Among Ancient Ruins',
    destination: 'Hampi, Karnataka',
    category: 'Heritage',
    author: 'Priya Menon',
    date: '2025-11-04',
    story: 'Climbed Matanga Hill in the cool breeze to watch granite boulders and Vijayanagara shrines catch the last copper light.',
    imageUrl: 'https://images.unsplash.com/photo-1620766182966-c6eb5ed2b788?auto=format&fit=crop&w=1200&q=80',
    likes: 118,
    createdAt: 1730700000000,
  },
  {
    id: 'snap-kyoto-torii',
    title: 'Autumn Stroll Through Kyoto',
    destination: 'Kyoto, Japan',
    category: 'Global',
    author: 'Devika Sharma',
    date: '2025-10-21',
    story: 'Early morning cedar scent, vermilion shrines, and warm matcha at a quiet timber teahouse beside the bamboo path.',
    imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1200&q=80',
    likes: 156,
    createdAt: 1729500000000,
  },
  {
    id: 'snap-swiss-alps',
    title: 'Alpine Lakes After Fresh Snow',
    destination: 'Interlaken, Switzerland',
    category: 'Global',
    author: 'Arjun Malhotra',
    date: '2025-08-15',
    story: 'Stepped off the morning train to crisp mountain air, timber chalets, and glacial blue stretching to the ridge.',
    imageUrl: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1200&q=80',
    likes: 174,
    createdAt: 1723700000000,
  },
  {
    id: 'snap-amarvilas-courtyard',
    title: 'Reflecting Pools & Quiet Hospitality',
    destination: 'Agra, India',
    category: 'Stays',
    author: 'Nandini Iyer',
    date: '2026-01-08',
    story: 'Afternoon jasmine tea beneath the arches while swallows circled above the sandstone courtyard.',
    imageUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1200&q=80',
    likes: 98,
    createdAt: 1736300000000,
  },
];

const CATEGORIES: GalleryCategory[] = ['Heritage', 'Nature', 'Culture', 'Stays', 'Global'];

const SUGGESTED_DESTINATIONS = [
  'Agra, India',
  'Udaipur, Rajasthan',
  'Munnar & Alleppey, Kerala',
  'Varanasi, Uttar Pradesh',
  'Hampi, Karnataka',
  'Leh Ladakh',
  'Shimla, Himachal Pradesh',
  'Kyoto, Japan',
  'Interlaken, Switzerland',
];

interface ThemeStyles {
  id: string;
  cardBg: string;
  subText: string;
  accentBtn: string;
  inputBg: string;
  activeTab: string;
}

interface PhotoGalleryProps {
  theme: ThemeStyles;
  memories: GalleryMemory[];
  onAddMemory: (memory: GalleryMemory) => void;
  onDeleteMemory: (id: string) => void;
  onToggleLike: (id: string) => void;
  onPlanDestination: (destination: string) => void;
  showToast: (message: string, type?: string) => void;
  user: { name?: string } | null;
  mode: 'preview' | 'full';
  onOpenFullGallery?: () => void;
  title?: string;
}

function formatDisplayDate(dateStr: string): string {
  const parsed = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' });
}

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const result = reader.result as string;
      const img = new Image();
      img.onerror = () => reject(new Error('Selected file is not a valid image.'));
      img.onload = () => {
        const maxEdge = 1280;
        let { width, height } = img;
        if (width > maxEdge || height > maxEdge) {
          const ratio = Math.min(maxEdge / width, maxEdge / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

export default function PhotoGallery({
  theme,
  memories,
  onAddMemory,
  onDeleteMemory,
  onToggleLike,
  onPlanDestination,
  showToast,
  user,
  mode,
  onOpenFullGallery,
  title,
}: PhotoGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'liked'>('newest');
  const [lightboxId, setLightboxId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Upload modal state
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploadMode, setUploadMode] = useState<'file' | 'url'>('file');
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [formError, setFormError] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const todayStr = new Date().toISOString().slice(0, 10);
  const [form, setForm] = useState({
    title: '',
    destination: '',
    category: 'Heritage' as GalleryCategory,
    author: user?.name || '',
    date: todayStr,
    story: '',
    imageDataUrl: '',
    imageUrlInput: '',
  });

  useEffect(() => {
    if (uploadOpen && !form.author && user?.name) {
      setForm((prev) => ({ ...prev, author: user.name || '' }));
    }
  }, [uploadOpen, user?.name]);

  const userUploadsCount = useMemo(
    () => memories.filter((m) => m.isUserUpload).length,
    [memories]
  );

  const visibleMemories = useMemo(() => {
    let list = [...memories];

    if (mode === 'full') {
      if (selectedCategory === 'My Memories') {
        list = list.filter((m) => m.isUserUpload);
      } else if (selectedCategory !== 'All') {
        list = list.filter((m) => m.category === selectedCategory);
      }

      const q = searchQuery.trim().toLowerCase();
      if (q) {
        list = list.filter(
          (m) =>
            m.title.toLowerCase().includes(q) ||
            m.destination.toLowerCase().includes(q) ||
            m.author.toLowerCase().includes(q) ||
            m.story.toLowerCase().includes(q)
        );
      }
    }

    if (sortBy === 'liked' && mode === 'full') {
      list.sort((a, b) => b.likes - a.likes);
    } else {
      // Keep newest user uploads and recent snapshots first
      list.sort((a, b) => {
        if (Boolean(a.isUserUpload) !== Boolean(b.isUserUpload)) {
          return a.isUserUpload ? -1 : 1;
        }
        return b.createdAt - a.createdAt;
      });
    }

    return mode === 'preview' ? list.slice(0, 5) : list;
  }, [memories, mode, selectedCategory, searchQuery, sortBy]);

  const lightboxIndex = useMemo(
    () => (lightboxId ? visibleMemories.findIndex((m) => m.id === lightboxId) : -1),
    [lightboxId, visibleMemories]
  );
  const activePhoto = lightboxIndex >= 0 ? visibleMemories[lightboxIndex] : null;

  useEffect(() => {
    if (!activePhoto) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxId(null);
        setConfirmDeleteId(null);
      } else if (e.key === 'ArrowRight' && visibleMemories.length > 1) {
        const nextIdx = (lightboxIndex + 1) % visibleMemories.length;
        setLightboxId(visibleMemories[nextIdx].id);
        setConfirmDeleteId(null);
      } else if (e.key === 'ArrowLeft' && visibleMemories.length > 1) {
        const prevIdx = (lightboxIndex - 1 + visibleMemories.length) % visibleMemories.length;
        setLightboxId(visibleMemories[prevIdx].id);
        setConfirmDeleteId(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [activePhoto, lightboxIndex, visibleMemories]);

  const isMidnight = theme.id === 'midnight';
  const subtleSurface = isMidnight
    ? 'bg-slate-800/70 border-slate-700/80 text-slate-200 hover:bg-slate-800'
    : 'bg-black/[0.03] border-black/10 text-[#102A43] hover:bg-black/[0.06]';
  const dividerClass = isMidnight ? 'border-slate-700/70' : 'border-black/10';
  const modalBackdropBg = isMidnight ? 'bg-[#1E293B] text-slate-100 border-slate-700' : 'bg-white text-[#102A43] border-[#E4DFD3]';

  const resetUploadForm = () => {
    setForm({
      title: '',
      destination: '',
      category: 'Heritage',
      author: user?.name || '',
      date: new Date().toISOString().slice(0, 10),
      story: '',
      imageDataUrl: '',
      imageUrlInput: '',
    });
    setFormError('');
    setUploadMode('file');
  };

  const openUploadModal = () => {
    setFormError('');
    if (!form.author && user?.name) {
      setForm((prev) => ({ ...prev, author: user.name || '' }));
    }
    setUploadOpen(true);
  };

  const handleSelectedFile = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setFormError('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setFormError('Please choose an image smaller than 12 MB.');
      return;
    }
    setFormError('');
    setIsProcessingImage(true);
    try {
      const compressed = await compressImageFile(file);
      setForm((prev) => ({ ...prev, imageDataUrl: compressed }));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to load that photo.');
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleSelectedFile(file);
  };

  const handlePublishMemory = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedImage =
      uploadMode === 'file' ? form.imageDataUrl : form.imageUrlInput.trim();

    if (!resolvedImage) {
      setFormError(
        uploadMode === 'file'
          ? 'Please upload a photo from your device first.'
          : 'Please paste a valid image URL.'
      );
      return;
    }

    if (uploadMode === 'url') {
      try {
        const parsed = new URL(resolvedImage);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          setFormError('Image URL must start with http:// or https://');
          return;
        }
      } catch {
        setFormError('Please enter a valid image URL.');
        return;
      }
    }

    if (!form.title.trim()) {
      setFormError('Add a short title for this memory.');
      return;
    }
    if (!form.destination.trim()) {
      setFormError('Add the destination where this photo was captured.');
      return;
    }

    const newMemory: GalleryMemory = {
      id: `mem-${Date.now()}`,
      title: form.title.trim(),
      destination: form.destination.trim(),
      category: form.category,
      author: form.author.trim() || 'Guest Traveller',
      date: form.date || new Date().toISOString().slice(0, 10),
      story:
        form.story.trim() ||
        `A traveller snapshot captured in ${form.destination.trim()}.`,
      imageUrl: resolvedImage,
      likes: 1,
      liked: true,
      isUserUpload: true,
      createdAt: Date.now(),
    };

    onAddMemory(newMemory);
    setUploadOpen(false);
    resetUploadForm();
    if (mode === 'full' && selectedCategory !== 'All' && selectedCategory !== 'My Memories' && selectedCategory !== newMemory.category) {
      setSelectedCategory('All');
    }
    showToast('Memory added to the gallery!', 'success');
  };

  const handleSharePhoto = async (photo: GalleryMemory) => {
    const shareText = `${photo.title} — ${photo.destination} (captured by ${photo.author} on TravelMate AI)`;
    try {
      await navigator.clipboard.writeText(shareText);
      showToast('Memory caption copied to clipboard!', 'success');
    } catch {
      showToast('Unable to copy right now.', 'error');
    }
  };

  const handleDeleteClick = (id: string) => {
    if (confirmDeleteId === id) {
      onDeleteMemory(id);
      setConfirmDeleteId(null);
      if (lightboxId === id) {
        setLightboxId(null);
      }
      showToast('Memory removed from gallery.', 'info');
    } else {
      setConfirmDeleteId(id);
    }
  };

  const previewUrl =
    uploadMode === 'file' ? form.imageDataUrl : form.imageUrlInput.trim();

  const renderUploadModal = () => {
    if (!uploadOpen) return null;
    return (
      <div
        className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget) setUploadOpen(false);
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="upload-memory-title"
          className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border shadow-2xl p-6 sm:p-8 ${modalBackdropBg}`}
        >
          <div className={`flex items-start justify-between gap-4 pb-4 mb-6 border-b ${dividerClass}`}>
            <div>
              <h3 id="upload-memory-title" className="font-serif text-2xl font-bold">
                Share a Destination Memory
              </h3>
              <p className={`text-xs mt-1 ${theme.subText}`}>
                Upload a photo from your device or link one to add it to the traveller gallery. Saved locally in your browser.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setUploadOpen(false)}
              aria-label="Close upload dialog"
              className="p-2 rounded-full hover:bg-current/10 transition shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handlePublishMemory} className="space-y-5">
            {/* Upload method toggle */}
            <div className={`inline-flex items-center p-1 rounded-xl ${isMidnight ? 'bg-slate-800' : 'bg-black/[0.06]'}`}>
              <button
                type="button"
                onClick={() => {
                  setUploadMode('file');
                  setFormError('');
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                  uploadMode === 'file'
                    ? isMidnight
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-white text-[#102A43] shadow-sm'
                    : theme.subText
                }`}
              >
                <Upload className="w-3.5 h-3.5" /> Upload Photo
              </button>
              <button
                type="button"
                onClick={() => {
                  setUploadMode('url');
                  setFormError('');
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                  uploadMode === 'url'
                    ? isMidnight
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-white text-[#102A43] shadow-sm'
                    : theme.subText
                }`}
              >
                <LinkIcon className="w-3.5 h-3.5" /> Paste Image URL
              </button>
            </div>

            {/* File dropzone or URL input */}
            {uploadMode === 'file' ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`relative rounded-2xl border-2 border-dashed p-5 text-center cursor-pointer transition ${
                  isDragging
                    ? 'border-amber-500 bg-amber-500/10'
                    : isMidnight
                    ? 'border-slate-600 hover:border-amber-400 bg-slate-800/40'
                    : 'border-slate-300 hover:border-amber-500 bg-slate-50/80'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleSelectedFile(e.target.files?.[0])}
                />
                {form.imageDataUrl ? (
                  <div className="relative">
                    <img
                      src={form.imageDataUrl}
                      alt="Selected memory preview"
                      className="w-full h-56 object-cover rounded-xl"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setForm((prev) => ({ ...prev, imageDataUrl: '' }));
                      }}
                      className="absolute top-3 right-3 px-3 py-1.5 rounded-lg bg-black/70 text-white text-xs font-semibold hover:bg-black/85 transition"
                    >
                      Change Photo
                    </button>
                  </div>
                ) : (
                  <div className="py-6 flex flex-col items-center">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center mb-3">
                      <Camera className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-semibold">
                      {isProcessingImage
                        ? 'Optimizing your photo...'
                        : 'Drop your travel photo here, or click to browse'}
                    </p>
                    <p className={`text-xs mt-1 ${theme.subText}`}>
                      JPG, PNG, or WebP up to 12 MB
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <input
                  type="url"
                  value={form.imageUrlInput}
                  onChange={(e) => setForm((prev) => ({ ...prev, imageUrlInput: e.target.value }))}
                  placeholder="https://images.unsplash.com/..."
                  className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                    isMidnight
                      ? 'bg-slate-800 border-slate-700 text-white'
                      : 'bg-slate-50 border-slate-200 text-[#102A43]'
                  }`}
                />
                {previewUrl && (
                  <div className="rounded-xl overflow-hidden border border-current/10 h-44 bg-black/5">
                    <img
                      src={previewUrl}
                      alt="Memory URL preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Metadata Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Photo Title
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g. Sunset over City Palace"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                    isMidnight
                      ? 'bg-slate-800 border-slate-700 text-white'
                      : 'bg-slate-50 border-slate-200 text-[#102A43]'
                  }`}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Destination
                </label>
                <input
                  type="text"
                  list="gallery-destination-list"
                  value={form.destination}
                  onChange={(e) => setForm((prev) => ({ ...prev, destination: e.target.value }))}
                  placeholder="e.g. Udaipur, Rajasthan"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                    isMidnight
                      ? 'bg-slate-800 border-slate-700 text-white'
                      : 'bg-slate-50 border-slate-200 text-[#102A43]'
                  }`}
                />
                <datalist id="gallery-destination-list">
                  {SUGGESTED_DESTINATIONS.map((d) => (
                    <option key={d} value={d} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Category
                </label>
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, category: e.target.value as GalleryCategory }))
                  }
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                    isMidnight
                      ? 'bg-slate-800 border-slate-700 text-white'
                      : 'bg-slate-50 border-slate-200 text-[#102A43]'
                  }`}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Travel Date
                </label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                    isMidnight
                      ? 'bg-slate-800 border-slate-700 text-white'
                      : 'bg-slate-50 border-slate-200 text-[#102A43]'
                  }`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Photographer / Traveller Name
              </label>
              <input
                type="text"
                value={form.author}
                onChange={(e) => setForm((prev) => ({ ...prev, author: e.target.value }))}
                placeholder="Your name"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                  isMidnight
                    ? 'bg-slate-800 border-slate-700 text-white'
                    : 'bg-slate-50 border-slate-200 text-[#102A43]'
                }`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Memory Note <span className={`font-normal ${theme.subText}`}>(optional)</span>
              </label>
              <textarea
                rows={3}
                value={form.story}
                onChange={(e) => setForm((prev) => ({ ...prev, story: e.target.value }))}
                placeholder="Share a tip or short story behind this moment..."
                className={`w-full px-3.5 py-2.5 rounded-xl border text-sm resize-none focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                  isMidnight
                    ? 'bg-slate-800 border-slate-700 text-white'
                    : 'bg-slate-50 border-slate-200 text-[#102A43]'
                }`}
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs font-semibold text-rose-500">
                {formError}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium border transition ${subtleSurface}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isProcessingImage}
                className={`px-5 py-2.5 rounded-xl text-sm flex items-center gap-2 disabled:opacity-60 ${theme.accentBtn}`}
              >
                <Check className="w-4 h-4" /> Save to Gallery
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const renderLightbox = () => {
    if (!activePhoto) return null;
    const isConfirming = confirmDeleteId === activePhoto.id;
    return (
      <div
        className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setLightboxId(null);
            setConfirmDeleteId(null);
          }
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className={`relative w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-3xl border shadow-2xl grid grid-cols-1 lg:grid-cols-12 ${modalBackdropBg}`}
        >
          {/* Close */}
          <button
            type="button"
            onClick={() => {
              setLightboxId(null);
              setConfirmDeleteId(null);
            }}
            aria-label="Close photo viewer"
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-black/55 text-white hover:bg-black/75 transition"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Image pane */}
          <div className="lg:col-span-7 relative bg-black flex items-center justify-center min-h-[280px] sm:min-h-[420px] lg:min-h-[540px] rounded-t-3xl lg:rounded-l-3xl lg:rounded-tr-none overflow-hidden">
            <img
              src={activePhoto.imageUrl}
              alt={`${activePhoto.title} in ${activePhoto.destination}`}
              className="w-full h-full max-h-[68vh] lg:max-h-[85vh] object-contain"
            />
            {visibleMemories.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => {
                    const prevIdx =
                      (lightboxIndex - 1 + visibleMemories.length) % visibleMemories.length;
                    setLightboxId(visibleMemories[prevIdx].id);
                    setConfirmDeleteId(null);
                  }}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/55 text-white hover:bg-black/80 transition"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const nextIdx = (lightboxIndex + 1) % visibleMemories.length;
                    setLightboxId(visibleMemories[nextIdx].id);
                    setConfirmDeleteId(null);
                  }}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/55 text-white hover:bg-black/80 transition"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {/* Details pane */}
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className={`flex flex-wrap items-center gap-2 text-xs mb-3 ${theme.subText}`}>
                <span>{activePhoto.category}</span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-500" />
                  {activePhoto.destination}
                </span>
                {activePhoto.isUserUpload && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-500 font-semibold">Your Memory</span>
                  </>
                )}
              </div>

              <h3 className="font-serif text-2xl sm:text-3xl font-bold leading-tight mb-4">
                {activePhoto.title}
              </h3>

              <p className={`text-sm leading-relaxed mb-6 ${theme.subText}`}>
                {activePhoto.story}
              </p>

              <div className={`flex flex-wrap items-center gap-x-4 gap-y-2 text-xs pt-4 border-t ${dividerClass} ${theme.subText}`}>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <User className="w-3.5 h-3.5" /> {activePhoto.author}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" /> {formatDisplayDate(activePhoto.date)}
                </span>
              </div>
            </div>

            <div className={`space-y-3 pt-4 border-t ${dividerClass}`}>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleLike(activePhoto.id)}
                  className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-semibold border flex items-center justify-center gap-2 transition ${
                    activePhoto.liked
                      ? 'bg-rose-500/10 border-rose-500/30 text-rose-500'
                      : subtleSurface
                  }`}
                >
                  <Heart className={`w-4 h-4 ${activePhoto.liked ? 'fill-rose-500 text-rose-500' : ''}`} />
                  <span>{activePhoto.likes}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSharePhoto(activePhoto)}
                  className={`px-4 py-2.5 rounded-xl text-sm font-semibold border flex items-center justify-center gap-2 transition ${subtleSurface}`}
                  aria-label="Copy memory caption"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share</span>
                </button>
                {activePhoto.isUserUpload && (
                  <button
                    type="button"
                    onClick={() => handleDeleteClick(activePhoto.id)}
                    className={`px-3.5 py-2.5 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition ${
                      isConfirming
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'border-rose-500/30 text-rose-500 hover:bg-rose-500/10'
                    }`}
                  >
                    <Trash2 className="w-4 h-4" />
                    {isConfirming ? 'Confirm' : 'Delete'}
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setLightboxId(null);
                  onPlanDestination(activePhoto.destination);
                }}
                className={`w-full px-5 py-3 rounded-xl text-sm flex items-center justify-center gap-2 ${theme.accentBtn}`}
              >
                <Compass className="w-4 h-4" /> Plan Trip to {activePhoto.destination.split(',')[0]}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================================
  // HOME PAGE EDITORIAL PREVIEW MODE
  // ============================================================================
  if (mode === 'preview') {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-500 mb-2">
              Traveller Photo Journal
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold">
              {title || 'Snapshot Gallery & Memories'}
            </h2>
            <p className={`text-sm mt-2 max-w-xl ${theme.subText}`}>
              Real moments from across India and beyond — upload your own destination photos to keep them alongside curated traveller snapshots.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={openUploadModal}
              className={`px-4 py-2.5 rounded-xl text-sm flex items-center gap-2 whitespace-nowrap ${theme.accentBtn}`}
            >
              <Plus className="w-4 h-4" /> Upload Memory
            </button>
            {onOpenFullGallery && (
              <button
                type="button"
                onClick={onOpenFullGallery}
                className={`px-4 py-2.5 rounded-xl text-sm font-semibold border flex items-center gap-1.5 whitespace-nowrap transition ${subtleSurface}`}
              >
                View All ({memories.length}) <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Asymmetric editorial grid: 1 featured lead + 4 supporting frames */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {visibleMemories.map((photo, index) => {
            const isLead = index === 0;
            return (
              <article
                key={photo.id}
                className={`group rounded-3xl overflow-hidden border transition-all duration-300 hover:shadow-xl flex flex-col ${
                  isLead ? 'md:col-span-2 lg:row-span-2' : ''
                } ${theme.cardBg}`}
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setLightboxId(photo.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setLightboxId(photo.id);
                    }
                  }}
                  className={`relative overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                    isLead ? 'h-80 lg:h-full lg:min-h-[430px]' : 'h-48'
                  }`}
                >
                  <img
                    src={photo.imageUrl}
                    alt={`${photo.title} in ${photo.destination}`}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleLike(photo.id);
                    }}
                    aria-label={photo.liked ? 'Unlike photo' : 'Like photo'}
                    className="absolute top-3.5 right-3.5 px-2.5 py-1.5 rounded-full bg-black/45 backdrop-blur-sm text-white text-xs font-medium flex items-center gap-1.5 hover:bg-black/65 transition"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        photo.liked ? 'fill-rose-400 text-rose-400' : 'text-white'
                      }`}
                    />
                    <span>{photo.likes}</span>
                  </button>

                  <div className="absolute bottom-0 inset-x-0 p-4 sm:p-5 text-white">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-white/85 mb-1">
                      <span>{photo.destination}</span>
                      <span aria-hidden="true">·</span>
                      <span>{photo.author}</span>
                      {photo.isUserUpload && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-300 font-semibold">Uploaded</span>
                        </>
                      )}
                    </div>
                    <h3
                      className={`font-serif font-bold leading-snug ${
                        isLead ? 'text-2xl sm:text-3xl' : 'text-base'
                      }`}
                    >
                      {photo.title}
                    </h3>
                    {isLead && (
                      <p className="text-xs sm:text-sm text-white/85 mt-2 line-clamp-2 max-w-lg">
                        {photo.story}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {renderUploadModal()}
        {renderLightbox()}
      </section>
    );
  }

  // ============================================================================
  // FULL DEDICATED PHOTO GALLERY PAGE
  // ============================================================================
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 mb-8 border-b border-current/10">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-500 mb-2">
            Traveller Photo Journal
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-tight">
            {title || 'Photo Gallery & Memories'}
          </h1>
          <p className={`text-sm sm:text-base mt-3 max-w-2xl ${theme.subText}`}>
            Browse sunlit ghats, misty plantations, and alpine lakes shared by travellers — or upload your own snapshots to preserve every journey.
          </p>
          <div className={`flex flex-wrap items-center gap-2 text-xs mt-4 ${theme.subText}`}>
            <span>{memories.length} snapshots</span>
            <span aria-hidden="true">·</span>
            <span>{userUploadsCount} uploaded by you</span>
            <span aria-hidden="true">·</span>
            <span>Stored privately in your browser</span>
          </div>
        </div>
        <button
          type="button"
          onClick={openUploadModal}
          className={`px-5 py-3 rounded-2xl text-sm flex items-center justify-center gap-2 shrink-0 ${theme.accentBtn}`}
        >
          <Upload className="w-4 h-4" /> Upload Your Memory
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter gallery by category">
          {['All', 'My Memories', ...CATEGORIES].map((cat) => {
            const active = selectedCategory === cat;
            const label =
              cat === 'My Memories' ? `My Memories (${userUploadsCount})` : cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition border ${
                  active
                    ? theme.activeTab + ' border-transparent'
                    : isMidnight
                    ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    : 'border-black/10 hover:bg-black/[0.04]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 ${theme.subText}`} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search place, title, or traveller..."
              className={`w-full pl-10 pr-3.5 py-2 rounded-xl border text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
                isMidnight
                  ? 'bg-slate-800 border-slate-700 text-white'
                  : 'bg-white border-slate-200 text-[#102A43]'
              }`}
            />
          </div>
          <select
            aria-label="Sort photos"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'newest' | 'liked')}
            className={`px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500/40 ${
              isMidnight
                ? 'bg-slate-800 border-slate-700 text-white'
                : 'bg-white border-slate-200 text-[#102A43]'
            }`}
          >
            <option value="newest">Newest First</option>
            <option value="liked">Most Liked</option>
          </select>
        </div>
      </div>

      {/* Empty State */}
      {visibleMemories.length === 0 ? (
        <div className={`rounded-3xl border p-12 text-center ${theme.cardBg}`}>
          <ImageIcon className="w-12 h-12 mx-auto text-amber-500/80 mb-4" />
          <h3 className="font-serif text-2xl font-bold mb-2">
            {selectedCategory === 'My Memories'
              ? 'No Uploaded Memories Yet'
              : 'No Matching Snapshots'}
          </h3>
          <p className={`text-sm max-w-md mx-auto mb-6 ${theme.subText}`}>
            {selectedCategory === 'My Memories'
              ? 'Start building your personal travel album by uploading a favorite photograph and story.'
              : 'Try clearing your search query or switching to another destination category.'}
          </p>
          {selectedCategory === 'My Memories' ? (
            <button
              type="button"
              onClick={openUploadModal}
              className={`px-5 py-2.5 rounded-xl text-sm inline-flex items-center gap-2 ${theme.accentBtn}`}
            >
              <Plus className="w-4 h-4" /> Upload First Memory
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('All');
                setSearchQuery('');
              }}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold border transition ${subtleSurface}`}
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        /* Editorial 3-Column Gallery Grid */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleMemories.map((photo) => {
            const isConfirming = confirmDeleteId === photo.id;
            return (
              <article
                key={photo.id}
                className={`group rounded-3xl overflow-hidden border transition-all duration-300 hover:shadow-xl flex flex-col ${theme.cardBg}`}
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setLightboxId(photo.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setLightboxId(photo.id);
                    }
                  }}
                  className="relative h-64 overflow-hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                >
                  <img
                    src={photo.imageUrl}
                    alt={`${photo.title} in ${photo.destination}`}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleLike(photo.id);
                    }}
                    aria-label={photo.liked ? 'Unlike photo' : 'Like photo'}
                    className="absolute top-3.5 right-3.5 px-2.5 py-1.5 rounded-full bg-black/45 backdrop-blur-sm text-white text-xs font-medium flex items-center gap-1.5 hover:bg-black/65 transition"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        photo.liked ? 'fill-rose-400 text-rose-400' : 'text-white'
                      }`}
                    />
                    <span>{photo.likes}</span>
                  </button>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className={`flex flex-wrap items-center gap-1.5 text-xs mb-1.5 ${theme.subText}`}>
                      <span>{photo.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{photo.destination}</span>
                      {photo.isUserUpload && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-amber-500 font-semibold">Your Memory</span>
                        </>
                      )}
                    </div>
                    <h3
                      onClick={() => setLightboxId(photo.id)}
                      className="font-serif text-xl font-bold leading-snug mb-2 cursor-pointer hover:text-amber-500 transition"
                    >
                      {photo.title}
                    </h3>
                    <p className={`text-xs leading-relaxed line-clamp-2 ${theme.subText}`}>
                      {photo.story}
                    </p>
                  </div>

                  <div className={`flex items-center justify-between gap-3 pt-3 border-t ${dividerClass}`}>
                    <div className={`text-xs truncate ${theme.subText}`}>
                      <span className="font-medium">{photo.author}</span>
                      <span aria-hidden="true"> · </span>
                      <span>{formatDisplayDate(photo.date)}</span>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {photo.isUserUpload && (
                        <button
                          type="button"
                          onClick={() => handleDeleteClick(photo.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition flex items-center gap-1 ${
                            isConfirming
                              ? 'bg-rose-600 text-white'
                              : 'text-rose-500 hover:bg-rose-500/10'
                          }`}
                          aria-label={isConfirming ? 'Confirm delete memory' : 'Delete memory'}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {isConfirming && 'Confirm'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onPlanDestination(photo.destination)}
                        className="text-xs font-semibold text-amber-500 hover:underline whitespace-nowrap"
                      >
                        Plan Trip
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {renderUploadModal()}
      {renderLightbox()}
    </main>
  );
}
