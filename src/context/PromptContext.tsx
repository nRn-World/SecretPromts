import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { PromptItem, INITIAL_PROMPTS } from '../data/initialPrompts';
import {
  CANONICAL_CATEGORY_KEYS,
  getCategoryByKey,
  getCategorySlug,
  SITE_NAME,
  SITE_URL,
} from '../data/taxonomy';
import { getLocalDateString, getDateSortValue } from '../utils/date';
import { findPromptBySlug, getPromptSlug, slugify } from '../utils/slug';
import {
  type AppRoute,
  type LegalPageKey,
  buildCanonicalUrl,
  navigateTo,
  parseRoute,
} from '../utils/router';
import { updateSeoMetadata } from '../utils/seo';
import { filterAndSanitizePrompts } from '../utils/promptSanitizer';
import {
  subscribePrompts, addPrompt as addPromptFS, updatePrompt as updatePromptFS,
  deletePrompt as deletePromptFS, subscribeCategories,
  addCategory as addCategoryFS, editCategory as editCategoryFS,
  deleteCategory as deleteCategoryFS, seedInitialData,
  toggleLike as toggleLikeFS,
} from '../firebase/firestore';
import { useAuth } from './AuthContext';

interface PromptContextType {
  prompts: PromptItem[];
  isLoadingPrompts: boolean;
  addPrompt: (promptData: Omit<PromptItem, 'id' | 'createdAt'>) => Promise<void>;
  updatePrompt: (id: string, promptData: Partial<PromptItem>) => Promise<void>;
  deletePrompt: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => void;
  toggleLike: (id: string) => void;
  likeOnce: (id: string) => void;
  incrementView: (id: string) => void;

  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  selectedModel: string;
  setSelectedModel: (model: string) => void;
  selectedTag: string;
  setSelectedTag: (tag: string) => void;
  selectedTier: 'all' | 'free' | 'premium';
  setSelectedTier: (tier: 'all' | 'free' | 'premium') => void;
  sortBy: 'likes' | 'favorites' | 'newest' | 'top-users';
  setSortBy: (sort: 'likes' | 'favorites' | 'newest' | 'top-users') => void;

  activeTab: 'all' | 'favorites' | 'my-creations';
  setActiveTab: (tab: 'all' | 'favorites' | 'my-creations') => void;

  route: AppRoute;
  activeLegalPage: LegalPageKey | null;
  openLegalPage: (page: LegalPageKey | null) => void;
  goHome: () => void;

  filteredPrompts: PromptItem[];
  allTags: string[];
  totalPrompts: number;
  totalAuthors: number;
  totalLikes: number;

  exportPrompts: () => void;
  importPrompts: (jsonString: string) => boolean;

  isCreateModalOpen: boolean;
  setIsCreateModalOpen: (isOpen: boolean) => void;

  selectedPromptForDetail: PromptItem | null;
  setSelectedPromptForDetail: (prompt: PromptItem | null) => void;

  isAdmin: boolean;
  isAuthor: boolean;
  loginAdmin: (password: string) => boolean;
  logoutAdmin: () => void;

  categories: string[];
  addCategory: (name: string) => Promise<boolean>;
  editCategory: (oldName: string, newName: string) => Promise<boolean>;
  deleteCategory: (name: string) => Promise<boolean>;

  editingPrompt: PromptItem | null;
  setEditingPrompt: (prompt: PromptItem | null) => void;

  isManageCategoriesOpen: boolean;
  setIsManageCategoriesOpen: (isOpen: boolean) => void;

  isAdminLoginOpen: boolean;
  setIsAdminLoginOpen: (isOpen: boolean) => void;

  isSaving: boolean;

  selectedProfileUid: string | null;
  openUserProfile: (uid: string) => void;
  closeUserProfile: () => void;
}

const PromptContext = createContext<PromptContextType | undefined>(undefined);

export const PromptProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isAdmin, isAuthor } = useAuth();

  const [prompts, setPrompts] = useState<PromptItem[]>(() =>
    filterAndSanitizePrompts(INITIAL_PROMPTS)
  );
  const [isLoadingPrompts, setIsLoadingPrompts] = useState(false);
  const [categories, setCategoriesState] = useState<string[]>([...CANONICAL_CATEGORY_KEYS]);
  const [localFavorites, setLocalFavorites] = useState<Set<string>>(new Set());
  const [userLikes, setUserLikes] = useState<Set<string>>(new Set());

  const [route, setRoute] = useState<AppRoute>(() => parseRoute());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategoryState] = useState<string>(() => {
    const initial = parseRoute();
    return initial.type === 'category' ? initial.categoryKey : 'Alla';
  });
  const [selectedModel, setSelectedModel] = useState('Alla');
  const [selectedTag, setSelectedTag] = useState('Alla');
  const [selectedTier, setSelectedTier] = useState<'all' | 'free' | 'premium'>('all');
  const [sortBy, setSortBy] = useState<'likes' | 'favorites' | 'newest' | 'top-users'>('newest');
  const [activeTab, setActiveTab] = useState<'all' | 'favorites' | 'my-creations'>('all');
  const [activeLegalPage, setActiveLegalPage] = useState<LegalPageKey | null>(() => {
    const initial = parseRoute();
    return initial.type === 'legal' ? initial.page : null;
  });

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedPromptForDetail, setSelectedPromptState] = useState<PromptItem | null>(null);
  const [editingPrompt, setEditingPrompt] = useState<PromptItem | null>(null);
  const [isManageCategoriesOpen, setIsManageCategoriesOpen] = useState(false);
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [viewCounts, setViewCounts] = useState<Record<string, number>>({});
  const [selectedProfileUid, setSelectedProfileUid] = useState<string | null>(null);

  const openUserProfile = (uid: string) => setSelectedProfileUid(uid);
  const closeUserProfile = () => setSelectedProfileUid(null);

  // Sync browser navigation (back/forward & programmatic navigateTo)
  useEffect(() => {
    const handlePopState = () => {
      const next = parseRoute();
      setRoute(next);
      if (next.type === 'category') {
        setSelectedCategoryState(next.categoryKey);
        setSelectedPromptState(null);
        setActiveLegalPage(null);
      } else if (next.type === 'legal') {
        setActiveLegalPage(next.page);
        setSelectedPromptState(null);
      } else if (next.type === 'home') {
        setSelectedCategoryState('Alla');
        setSelectedPromptState(null);
        setActiveLegalPage(null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Resolve direct /prompt/<slug> URLs once prompts are loaded
  useEffect(() => {
    if (route.type !== 'prompt' || prompts.length === 0) return;
    const match = findPromptBySlug(route.slug, prompts);
    if (match) {
      setSelectedPromptState(match);
      setActiveLegalPage(null);
    }
  }, [route, prompts]);

  const setSelectedPromptForDetail = useCallback((prompt: PromptItem | null) => {
    setSelectedPromptState(prompt);
    if (prompt) {
      const slug = getPromptSlug(prompt, prompts);
      navigateTo({ type: 'prompt', slug });
    } else if (selectedCategory !== 'Alla') {
      const catSlug = getCategorySlug(selectedCategory);
      if (catSlug) {
        navigateTo({ type: 'category', slug: catSlug, categoryKey: selectedCategory });
      } else {
        navigateTo({ type: 'home' });
      }
    } else {
      navigateTo({ type: 'home' });
    }
  }, [prompts, selectedCategory]);

  const setSelectedCategory = useCallback((category: string) => {
    setSelectedCategoryState(category);
    setActiveLegalPage(null);
    if (category === 'Alla') {
      navigateTo({ type: 'home' });
    } else {
      const slug = getCategorySlug(category);
      if (slug) {
        navigateTo({ type: 'category', slug, categoryKey: category });
      }
    }
  }, []);

  const openLegalPage = useCallback((page: LegalPageKey | null) => {
    setActiveLegalPage(page);
    if (page) {
      navigateTo({ type: 'legal', page });
    } else if (selectedCategory !== 'Alla') {
      const catSlug = getCategorySlug(selectedCategory);
      navigateTo(catSlug ? { type: 'category', slug: catSlug, categoryKey: selectedCategory } : { type: 'home' });
    } else {
      navigateTo({ type: 'home' });
    }
  }, [selectedCategory]);

  const goHome = useCallback(() => {
    setSelectedCategoryState('Alla');
    setSelectedModel('Alla');
    setSelectedTag('Alla');
    setSelectedTier('all');
    setSearchQuery('');
    setActiveTab('all');
    setSelectedPromptState(null);
    setActiveLegalPage(null);
    navigateTo({ type: 'home' });
  }, []);

  // Update dynamic SEO title, description, canonical & Open Graph tags
  useEffect(() => {
    if (selectedPromptForDetail) {
      const slug = getPromptSlug(selectedPromptForDetail, prompts);
      const ogImg = selectedPromptForDetail.imageUrl?.startsWith('http')
        ? selectedPromptForDetail.imageUrl
        : `${SITE_URL}/og/${slug}.jpg`;
      updateSeoMetadata({
        title: `${selectedPromptForDetail.title} — ${selectedPromptForDetail.model} AI Prompt`,
        description:
          selectedPromptForDetail.description ||
          `Copy this tested ${selectedPromptForDetail.model} prompt in ${selectedPromptForDetail.category} with reference image on ${SITE_NAME}.`,
        canonicalUrl: buildCanonicalUrl({ type: 'prompt', slug }),
        ogImage: ogImg,
        ogType: 'article',
      });
      return;
    }

    if (activeLegalPage) {
      const legalTitles: Record<LegalPageKey, string> = {
        privacy: 'Privacy Policy',
        terms: 'Terms of Use',
        dmca: 'Report Content & DMCA Policy',
        contact: 'Contact SecretPrompts',
      };
      updateSeoMetadata({
        title: legalTitles[activeLegalPage],
        description: `${legalTitles[activeLegalPage]} for ${SITE_NAME} — AI prompt gallery.`,
        canonicalUrl: buildCanonicalUrl({ type: 'legal', page: activeLegalPage }),
      });
      return;
    }

    if (selectedCategory !== 'Alla') {
      const catMeta = getCategoryByKey(selectedCategory);
      if (catMeta) {
        updateSeoMetadata({
          title: catMeta.seoTitle,
          description: catMeta.seoDescription,
          canonicalUrl: buildCanonicalUrl({ type: 'category', slug: catMeta.slug, categoryKey: catMeta.key }),
        });
        return;
      }
    }

    updateSeoMetadata({
      title: 'SecretPrompts — Tested AI Image Prompts with Reference Results',
      description: 'Browse tested AI prompts with reference images for Midjourney, ChatGPT, Gemini & DALL-E. Filter by category or model and copy any prompt with one click.',
      canonicalUrl: buildCanonicalUrl({ type: 'home' }),
    });
  }, [selectedPromptForDetail, activeLegalPage, selectedCategory, prompts]);

  useEffect(() => {
    seedInitialData(INITIAL_PROMPTS, [...CANONICAL_CATEGORY_KEYS]);
  }, []);

  useEffect(() => {
    const unsub = subscribePrompts((items) => {
      const cleaned = filterAndSanitizePrompts(items.length > 0 ? items : INITIAL_PROMPTS);
      setPrompts(cleaned.map(p => ({
        ...p,
        isFavorite: localFavorites.has(p.id),
        isLiked: userLikes.has(p.id),
        likesCount: p.likesCount ?? 0,
        viewCount: viewCounts[p.id] ?? p.viewCount ?? 0,
      })));
      setIsLoadingPrompts(false);
    });
    return unsub;
  }, [localFavorites, userLikes, viewCounts]);

  useEffect(() => {
    const unsub = subscribeCategories((list) => {
      if (list && list.length > 0) {
        const merged = Array.from(new Set([...CANONICAL_CATEGORY_KEYS, ...list]));
        setCategoriesState(merged);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    setPrompts(prev => prev.map(p => ({
      ...p,
      isFavorite: localFavorites.has(p.id),
      isLiked: userLikes.has(p.id),
    })));
  }, [localFavorites, userLikes]);

  useEffect(() => {
    if (user.isGuest && activeTab !== 'all') {
      setActiveTab('all');
    }
  }, [user.isGuest, activeTab]);

  useEffect(() => {
    const saved = localStorage.getItem('secret_prompts_favorites_v3');
    if (saved) {
      try {
        setLocalFavorites(new Set(JSON.parse(saved)));
      } catch {}
    }
    const savedLikes = localStorage.getItem('secret_prompts_likes_v1');
    if (savedLikes) {
      try {
        setUserLikes(new Set(JSON.parse(savedLikes)));
      } catch {}
    }
    const savedViews = localStorage.getItem('secret_prompts_views_v1');
    if (savedViews) {
      try { setViewCounts(JSON.parse(savedViews)); } catch {}
    }
  }, []);

  const incrementView = (id: string) => {
    setViewCounts(prev => {
      const next = { ...prev, [id]: (prev[id] ?? 0) + 1 };
      localStorage.setItem('secret_prompts_views_v1', JSON.stringify(next));
      return next;
    });
    setPrompts(prev => prev.map(p =>
      p.id === id ? { ...p, viewCount: (p.viewCount ?? 0) + 1 } : p
    ));
    if (selectedPromptForDetail?.id === id) {
      setSelectedPromptState(prev => prev ? { ...prev, viewCount: (prev.viewCount ?? 0) + 1 } : null);
    }
  };

  const addPrompt = async (promptData: Omit<PromptItem, 'id' | 'createdAt'>) => {
    setIsSaving(true);
    try {
      const data: Omit<PromptItem, 'id'> = {
        ...promptData,
        slug: promptData.slug ? slugify(promptData.slug) : slugify(promptData.title),
        tier: promptData.tier ?? 'free',
        createdAt: getLocalDateString(),
        isCustom: true,
        variables: promptData.variables?.length ? promptData.variables : extractVariables(promptData.promptText),
        authorId: user.isGuest ? undefined : user.id,
        authorName: user.isGuest ? undefined : user.displayName,
      };
      await addPromptFS(data);
    } finally {
      setIsSaving(false);
    }
  };

  const updatePrompt = async (id: string, promptData: Partial<PromptItem>) => {
    const data = { ...promptData };
    if (data.promptText) {
      data.variables = extractVariables(data.promptText);
    }
    if (data.title && !data.slug) {
      data.slug = slugify(data.title);
    }
    await updatePromptFS(id, data);
    if (selectedPromptForDetail?.id === id) {
      setSelectedPromptState(prev => prev ? { ...prev, ...data } : null);
    }
  };

  const deletePrompt = async (id: string) => {
    await deletePromptFS(id);
    if (selectedPromptForDetail?.id === id) {
      setSelectedPromptForDetail(null);
    }
  };

  const toggleFavorite = (id: string) => {
    setLocalFavorites(prev => {
      const next = new Set(prev);
      const wasFav = next.has(id);
      if (wasFav) next.delete(id);
      else next.add(id);
      localStorage.setItem('secret_prompts_favorites_v3', JSON.stringify([...next]));
      // Sync selectedPromptForDetail
      if (selectedPromptForDetail?.id === id) {
        setSelectedPromptState(prev => prev ? { ...prev, isFavorite: !wasFav } : null);
      }
      return next;
    });
    // Track favoritesCount for sorting
    setPrompts(prev => prev.map(p =>
      p.id === id ? { ...p, isFavorite: !p.isFavorite, favoritesCount: (p.favoritesCount ?? 0) + (p.isFavorite ? -1 : 1) } : p
    ));
  };

  const toggleLike = (id: string) => {
    const wasLiked = userLikes.has(id);
    setUserLikes(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      localStorage.setItem('secret_prompts_likes_v1', JSON.stringify([...next]));
      return next;
    });
    // Sync selectedPromptForDetail
    if (selectedPromptForDetail?.id === id) {
      setSelectedPromptState(prev => prev ? {
        ...prev,
        isLiked: !wasLiked,
        likesCount: (prev.likesCount ?? 0) + (wasLiked ? -1 : 1)
      } : null);
    }
    // Update likesCount optimistically in prompts
    setPrompts(prev => prev.map(p =>
      p.id === id ? { ...p, likesCount: (p.likesCount ?? 0) + (wasLiked ? -1 : 1), isLiked: !wasLiked } : p
    ));
    // Sync to Firestore if authenticated
    if (user.email && !user.isGuest) {
      const prompt = prompts.find(p => p.id === id);
      toggleLikeFS(
        id, 
        user.email, 
        wasLiked, 
        prompt?.authorId, 
        prompt?.title, 
        user.displayName,
        user.id
      );
    }
  };

  /** Adds at most 1 like per image/prompt (used when copying a prompt). */
  const likeOnce = (id: string) => {
    const prompt = prompts.find(p => p.id === id);
    if (userLikes.has(id) || prompt?.isLiked) return;
    toggleLike(id);
  };

  const extractVariables = (text: string) => {
    const regex = /\[([^\]]+)\]/g;
    const matches = [];
    let match;
    const seen = new Set<string>();
    while ((match = regex.exec(text)) !== null) {
      const varName = match[1];
      if (!seen.has(varName)) {
        seen.add(varName);
        matches.push({ name: varName, defaultValue: '', description: `Värde för ${varName}` });
      }
    }
    return matches;
  };

  const loginAdmin = (_password: string) => false;
  const logoutAdmin = () => {};

  const addCategory = async (name: string) => {
    return addCategoryFS(name, categories);
  };

  const editCategory = async (oldName: string, newName: string) => {
    return editCategoryFS(oldName, newName, categories, prompts);
  };

  const deleteCategory = async (name: string) => {
    return deleteCategoryFS(name, categories, prompts);
  };

  const allTags = useMemo(() => {
    const tagsSet = new Set<string>();
    prompts.forEach(p => p.tags?.forEach(t => tagsSet.add(t)));
    return Array.from(tagsSet).sort();
  }, [prompts]);

  const totalPrompts = prompts.length;
  const totalAuthors = useMemo(() => {
    const authors = new Set(prompts.filter(p => p.authorId).map(p => p.authorId));
    return authors.size;
  }, [prompts]);
  const totalLikes = useMemo(() => {
    return prompts.reduce((sum, p) => sum + (p.likesCount || 0), 0);
  }, [prompts]);

  const authorPromptCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    prompts.forEach(p => { if (p.authorId) counts[p.authorId] = (counts[p.authorId] || 0) + 1; });
    return counts;
  }, [prompts]);

  const filteredPrompts = useMemo(() => {
    return prompts.filter(p => {
      if (activeTab === 'favorites' && !p.isFavorite) return false;
      if (activeTab === 'my-creations' && (!p.isCustom || (p.authorId && p.authorId !== user.id))) return false;
      if (selectedCategory !== 'Alla' && p.category !== selectedCategory) return false;
      if (selectedModel !== 'Alla' && !p.model.toLowerCase().includes(selectedModel.toLowerCase())) return false;
      if (selectedTag !== 'Alla' && !p.tags?.some(t => t.toLowerCase() === selectedTag.toLowerCase())) return false;
      const promptTier = p.tier ?? 'free';
      if (selectedTier !== 'all' && promptTier !== selectedTier) return false;

      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchesTitle = p.title.toLowerCase().includes(q);
        const matchesDesc = (p.description || '').toLowerCase().includes(q);
        const matchesPrompt = p.promptText.toLowerCase().includes(q);
        const matchesTags = (p.tags || []).some(t => t.toLowerCase().includes(q));
        if (!matchesTitle && !matchesDesc && !matchesPrompt && !matchesTags) return false;
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'newest') return getDateSortValue(b.createdAt) - getDateSortValue(a.createdAt);
      else if (sortBy === 'likes') return (b.likesCount ?? 0) - (a.likesCount ?? 0);
      else if (sortBy === 'favorites') return (b.favoritesCount ?? 0) - (a.favoritesCount ?? 0);
      else if (sortBy === 'top-users') {
        const aCount = a.authorId ? (authorPromptCounts[a.authorId] ?? 0) : 0;
        const bCount = b.authorId ? (authorPromptCounts[b.authorId] ?? 0) : 0;
        return bCount - aCount;
      }
      return 0;
    });
  }, [prompts, searchQuery, selectedCategory, selectedModel, selectedTag, selectedTier, sortBy, activeTab, authorPromptCounts, user.id]);

  const exportPrompts = () => {
    const dataStr = JSON.stringify({ prompts, categories }, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const exportFileDefaultName = `secret-prompts-backup-${getLocalDateString()}.json`;
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', url);
    linkElement.setAttribute('download', exportFileDefaultName);
    document.body.appendChild(linkElement);
    linkElement.click();
    document.body.removeChild(linkElement);
    URL.revokeObjectURL(url);
  };

  const importPrompts = (jsonString: string) => {
    try {
      const parsed = JSON.parse(jsonString);
      let importedPrompts: PromptItem[] = [];
      let importedCategories: string[] = [];

      if (Array.isArray(parsed)) {
        importedPrompts = parsed;
      } else if (parsed && Array.isArray(parsed.prompts)) {
        importedPrompts = parsed.prompts;
        if (Array.isArray(parsed.categories)) importedCategories = parsed.categories;
      }

      const validItems = importedPrompts.filter(item => item.id && item.title && item.promptText && item.imageUrl);
      if (validItems.length > 0) {
        const merged = Array.from(new Set(['Alla', ...importedCategories, ...categories]));
        setCategoriesState(merged);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  return (
    <PromptContext.Provider
      value={{
        prompts, isLoadingPrompts, addPrompt, updatePrompt, deletePrompt, toggleFavorite, toggleLike, likeOnce, incrementView,
        searchQuery, setSearchQuery, selectedCategory, setSelectedCategory,
        selectedModel, setSelectedModel, selectedTag, setSelectedTag,
        selectedTier, setSelectedTier,
        sortBy, setSortBy, activeTab, setActiveTab,
        route, activeLegalPage, openLegalPage, goHome,
        filteredPrompts, allTags, totalPrompts, totalAuthors, totalLikes, exportPrompts, importPrompts,
        isCreateModalOpen, setIsCreateModalOpen,
        selectedPromptForDetail, setSelectedPromptForDetail,
        isAdmin, isAuthor, loginAdmin, logoutAdmin,
        categories, addCategory, editCategory, deleteCategory,
        editingPrompt, setEditingPrompt,
        isManageCategoriesOpen, setIsManageCategoriesOpen,
        isAdminLoginOpen, setIsAdminLoginOpen,
        isSaving,
        selectedProfileUid, openUserProfile, closeUserProfile,
      }}
    >
      {children}
    </PromptContext.Provider>
  );
};

export const usePrompts = () => {
  const context = useContext(PromptContext);
  if (!context) throw new Error('usePrompts must be used within a PromptProvider');
  return context;
};
