"use client";

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, Suspense, lazy } from 'react';
import { Language, HumanRightsTopic, Article, LegalAidCase, CommitteeMember } from '../types';
import { sampleArticles } from '../data/articles';
import { sampleLegalAidCases } from '../data/lawyersAndBranches';
import { samplePublications } from '../data/publications';
import { centralCommitteeMembers } from '../data/committee';
import { subscribeToLiveCases, subscribeToLiveCommitteeMembers } from '../lib/firebase';
import { getMemberCode } from '../utils/memberUtils';

// Shared Layout Components (Eager)
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { HomePage } from '../pages/HomePage';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { FloatingWhatsApp } from '../components/FloatingWhatsApp';

// Route Pages (Code-Split Lazy Chunks)
const CommitteePage = lazy(() => import('../pages/CommitteePage').then(m => ({ default: m.CommitteePage })));
const LegalAidPage = lazy(() => import('../pages/LegalAidPage').then(m => ({ default: m.LegalAidPage })));
const CaseTrackerPage = lazy(() => import('../pages/CaseTrackerPage').then(m => ({ default: m.CaseTrackerPage })));
const BranchesPage = lazy(() => import('../pages/BranchesPage').then(m => ({ default: m.BranchesPage })));
const PublicationsPage = lazy(() => import('../pages/PublicationsPage').then(m => ({ default: m.PublicationsPage })));
const AboutPage = lazy(() => import('../pages/AboutPage').then(m => ({ default: m.AboutPage })));
const MembershipPage = lazy(() => import('../pages/MembershipPage').then(m => ({ default: m.MembershipPage })));
const AdminPage = lazy(() => import('../pages/AdminPage').then(m => ({ default: m.AdminPage })));
const ContactPage = lazy(() => import('../pages/ContactPage').then(m => ({ default: m.ContactPage })));

// Cross-cutting Heavy Modals (Code-Split Lazy Chunks)
const ArticleDetailModal = lazy(() => import('../components/ArticleDetailModal').then(m => ({ default: m.ArticleDetailModal })));
const MemberVerificationModal = lazy(() => import('../components/MemberVerificationModal').then(m => ({ default: m.MemberVerificationModal })));
const DonateModal = lazy(() => import('../components/DonateModal').then(m => ({ default: m.DonateModal })));
const SearchModal = lazy(() => import('../components/SearchModal').then(m => ({ default: m.SearchModal })));

function getRouteFromLocation(): string {
  if (typeof window === 'undefined') return '/';

  if (window.location.hash) {
    const rawHash = window.location.hash.replace(/^#\/?/, '').split('?')[0].toLowerCase();
    if (rawHash === 'committee' || rawHash === 'members') return '/committee';
    if (rawHash === 'legal-aid' || rawHash === 'aid' || rawHash === 'report') return '/legal-aid';
    if (rawHash === 'tracker' || rawHash === 'cases') return '/tracker';
    if (rawHash === 'branches' || rawHash === 'lawyers') return '/branches';
    if (rawHash === 'publications' || rawHash === 'reports') return '/publications';
    if (rawHash === 'about') return '/about';
    if (rawHash === 'contact') return '/contact';
    if (rawHash === 'apply-membership' || rawHash === 'join' || rawHash === 'membership') return '/apply-membership';
    if (rawHash === 'admin' || rawHash === 'dashboard') return '/admin';
    if (rawHash === '' || rawHash === 'home') return '/';
  }

  const path = window.location.pathname.toLowerCase();
  if (path.startsWith('/committee')) return '/committee';
  if (path.startsWith('/legal-aid') || path.startsWith('/aid') || path.startsWith('/report')) return '/legal-aid';
  if (path.startsWith('/tracker') || path.startsWith('/case')) return '/tracker';
  if (path.startsWith('/branches') || path.startsWith('/branch')) return '/branches';
  if (path.startsWith('/publications') || path.startsWith('/publication')) return '/publications';
  if (path.startsWith('/about') || path.startsWith('/vision')) return '/about';
  if (path.startsWith('/contact')) return '/contact';
  if (path.startsWith('/apply-membership') || path.startsWith('/join') || path.startsWith('/membership')) return '/apply-membership';
  if (path.startsWith('/admin') || path.startsWith('/dashboard')) return '/admin';

  return '/';
}

function getInitialLegalAidMode(): 'aid' | 'violation' {
  if (typeof window === 'undefined') return 'aid';
  const search = new URLSearchParams(window.location.search);
  const modeParam = search.get('mode');
  if (modeParam === 'violation') return 'violation';
  if (window.location.pathname.toLowerCase().startsWith('/report')) return 'violation';
  if (window.location.hash.toLowerCase().includes('report')) return 'violation';
  return 'aid';
}

const PageLoadingFallback: React.FC = () => (
  <div className="flex-1 min-h-[50vh] flex items-center justify-center bg-neutral-50 py-16">
    <div className="flex flex-col items-center gap-3 text-neutral-500">
      <div className="w-8 h-8 rounded-full border-2 border-[#c8102e] border-t-transparent animate-spin" />
      <span className="text-xs font-semibold">তথ্য লোড হচ্ছে...</span>
    </div>
  </div>
);

export default function PageRouter() {
  const [currentRoute, setCurrentRoute] = useState<string>(() => getRouteFromLocation());
  const [legalAidInitialMode, setLegalAidInitialMode] = useState<'aid' | 'violation'>(() => getInitialLegalAidMode());
  const [language, setLanguage] = useState<Language>('bn');
  const [selectedTopic, setSelectedTopic] = useState<HumanRightsTopic | 'all'>('all');

  // Shared Live Data (Firestore Real-time)
  const [committeeMembersList, setCommitteeMembersList] = useState<CommitteeMember[]>(centralCommitteeMembers);
  const [casesList, setCasesList] = useState<LegalAidCase[]>(sampleLegalAidCases);

  // Cross-cutting Modals State
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [trackerTargetId, setTrackerTargetId] = useState<string | undefined>(undefined);
  const [isDonateOpen, setIsDonateOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // Helper to parse member parameter from URL immediately
  const parseMemberFromLocation = (): CommitteeMember | null => {
    if (typeof window === 'undefined') return null;
    try {
      const params = new URLSearchParams(window.location.search);
      let memberParam = params.get('member') || params.get('member_id') || params.get('qr') || params.get('id');

      if (!memberParam && window.location.hash) {
        const hash = window.location.hash.replace(/^#\/?/, '');
        if (hash.startsWith('member/')) {
          memberParam = hash.replace('member/', '');
        } else if (hash.startsWith('member=')) {
          memberParam = hash.replace('member=', '');
        }
      }

      if (memberParam) {
        const cleanParam = decodeURIComponent(memberParam).trim().toLowerCase();
        const pool = committeeMembersList.length > 0 ? committeeMembersList : centralCommitteeMembers;
        return pool.find(m =>
          m.id.toLowerCase() === cleanParam ||
          (m.memberCode && m.memberCode.toLowerCase() === cleanParam) ||
          getMemberCode(m).toLowerCase() === cleanParam ||
          `blhrsf-cec-${m.rank}`.toLowerCase() === cleanParam ||
          `blhrsf-cec-${m.rank.toString().padStart(2, '0')}`.toLowerCase() === cleanParam ||
          `blhrsf-cec-${m.rank.toString().padStart(3, '0')}`.toLowerCase() === cleanParam ||
          m.rank.toString() === cleanParam
        ) || null;
      }
    } catch (err) {
      console.error('Error parsing member QR parameter:', err);
    }
    return null;
  };

  const [verifiedMember, setVerifiedMember] = useState<CommitteeMember | null>(() => parseMemberFromLocation());
  const [isMemberVerificationOpen, setIsMemberVerificationOpen] = useState<boolean>(() => Boolean(parseMemberFromLocation()));

  // Listen to Firestore real-time case and member updates
  useEffect(() => {
    const unsubscribeCases = subscribeToLiveCases((liveCases) => {
      setCasesList(liveCases);
    }, sampleLegalAidCases);

    const unsubscribeMembers = subscribeToLiveCommitteeMembers((liveMembers) => {
      setCommitteeMembersList(liveMembers);
    }, centralCommitteeMembers);

    return () => {
      unsubscribeCases();
      unsubscribeMembers();
    };
  }, []);

  // Listen to popstate and hashchange for true browser multi-page history
  useEffect(() => {
    const handleUrlChange = () => {
      const newRoute = getRouteFromLocation();
      setCurrentRoute(newRoute);
      if (newRoute === '/legal-aid') {
        setLegalAidInitialMode(getInitialLegalAidMode());
      }

      const foundMember = parseMemberFromLocation();
      if (foundMember) {
        setVerifiedMember(foundMember);
        setIsMemberVerificationOpen(true);
      }
    };

    window.addEventListener('popstate', handleUrlChange);
    window.addEventListener('hashchange', handleUrlChange);
    return () => {
      window.removeEventListener('popstate', handleUrlChange);
      window.removeEventListener('hashchange', handleUrlChange);
    };
  }, [committeeMembersList]);

  // Clean Navigation Controller
  const navigateTo = (route: string) => {
    const cleanRoute = route.startsWith('/legal-aid?') ? '/legal-aid' : route;
    if (route === '/legal-aid?mode=violation') {
      setLegalAidInitialMode('violation');
    } else if (route === '/legal-aid') {
      setLegalAidInitialMode('aid');
    }

    setCurrentRoute(cleanRoute);
    try {
      window.history.pushState({ route }, '', route);
    } catch {
      try {
        window.location.hash = cleanRoute === '/' ? '' : cleanRoute.replace(/^\//, '');
      } catch {
        // Ignore in restricted iframes
      }
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLegalAid = (mode: 'aid' | 'violation' = 'aid') => {
    setLegalAidInitialMode(mode);
    navigateTo(mode === 'violation' ? '/legal-aid?mode=violation' : '/legal-aid');
  };

  const handleSelectTopic = (topic: HumanRightsTopic | 'all') => {
    setSelectedTopic(topic);
    if (currentRoute !== '/') {
      navigateTo('/');
    }
    setTimeout(() => {
      const el = document.getElementById('human-rights-dispatches');
      if (el && topic !== 'all') {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 120);
  };

  const handleOpenMemberVerification = (member?: CommitteeMember | unknown) => {
    const target = (member && typeof member === 'object' && 'rank' in (member as Record<string, unknown>))
      ? (member as CommitteeMember)
      : (committeeMembersList[0] || centralCommitteeMembers[0]);
    setVerifiedMember(target);
    setIsMemberVerificationOpen(true);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('member', target.id);
      window.history.pushState({ memberId: target.id }, '', url.toString());
    } catch {
      // Ignore URL history errors in sandboxed iframes
    }
  };

  const handleCloseMemberVerification = () => {
    setIsMemberVerificationOpen(false);
    setVerifiedMember(null);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('member');
      url.searchParams.delete('member_id');
      url.searchParams.delete('qr');
      url.searchParams.delete('id');
      window.history.replaceState({}, '', url.pathname + (url.search ? url.search : ''));
    } catch {
      // Ignore
    }
  };

  const handleCaseCreated = (newCase: LegalAidCase) => {
    setCasesList(prev => [newCase, ...prev]);
    setTrackerTargetId(newCase.trackingId);
    navigateTo('/tracker');
  };

  return (
    <div className="flex flex-col min-h-screen bg-neutral-50 text-neutral-900 font-sans antialiased selection:bg-[#c8102e] selection:text-white">
      {/* 1. Global Header with Hotlines & Multi-Page Navigation */}
      <Header
        language={language}
        setLanguage={setLanguage}
        currentRoute={currentRoute}
        onNavigate={navigateTo}
        onOpenLegalAid={() => openLegalAid('aid')}
        onOpenViolationReport={() => openLegalAid('violation')}
        onOpenCaseTracker={() => navigateTo('/tracker')}
        onOpenDonate={() => setIsDonateOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenBranches={() => navigateTo('/branches')}
        onOpenPublications={() => navigateTo('/publications')}
        onOpenCommittee={() => navigateTo('/committee')}
        onOpenAbout={() => navigateTo('/about')}
        onOpenMemberVerification={handleOpenMemberVerification}
        onOpenAdminDashboard={() => navigateTo('/admin')}
        onOpenMembershipApplication={() => navigateTo('/apply-membership')}
        onSelectTopic={handleSelectTopic}
        activeTopic={selectedTopic}
      />

      {/* 2. Multi-Page Routed View with Suspense + ErrorBoundary */}
      <ErrorBoundary fallbackTitle="পৃষ্ঠা লোড করতে সমস্যা হয়েছে / Page Load Error">
        <Suspense fallback={<PageLoadingFallback />}>
          {currentRoute === '/committee' ? (
            <CommitteePage
              language={language}
              members={committeeMembersList}
              onOpenMemberVerification={handleOpenMemberVerification}
              onNavigate={navigateTo}
              onOpenMembershipApplication={() => navigateTo('/apply-membership')}
            />
          ) : currentRoute === '/legal-aid' ? (
            <LegalAidPage
              language={language}
              onNavigate={navigateTo}
              onCaseCreated={handleCaseCreated}
              initialMode={legalAidInitialMode}
            />
          ) : currentRoute === '/tracker' ? (
            <CaseTrackerPage
              language={language}
              onNavigate={navigateTo}
              cases={casesList}
              initialTrackingId={trackerTargetId}
            />
          ) : currentRoute === '/branches' ? (
            <BranchesPage
              language={language}
              onNavigate={navigateTo}
            />
          ) : currentRoute === '/publications' ? (
            <PublicationsPage
              language={language}
              onNavigate={navigateTo}
            />
          ) : currentRoute === '/about' ? (
            <AboutPage
              language={language}
              onNavigate={navigateTo}
            />
          ) : currentRoute === '/contact' ? (
            <ContactPage
              language={language}
              onNavigate={navigateTo}
            />
          ) : currentRoute === '/apply-membership' ? (
            <MembershipPage
              language={language}
              onNavigate={navigateTo}
            />
          ) : currentRoute === '/admin' ? (
            <AdminPage
              language={language}
              onNavigate={navigateTo}
              onOpenCaseTrackerWithId={(id) => {
                setTrackerTargetId(id);
                navigateTo('/tracker');
              }}
            />
          ) : (
            <HomePage
              language={language}
              selectedTopic={selectedTopic}
              onSelectTopic={handleSelectTopic}
              committeeMembersList={committeeMembersList}
              onOpenArticle={(art) => setSelectedArticle(art)}
              onOpenMemberVerification={handleOpenMemberVerification}
              onNavigate={navigateTo}
              onOpenViolationReport={() => openLegalAid('violation')}
              onOpenLegalAid={() => openLegalAid('aid')}
            />
          )}
        </Suspense>
      </ErrorBoundary>

      {/* 3. Global Footer with Quick Multi-Page Links */}
      <Footer
        language={language}
        currentRoute={currentRoute}
        onNavigate={navigateTo}
        onOpenLegalAid={() => openLegalAid('aid')}
        onOpenViolationReport={() => openLegalAid('violation')}
        onOpenCaseTracker={() => navigateTo('/tracker')}
        onOpenBranches={() => navigateTo('/branches')}
        onOpenPublications={() => navigateTo('/publications')}
        onOpenCommittee={() => navigateTo('/committee')}
        onOpenAbout={() => navigateTo('/about')}
        onOpenDonate={() => setIsDonateOpen(true)}
        onOpenAdminDashboard={() => navigateTo('/admin')}
        onOpenMembershipApplication={() => navigateTo('/apply-membership')}
        onSelectTopic={handleSelectTopic}
      />

      {/* 4. Cross-Cutting Lazy Modals */}
      <Suspense fallback={null}>
        {Boolean(selectedArticle) && (
          <ArticleDetailModal
            isOpen={Boolean(selectedArticle)}
            article={selectedArticle}
            onClose={() => setSelectedArticle(null)}
            language={language}
            onOpenLegalAid={() => {
              setSelectedArticle(null);
              openLegalAid('aid');
            }}
          />
        )}

        {isMemberVerificationOpen && (
          <MemberVerificationModal
            isOpen={isMemberVerificationOpen}
            onClose={handleCloseMemberVerification}
            language={language}
            initialMember={verifiedMember}
            members={committeeMembersList}
          />
        )}

        {isDonateOpen && (
          <DonateModal
            isOpen={isDonateOpen}
            onClose={() => setIsDonateOpen(false)}
            language={language}
          />
        )}

        {isSearchOpen && (
          <ErrorBoundary fallbackTitle="অনুসন্ধান মডিউলে সাময়িক ত্রুটি / Search Error">
            <SearchModal
              isOpen={isSearchOpen}
              onClose={() => setIsSearchOpen(false)}
              language={language}
              articles={sampleArticles}
              publications={samplePublications}
              onSelectArticle={(art) => setSelectedArticle(art)}
              onOpenCommittee={() => {
                setIsSearchOpen(false);
                navigateTo('/committee');
              }}
              onOpenBranches={() => {
                setIsSearchOpen(false);
                navigateTo('/branches');
              }}
              onOpenPublications={() => {
                setIsSearchOpen(false);
                navigateTo('/publications');
              }}
            />
          </ErrorBoundary>
        )}
      </Suspense>

      {/* Floating 24/7 WhatsApp & Emergency Legal Aid Helpline */}
      <FloatingWhatsApp
        language={language}
        onOpenLegalAid={() => openLegalAid('aid')}
      />
    </div>
  );
}
