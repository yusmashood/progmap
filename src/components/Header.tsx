import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Briefcase,
  Building2,
  ChevronDown,
  Compass,
  FolderKanban,
  GraduationCap,
  Hammer,
  HandHeart,
  Layers,
  Menu,
  Search,
  Stethoscope,
  X,
} from 'lucide-react';
import {
  AppRoute,
  ExperientialLearningOpportunity,
  ExperientialLearningQualityProfile,
  ExperientialLearningRemunerationProfile,
  ProgrammeProviderSegment,
  PublicOpportunityCategoryKey,
  SearchSuggestion,
} from '../types/programme';
import {
  PROGRAMME_PROVIDER_SEGMENTS,
  PUBLIC_OPPORTUNITY_CATEGORIES,
} from '../utils/discoveryFilters';
import {
  getProgrammeSearchSuggestions,
  normalizeSearchQuery,
} from '../utils/searchHelpers';

interface HeaderProps {
  currentRoute: AppRoute;
  selectedProviderSegment?: '' | ProgrammeProviderSegment;
  selectedOpportunityCategory?: PublicOpportunityCategoryKey;
  searchQuery: string;
  customOpportunities?: ExperientialLearningOpportunity[];
  customRemunerations?: Record<string, ExperientialLearningRemunerationProfile>;
  customQualities?: Record<string, ExperientialLearningQualityProfile>;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onSelectProgrammeSegment: (segment?: ProgrammeProviderSegment) => void;
  onSelectOpportunityCategory: (category: PublicOpportunityCategoryKey) => void;
  onSearchSubmit: (query: string) => void;
  onSelectSuggestion: (suggestion: SearchSuggestion) => void;
}

type PrimaryMenuKey = 'home' | 'programmes' | 'opportunities' | 'about';
type DropdownKey = 'programmes' | 'opportunities';

function renderOpportunityIcon(key: PublicOpportunityCategoryKey) {
  const cls = 'h-4 w-4 shrink-0 text-teal-700 pointer-events-none';
  switch (key) {
    case 'all':
      return <Layers className={cls} aria-hidden="true" />;
    case 'siwes-industrial':
      return <Building2 className={cls} aria-hidden="true" />;
    case 'internships':
      return <Briefcase className={cls} aria-hidden="true" />;
    case 'service-learning':
      return <HandHeart className={cls} aria-hidden="true" />;
    case 'field-placements':
      return <Compass className={cls} aria-hidden="true" />;
    case 'apprenticeships':
      return <Hammer className={cls} aria-hidden="true" />;
    case 'graduate-trainee':
      return <GraduationCap className={cls} aria-hidden="true" />;
    case 'clinical-professional':
      return <Stethoscope className={cls} aria-hidden="true" />;
    case 'paid-project-based':
      return <FolderKanban className={cls} aria-hidden="true" />;
  }
}

export const Header: React.FC<HeaderProps> = ({
  currentRoute,
  selectedProviderSegment = '',
  selectedOpportunityCategory = 'all',
  searchQuery,
  customOpportunities = [],
  customRemunerations = {},
  customQualities = {},
  onNavigate,
  onSelectProgrammeSegment,
  onSelectOpportunityCategory,
  onSearchSubmit,
  onSelectSuggestion,
}) => {
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  // Single consistent dropdown state shared across desktop and mobile navigation
  const [activeDropdown, setActiveDropdown] = useState<DropdownKey | null>(null);

  const headerRef = useRef<HTMLElement>(null);
  const desktopNavRef = useRef<HTMLElement>(null);
  const mobileDrawerRef = useRef<HTMLDivElement>(null);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const programmesWrapperRef = useRef<HTMLDivElement>(null);
  const opportunitiesWrapperRef = useRef<HTMLDivElement>(null);
  const programmesTriggerRef = useRef<HTMLButtonElement>(null);
  const opportunitiesTriggerRef = useRef<HTMLButtonElement>(null);
  const programmesMenuRef = useRef<HTMLDivElement>(null);
  const opportunitiesMenuRef = useRef<HTMLDivElement>(null);

  const isProgrammesActive = [
    'explore',
    'profile',
    'compare',
    'outcomes',
    'institutions',
    'skills',
    'credentials',
  ].includes(currentRoute);
  const isOpportunitiesActive = ['experiential', 'opportunity', 'host'].includes(currentRoute);
  const isAboutActive = ['about', 'investor-demo'].includes(currentRoute);

  const isMenuActive = (key: PrimaryMenuKey): boolean => {
    switch (key) {
      case 'home':
        return currentRoute === 'home';
      case 'programmes':
        return isProgrammesActive;
      case 'opportunities':
        return isOpportunitiesActive;
      case 'about':
        return isAboutActive;
    }
  };

  const closeAllMenus = useCallback(() => {
    setActiveDropdown(null);
    setShowSuggestions(false);
    setMobileMenuOpen(false);
  }, []);

  const toggleDropdown = useCallback((key: DropdownKey) => {
    setShowSuggestions(false);
    setActiveDropdown((prev) => (prev === key ? null : key));
  }, []);

  const toggleMobileMenu = useCallback(() => {
    setShowSuggestions(false);
    setMobileMenuOpen((prev) => {
      const next = !prev;
      if (!next) {
        setActiveDropdown(null);
      }
      return next;
    });
  }, []);

  // Sync controlled search query
  useEffect(() => {
    setLocalQuery(searchQuery);
  }, [searchQuery]);

  // Close menus cleanly on route changes (e.g., browser back/forward)
  useEffect(() => {
    setActiveDropdown(null);
    setShowSuggestions(false);
    setMobileMenuOpen(false);
  }, [currentRoute]);

  // Subtle shadow separation once page scrolls beneath the sticky header
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 4);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile drawer cleanly when viewport widens to desktop
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(min-width: 768px)');
    const handleViewportChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        setMobileMenuOpen(false);
        setActiveDropdown(null);
      }
    };
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', handleViewportChange);
      return () => mq.removeEventListener('change', handleViewportChange);
    }
    return undefined;
  }, []);

  // Reliable outside-interaction, focus-leave, and Escape handling (mouse, touch, pointer, keyboard)
  useEffect(() => {
    if (!activeDropdown && !showSuggestions && !mobileMenuOpen) return;

    const isInside = (el: HTMLElement | null, target: Node | null, path?: EventTarget[]) => {
      if (!el) return false;
      if (path && path.length > 0 && path.includes(el)) return true;
      return Boolean(target && el.contains(target));
    };

    const handleOutsidePointer = (event: Event) => {
      const target = event.target as Node | null;
      const path = typeof event.composedPath === 'function' ? event.composedPath() : undefined;

      if (showSuggestions && !isInside(searchRef.current, target, path)) {
        setShowSuggestions(false);
      }

      if (activeDropdown) {
        const insideProgrammes = isInside(programmesWrapperRef.current, target, path);
        const insideOpportunities = isInside(opportunitiesWrapperRef.current, target, path);
        const insideMobileDrawer = isInside(mobileDrawerRef.current, target, path);
        if (!insideProgrammes && !insideOpportunities && !insideMobileDrawer) {
          setActiveDropdown(null);
        }
      }

      if (
        mobileMenuOpen &&
        !isInside(mobileDrawerRef.current, target, path) &&
        !isInside(mobileToggleRef.current, target, path)
      ) {
        setMobileMenuOpen(false);
        setActiveDropdown(null);
      }
    };

    const handleFocusIn = (event: FocusEvent) => {
      const target = event.target as Node | null;
      if (showSuggestions && searchRef.current && target && !searchRef.current.contains(target)) {
        setShowSuggestions(false);
      }
      if (
        activeDropdown &&
        !mobileMenuOpen &&
        desktopNavRef.current &&
        target &&
        !desktopNavRef.current.contains(target)
      ) {
        setActiveDropdown(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        const previousDropdown = activeDropdown;
        setShowSuggestions(false);
        if (previousDropdown) {
          setActiveDropdown(null);
          if (!mobileMenuOpen) {
            const trigger =
              previousDropdown === 'programmes'
                ? programmesTriggerRef.current
                : opportunitiesTriggerRef.current;
            trigger?.focus({ preventScroll: true });
          }
          return;
        }
        if (mobileMenuOpen) {
          setMobileMenuOpen(false);
          mobileToggleRef.current?.focus({ preventScroll: true });
        }
      }
    };

    // Use pointerdown where supported (works uniformly across desktop Chrome/Edge & mobile Chrome/Safari);
    // fall back to mousedown + touchstart for legacy environments.
    const usePointer = typeof window !== 'undefined' && 'PointerEvent' in window;
    if (usePointer) {
      document.addEventListener('pointerdown', handleOutsidePointer, true);
    } else {
      document.addEventListener('mousedown', handleOutsidePointer, true);
      document.addEventListener('touchstart', handleOutsidePointer, true);
    }
    document.addEventListener('focusin', handleFocusIn);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      if (usePointer) {
        document.removeEventListener('pointerdown', handleOutsidePointer, true);
      } else {
        document.removeEventListener('mousedown', handleOutsidePointer, true);
        document.removeEventListener('touchstart', handleOutsidePointer, true);
      }
      document.removeEventListener('focusin', handleFocusIn);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeDropdown, showSuggestions, mobileMenuOpen]);

  const handleDesktopTriggerKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    key: DropdownKey
  ) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      setShowSuggestions(false);
      setActiveDropdown(key);
      const focusEdge = event.key === 'ArrowUp' ? 'last' : 'first';
      requestAnimationFrame(() => {
        const menuEl =
          key === 'programmes' ? programmesMenuRef.current : opportunitiesMenuRef.current;
        const items = menuEl?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]');
        if (!items || items.length === 0) return;
        const target = focusEdge === 'last' ? items[items.length - 1] : items[0];
        target?.focus();
      });
    }
  };

  const handleDesktopMenuKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
    key: DropdownKey
  ) => {
    const menuEl =
      key === 'programmes' ? programmesMenuRef.current : opportunitiesMenuRef.current;
    const items = Array.from(
      menuEl?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []
    );
    if (items.length === 0) return;

    const currentIndex = items.findIndex((el) => el === document.activeElement);
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      items[(currentIndex + 1) % items.length]?.focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      items[(currentIndex - 1 + items.length) % items.length]?.focus();
    } else if (event.key === 'Home') {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === 'End') {
      event.preventDefault();
      items[items.length - 1]?.focus();
    }
  };

  const filteredSuggestions: SearchSuggestion[] = useMemo(
    () =>
      getProgrammeSearchSuggestions(
        localQuery,
        7,
        customOpportunities,
        customRemunerations,
        customQualities
      ),
    [localQuery, customOpportunities, customRemunerations, customQualities]
  );

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = normalizeSearchQuery(localQuery);
    setLocalQuery(clean);
    closeAllMenus();
    onSearchSubmit(clean);
  };

  const handleSuggestionClick = (item: SearchSuggestion) => {
    closeAllMenus();
    if (!item.programmeId && !item.opportunityId) {
      setLocalQuery(item.label);
    }
    onSelectSuggestion(item);
  };

  const handleNavClick = (route: AppRoute, sectionId?: string) => {
    closeAllMenus();
    onNavigate(route, sectionId);
  };

  const handleProgrammeCategorySelect = (segment?: ProgrammeProviderSegment) => {
    closeAllMenus();
    onSelectProgrammeSegment(segment);
  };

  const handleOpportunityCategorySelect = (category: PublicOpportunityCategoryKey) => {
    closeAllMenus();
    onSelectOpportunityCategory(category);
  };

  const programmesOpen = activeDropdown === 'programmes';
  const opportunitiesOpen = activeDropdown === 'opportunities';

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 z-50 block w-full shrink-0 overflow-visible border-b bg-white transition-shadow duration-150 ${
        isScrolled
          ? 'border-slate-200/90 shadow-[0_2px_10px_rgba(11,31,58,0.08)]'
          : 'border-slate-200 shadow-none'
      }`}
    >
      <div className="mx-auto flex min-h-14 sm:min-h-16 max-w-7xl items-center justify-between gap-3 overflow-visible px-4 sm:px-6 lg:gap-6 lg:px-8 xl:gap-8">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNavClick('home')}
          className="cursor-pointer touch-manipulation py-2 font-display text-lg font-bold tracking-tight text-[#0B1F3A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700"
          aria-label="ProgMap Home"
        >
          ProgMap
        </button>

        {/* Zone 2: Permanently Visible Horizontal Desktop Navigation (Exactly 4 Primary Items) */}
        <nav
          ref={desktopNavRef}
          aria-label="Main navigation"
          className="hidden min-w-0 self-stretch md:flex items-stretch gap-1.5 lg:gap-4 xl:gap-5 overflow-visible"
        >
          {/* 1. Home */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            aria-current={isMenuActive('home') ? 'page' : undefined}
            className={`relative inline-flex min-h-16 cursor-pointer touch-manipulation items-center px-1.5 py-2 text-[13px] lg:text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-teal-700 ${
              isMenuActive('home')
                ? 'font-semibold text-[#0B1F3A]'
                : 'text-slate-600 hover:text-[#0B1F3A]'
            }`}
          >
            <span>Home</span>
            {isMenuActive('home') && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-1.5 bottom-0 h-0.5 bg-teal-700"
              />
            )}
          </button>

          {/* 2. Programmes (Dropdown opens on click) */}
          <div ref={programmesWrapperRef} className="relative flex shrink-0 items-stretch overflow-visible">
            <button
              ref={programmesTriggerRef}
              id="nav-programmes-trigger"
              type="button"
              onClick={() => toggleDropdown('programmes')}
              onKeyDown={(e) => handleDesktopTriggerKeyDown(e, 'programmes')}
              aria-expanded={programmesOpen}
              aria-haspopup="menu"
              aria-controls="nav-programmes-menu"
              aria-current={isMenuActive('programmes') ? 'page' : undefined}
              className={`relative inline-flex min-h-16 cursor-pointer touch-manipulation items-center gap-1 px-1.5 py-2 text-[13px] lg:text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-teal-700 ${
                isMenuActive('programmes') || programmesOpen
                  ? 'font-semibold text-[#0B1F3A]'
                  : 'text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              <span>Programmes</span>
              <ChevronDown
                className={`pointer-events-none h-4 w-4 transition-transform ${
                  programmesOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
              {isMenuActive('programmes') && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-1.5 bottom-0 h-0.5 bg-teal-700"
                />
              )}
            </button>

            {programmesOpen && (
              <div
                ref={programmesMenuRef}
                id="nav-programmes-menu"
                role="menu"
                aria-labelledby="nav-programmes-trigger"
                onKeyDown={(e) => handleDesktopMenuKeyDown(e, 'programmes')}
                className="animate-dropdown absolute left-0 top-full z-50 mt-1.5 max-h-[calc(100dvh-4.75rem)] w-80 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-lg border border-slate-200 bg-white py-2 shadow-xl"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => handleProgrammeCategorySelect(undefined)}
                  className={`flex min-h-[42px] w-full cursor-pointer touch-manipulation items-center gap-2.5 px-4 py-2.5 text-left text-[13px] leading-snug transition-colors focus-visible:bg-slate-100 focus-visible:outline-none ${
                    currentRoute === 'explore' && !selectedProviderSegment
                      ? 'bg-teal-50/70 font-semibold text-[#0B1F3A]'
                      : 'font-medium text-slate-800 hover:bg-slate-50 hover:text-[#0B1F3A]'
                  }`}
                >
                  <Layers
                    className="pointer-events-none h-4 w-4 shrink-0 text-teal-700"
                    aria-hidden="true"
                  />
                  <span>All Programmes</span>
                </button>
                <div role="separator" className="my-1 border-t border-slate-100" />
                {PROGRAMME_PROVIDER_SEGMENTS.map((seg) => {
                  const active =
                    currentRoute === 'explore' && selectedProviderSegment === seg.key;
                  return (
                    <button
                      key={seg.key}
                      type="button"
                      role="menuitem"
                      onClick={() => handleProgrammeCategorySelect(seg.key)}
                      className={`flex min-h-[42px] w-full cursor-pointer touch-manipulation items-start gap-2.5 px-4 py-2.5 text-left text-[13px] leading-snug transition-colors focus-visible:bg-slate-100 focus-visible:outline-none ${
                        active
                          ? 'bg-teal-50/70 font-semibold text-teal-900'
                          : 'font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0B1F3A]'
                      }`}
                    >
                      <Award
                        className="pointer-events-none mt-0.5 h-4 w-4 shrink-0 text-teal-700"
                        aria-hidden="true"
                      />
                      <span>{seg.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* 3. Opportunities (Dropdown opens on click) */}
          <div ref={opportunitiesWrapperRef} className="relative flex shrink-0 items-stretch overflow-visible">
            <button
              ref={opportunitiesTriggerRef}
              id="nav-opportunities-trigger"
              type="button"
              onClick={() => toggleDropdown('opportunities')}
              onKeyDown={(e) => handleDesktopTriggerKeyDown(e, 'opportunities')}
              aria-expanded={opportunitiesOpen}
              aria-haspopup="menu"
              aria-controls="nav-opportunities-menu"
              aria-current={isMenuActive('opportunities') ? 'page' : undefined}
              className={`relative inline-flex min-h-16 cursor-pointer touch-manipulation items-center gap-1 px-1.5 py-2 text-[13px] lg:text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-teal-700 ${
                isMenuActive('opportunities') || opportunitiesOpen
                  ? 'font-semibold text-[#0B1F3A]'
                  : 'text-slate-600 hover:text-[#0B1F3A]'
              }`}
            >
              <span>Opportunities</span>
              <ChevronDown
                className={`pointer-events-none h-4 w-4 transition-transform ${
                  opportunitiesOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
              {isMenuActive('opportunities') && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-1.5 bottom-0 h-0.5 bg-teal-700"
                />
              )}
            </button>

            {opportunitiesOpen && (
              <div
                ref={opportunitiesMenuRef}
                id="nav-opportunities-menu"
                role="menu"
                aria-labelledby="nav-opportunities-trigger"
                onKeyDown={(e) => handleDesktopMenuKeyDown(e, 'opportunities')}
                className="animate-dropdown absolute right-0 top-full z-50 mt-1.5 max-h-[calc(100dvh-4.75rem)] w-80 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-lg border border-slate-200 bg-white py-2 shadow-xl lg:left-0 lg:right-auto"
              >
                {PUBLIC_OPPORTUNITY_CATEGORIES.map((cat, idx) => {
                  const active =
                    currentRoute === 'experiential' &&
                    selectedOpportunityCategory === cat.key;
                  return (
                    <React.Fragment key={cat.key}>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleOpportunityCategorySelect(cat.key)}
                        className={`flex min-h-[42px] w-full cursor-pointer touch-manipulation items-center gap-2.5 px-4 py-2.5 text-left text-[13px] leading-snug transition-colors focus-visible:bg-slate-100 focus-visible:outline-none ${
                          active
                            ? 'bg-teal-50/70 font-semibold text-teal-900'
                            : 'font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0B1F3A]'
                        }`}
                      >
                        {renderOpportunityIcon(cat.key)}
                        <span>{cat.label}</span>
                      </button>
                      {idx === 0 && (
                        <div role="separator" className="my-1 border-t border-slate-100" />
                      )}
                    </React.Fragment>
                  );
                })}
              </div>
            )}
          </div>

          {/* 4. About ProgMap */}
          <button
            type="button"
            onClick={() => handleNavClick('about')}
            aria-current={isMenuActive('about') ? 'page' : undefined}
            className={`relative inline-flex min-h-16 cursor-pointer touch-manipulation items-center px-1.5 py-2 text-[13px] lg:text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-teal-700 ${
              isMenuActive('about')
                ? 'font-semibold text-[#0B1F3A]'
                : 'text-slate-600 hover:text-[#0B1F3A]'
            }`}
          >
            <span>About ProgMap</span>
            {isMenuActive('about') && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-1.5 bottom-0 h-0.5 bg-teal-700"
              />
            )}
          </button>
        </nav>

        {/* Zone 3: Search & Mobile Menu Toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div ref={searchRef} className="relative hidden sm:block w-52 md:w-52 lg:w-60 xl:w-64">
            <form
              onSubmit={handleFormSubmit}
              role="search"
              aria-label="Search programmes, institutions, skills or occupations"
            >
              <label htmlFor="header-programme-search" className="sr-only">
                Search programmes, institutions, skills or occupations
              </label>
              <div className="relative flex items-center">
                <input
                  id="header-programme-search"
                  type="search"
                  value={localQuery}
                  onFocus={() => {
                    setActiveDropdown(null);
                    setShowSuggestions(true);
                  }}
                  onChange={(e) => {
                    setLocalQuery(e.target.value);
                    setActiveDropdown(null);
                    setShowSuggestions(true);
                  }}
                  placeholder="Search programmes..."
                  className="h-9 w-full rounded-md border border-slate-300 bg-slate-50 pl-3 pr-9 text-xs text-slate-900 placeholder:text-slate-500 transition-colors focus:border-teal-600 focus:bg-white [&::-webkit-search-cancel-button]:hidden"
                />
                <button
                  type="submit"
                  aria-label="Search"
                  title="Search"
                  className="absolute right-0.5 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded text-slate-600 transition-colors hover:bg-teal-50 hover:text-teal-800 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-teal-700"
                >
                  <Search className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </form>

            {showSuggestions &&
              (filteredSuggestions.length > 0 || normalizeSearchQuery(localQuery).length > 0) && (
                <div
                  role="listbox"
                  aria-label="Search suggestions"
                  className="animate-dropdown absolute right-0 top-full z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-lg border border-slate-200 bg-white py-1.5 shadow-xl"
                >
                  <div className="border-b border-slate-100 px-3 py-1.5 text-xs font-medium text-slate-500">
                    Suggested searches
                  </div>
                  {filteredSuggestions.length > 0 ? (
                    filteredSuggestions.map((item, idx) => (
                      <button
                        key={`${item.kind}-${item.label}-${idx}`}
                        type="button"
                        role="option"
                        aria-selected={false}
                        onClick={() => handleSuggestionClick(item)}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 px-3 py-2 text-left text-sm text-slate-800 hover:bg-slate-50 transition-colors"
                      >
                        <span className="truncate font-medium">{item.label}</span>
                        <span className="shrink-0 text-xs text-slate-500">
                          {item.kind === 'Opportunity' ? 'Paid Opportunity' : item.kind}
                        </span>
                      </button>
                    ))
                  ) : (
                    <p className="px-3 py-2.5 text-xs leading-relaxed text-slate-600">
                      No matching suggestions for &ldquo;{normalizeSearchQuery(localQuery)}&rdquo;.
                      Press Enter or click Search to view results.
                    </p>
                  )}
                </div>
              )}
          </div>

          <button
            ref={mobileToggleRef}
            type="button"
            onClick={toggleMobileMenu}
            className="inline-flex h-11 w-11 cursor-pointer touch-manipulation items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? (
              <X className="pointer-events-none h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="pointer-events-none h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          ref={mobileDrawerRef}
          id="mobile-navigation-drawer"
          className="animate-dropdown absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-3.5rem)] sm:max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-b border-t border-slate-200 bg-white px-4 py-4 shadow-xl md:hidden"
        >
          <form
            onSubmit={handleFormSubmit}
            className="mb-4 sm:hidden"
            role="search"
            aria-label="Mobile programme search"
          >
            <label htmlFor="mobile-programme-search" className="sr-only">
              Search programmes, institutions, skills or occupations
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="mobile-programme-search"
                  type="search"
                  value={localQuery}
                  onChange={(e) => setLocalQuery(e.target.value)}
                  placeholder="Search programmes, skills..."
                  className="h-11 w-full rounded-md border border-slate-300 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-500 focus:border-teal-600 focus:bg-white focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="h-11 cursor-pointer touch-manipulation rounded-md bg-[#0B1F3A] px-4 text-sm font-medium text-white hover:bg-[#132E53] whitespace-nowrap shrink-0"
              >
                Search
              </button>
            </div>
          </form>

          <nav aria-label="Mobile navigation" className="grid gap-1">
            {/* 1. Home */}
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              aria-current={isMenuActive('home') ? 'page' : undefined}
              className={`flex min-h-[44px] w-full cursor-pointer touch-manipulation items-center justify-between rounded-md px-3 text-left text-sm font-medium transition-colors ${
                isMenuActive('home')
                  ? 'bg-slate-100 font-semibold text-[#0B1F3A]'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>Home</span>
            </button>

            {/* 2. Programmes */}
            <div>
              <button
                id="mobile-programmes-trigger"
                type="button"
                aria-expanded={programmesOpen}
                aria-controls="mobile-programmes-menu"
                onClick={() => toggleDropdown('programmes')}
                className={`flex min-h-[44px] w-full cursor-pointer touch-manipulation items-center justify-between rounded-md px-3 text-left text-sm font-medium transition-colors ${
                  isMenuActive('programmes') || programmesOpen
                    ? 'bg-slate-100 font-semibold text-[#0B1F3A]'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>Programmes</span>
                <ChevronDown
                  className={`pointer-events-none h-4 w-4 transition-transform ${
                    programmesOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {programmesOpen && (
                <div
                  id="mobile-programmes-menu"
                  role="menu"
                  aria-labelledby="mobile-programmes-trigger"
                  className="ml-3 space-y-1 border-l border-slate-200 py-1 pl-3"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleProgrammeCategorySelect(undefined)}
                    className={`flex min-h-[44px] w-full cursor-pointer touch-manipulation items-center gap-2 rounded px-2 text-left text-xs transition-colors ${
                      currentRoute === 'explore' && !selectedProviderSegment
                        ? 'bg-teal-50/70 font-semibold text-teal-900'
                        : 'font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0B1F3A]'
                    }`}
                  >
                    <Layers
                      className="pointer-events-none h-4 w-4 shrink-0 text-teal-700"
                      aria-hidden="true"
                    />
                    <span>All Programmes</span>
                  </button>
                  {PROGRAMME_PROVIDER_SEGMENTS.map((seg) => {
                    const active =
                      currentRoute === 'explore' && selectedProviderSegment === seg.key;
                    return (
                      <button
                        key={seg.key}
                        type="button"
                        role="menuitem"
                        onClick={() => handleProgrammeCategorySelect(seg.key)}
                        className={`flex min-h-[44px] w-full cursor-pointer touch-manipulation items-center gap-2 rounded px-2 text-left text-xs transition-colors ${
                          active
                            ? 'bg-teal-50/70 font-semibold text-teal-900'
                            : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-[#0B1F3A]'
                        }`}
                      >
                        <Award
                          className="pointer-events-none h-4 w-4 shrink-0 text-teal-700"
                          aria-hidden="true"
                        />
                        <span>{seg.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 3. Opportunities */}
            <div>
              <button
                id="mobile-opportunities-trigger"
                type="button"
                aria-expanded={opportunitiesOpen}
                aria-controls="mobile-opportunities-menu"
                onClick={() => toggleDropdown('opportunities')}
                className={`flex min-h-[44px] w-full cursor-pointer touch-manipulation items-center justify-between rounded-md px-3 text-left text-sm font-medium transition-colors ${
                  isMenuActive('opportunities') || opportunitiesOpen
                    ? 'bg-slate-100 font-semibold text-[#0B1F3A]'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>Opportunities</span>
                <ChevronDown
                  className={`pointer-events-none h-4 w-4 transition-transform ${
                    opportunitiesOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {opportunitiesOpen && (
                <div
                  id="mobile-opportunities-menu"
                  role="menu"
                  aria-labelledby="mobile-opportunities-trigger"
                  className="ml-3 space-y-1 border-l border-slate-200 py-1 pl-3"
                >
                  {PUBLIC_OPPORTUNITY_CATEGORIES.map((cat) => {
                    const active =
                      currentRoute === 'experiential' &&
                      selectedOpportunityCategory === cat.key;
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        role="menuitem"
                        onClick={() => handleOpportunityCategorySelect(cat.key)}
                        className={`flex min-h-[44px] w-full cursor-pointer touch-manipulation items-center gap-2 rounded px-2 text-left text-xs transition-colors ${
                          active
                            ? 'bg-teal-50/70 font-semibold text-teal-900'
                            : 'font-medium text-slate-600 hover:bg-slate-50 hover:text-[#0B1F3A]'
                        }`}
                      >
                        {renderOpportunityIcon(cat.key)}
                        <span>{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 4. About ProgMap */}
            <button
              type="button"
              onClick={() => handleNavClick('about')}
              aria-current={isMenuActive('about') ? 'page' : undefined}
              className={`flex min-h-[44px] w-full cursor-pointer touch-manipulation items-center justify-between rounded-md px-3 text-left text-sm font-medium transition-colors ${
                isMenuActive('about')
                  ? 'bg-slate-100 font-semibold text-[#0B1F3A]'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>About ProgMap</span>
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
