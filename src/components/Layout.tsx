import { ReactNode } from 'react';
import { Navigation } from './Navigation';
import './Layout.css';

interface LayoutProps {
  children: ReactNode;
  onLogout?: () => void;
}

export function Layout({ children, onLogout }: LayoutProps) {
  return (
    <div className="layout">
      <Navigation onLogout={onLogout} />
      <main className="main-content">
        <div className="container">
          {children}
        </div>
      </main>
    </div>
  );
}

