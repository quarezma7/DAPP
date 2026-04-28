import type { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

interface PageShellProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  badge?: { label: string; color?: string };
  children: ReactNode;
  noPad?: boolean;
}

export function PageShell({ title, subtitle, actions, badge, children, noPad }: PageShellProps) {
  return (
    <div className="admin-layout">
      <Sidebar />
      <div className="admin-main">
        <TopBar title={title} subtitle={subtitle} actions={actions} badge={badge} />
        <div className={noPad ? 'flex-1 overflow-hidden' : 'admin-content'}>
          {children}
        </div>
      </div>
    </div>
  );
}
