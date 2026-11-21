import React from 'react';
import { AdminDashboardModal } from '../components/AdminDashboardModal';
import { Language } from '../types';

interface AdminPageProps {
  language: Language;
  onNavigate: (route: string) => void;
  onOpenCaseTrackerWithId?: (id: string) => void;
}

export const AdminPage: React.FC<AdminPageProps> = ({
  language,
  onNavigate,
  onOpenCaseTrackerWithId
}) => {
  return (
    <div className="min-h-screen bg-neutral-900">
      <AdminDashboardModal 
        isOpen={true}
        onClose={() => onNavigate('/')}
        language={language}
        onOpenCaseTrackerWithId={(id) => {
          if (onOpenCaseTrackerWithId) {
            onOpenCaseTrackerWithId(id);
          } else {
            onNavigate('/tracker');
          }
        }}
      />
    </div>
  );
};
