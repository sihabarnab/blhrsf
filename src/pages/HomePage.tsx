import React from 'react';
import { Language, HumanRightsTopic, Article, CommitteeMember } from '../types';

// Components
import { AnimatedHeroSection } from '../components/AnimatedHeroSection';
import { QuickActionHub } from '../components/QuickActionHub';
import { ServicesSection } from '../components/ServicesSection';
import { ExecutiveCommitteeSection } from '../components/ExecutiveCommitteeSection';
import { ImpactStats } from '../components/ImpactStats';
import { UrgentAppealsSection } from '../components/UrgentAppealsSection';
import { VictoriesSection } from '../components/VictoriesSection';

interface HomePageProps {
  language: Language;
  selectedTopic?: HumanRightsTopic | 'all';
  onSelectTopic?: (topic: HumanRightsTopic | 'all') => void;
  committeeMembersList: CommitteeMember[];
  onOpenArticle?: (article: Article) => void;
  onOpenMemberVerification: (member: CommitteeMember) => void;
  onNavigate: (route: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  language,
  committeeMembersList,
  onOpenMemberVerification,
  onNavigate
}) => {
  return (
    <main className="flex-1">
      {/* 1. Animated Cyber Shield & Holographic Justice Hero + Foundation Introduction */}
      <AnimatedHeroSection 
        language={language}
        onOpenLegalAid={() => onNavigate('/legal-aid')}
        onOpenViolationReport={() => onNavigate('/legal-aid')}
        onOpenAbout={() => onNavigate('/about')}
      />

      {/* 2. 3 Quick Action Centers (Legal Aid / Violation Complaint / Case Status) */}
      <QuickActionHub 
        language={language}
        onOpenLegalAid={() => onNavigate('/legal-aid')}
        onOpenViolationReport={() => onNavigate('/legal-aid')}
        onOpenCaseTracker={() => onNavigate('/tracker')}
      />

      {/* 3. Services & Field Events Section */}
      <ServicesSection
        language={language}
        onOpenLegalAid={() => onNavigate('/legal-aid')}
        onOpenViolationReport={() => onNavigate('/legal-aid')}
      />

      {/* 4. Central Executive Committee Section with View All Link to /committee */}
      <ExecutiveCommitteeSection 
        language={language}
        members={committeeMembersList}
        onOpenFullModal={() => onNavigate('/committee')}
        onOpenMemberVerification={onOpenMemberVerification}
        onOpenMembershipApplication={() => onNavigate('/apply-membership')}
      />

      {/* 5. Urgent Citizen Action & Petitions */}
      <UrgentAppealsSection 
        language={language}
      />

      {/* 6. Victories & Justice Stories */}
      <VictoriesSection 
        language={language}
      />

      {/* 7. National Scale & Impact Metrics */}
      <ImpactStats 
        language={language}
      />
    </main>
  );
};
