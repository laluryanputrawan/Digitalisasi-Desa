import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UnifiedLoginPortal } from './UnifiedLoginPortal';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleNavigateSection = (hash: string) => {
    const id = hash.replace(/^#/, '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.location.hash = hash;
    }
  };

  const handleAfterLogout = () => {
    onClose();
    navigate('/', { replace: true });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Portal Masuk Sistem SID"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-[#04221C]/85 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div className="relative z-10 w-full max-w-4xl animate-in fade-in zoom-in-95 duration-200 my-auto">
        <UnifiedLoginPortal
          onClose={onClose}
          onNavigateSection={handleNavigateSection}
          onAfterLogout={handleAfterLogout}
        />
      </div>
    </div>
  );
};
