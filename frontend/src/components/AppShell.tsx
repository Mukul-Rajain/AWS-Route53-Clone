"use client";

import React, { useState } from 'react';
import TopNavigation from '@cloudscape-design/components/top-navigation';
import SideNavigation from '@cloudscape-design/components/side-navigation';
import AppLayout from '@cloudscape-design/components/app-layout';
import Flashbar from '@cloudscape-design/components/flashbar';
import BreadcrumbGroup from '@cloudscape-design/components/breadcrumb-group';
import Spinner from '@cloudscape-design/components/spinner';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from './CloudscapeProvider';
import { Mode } from '@cloudscape-design/global-styles';
import { useNotification } from './Notification';

const BREADCRUMB_LABELS: Record<string, string> = {
  'hosted-zones': 'Hosted zones',
  'create': 'Create',
  'dashboard': 'Dashboard',
  'health-checks': 'Health checks',
  'traffic-policies': 'Traffic policies',
  'resolver': 'Resolver',
  'profiles': 'Profiles',
};

// We use a custom SVG for the "blue Q-style" icon and grid app-switcher
const AWS_LOGO_SRC = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 90 24' height='24'%3E%3Ctext x='0' y='18' fill='%23fff' font-family='sans-serif' font-weight='bold' font-size='16'%3Eaws%3C/text%3E%3C!-- Amazon Q gradient icon --%3E%3Cdefs%3E%3ClinearGradient id='qg' x1='0' y1='0' x2='1' y2='1'%3E%3Cstop offset='0%25' stop-color='%23a166ff'/%3E%3Cstop offset='50%25' stop-color='%236c4bff'/%3E%3Cstop offset='100%25' stop-color='%2329a8ff'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect x='35' y='2' width='20' height='20' rx='5' fill='url(%23qg)'/%3E%3Cpath d='M45 4c1 4 1 4 5 5-4 1-4 1-5 5-1-4-1-4-5-5 4-1 4-1 5-5Z' fill='%23fff'/%3E%3C!-- Separators --%3E%3Cline x1='30' y1='3' x2='30' y2='21' stroke='%23486079' stroke-width='1'/%3E%3Cline x1='60' y1='3' x2='60' y2='21' stroke='%23486079' stroke-width='1'/%3E%3C!-- App Switcher Grid --%3E%3Cg fill='%23aab7b8'%3E%3Crect x='65' y='6' width='3' height='3' rx='0.5'/%3E%3Crect x='70' y='6' width='3' height='3' rx='0.5'/%3E%3Crect x='75' y='6' width='3' height='3' rx='0.5'/%3E%3Crect x='65' y='11' width='3' height='3' rx='0.5'/%3E%3Crect x='70' y='11' width='3' height='3' rx='0.5'/%3E%3Crect x='75' y='11' width='3' height='3' rx='0.5'/%3E%3Crect x='65' y='16' width='3' height='3' rx='0.5'/%3E%3Crect x='70' y='16' width='3' height='3' rx='0.5'/%3E%3Crect x='75' y='16' width='3' height='3' rx='0.5'/%3E%3C/g%3E%3C/svg%3E";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, isAuthenticated, isLoading } = useAuth();
  const { mode, toggleMode } = useTheme();
  const { notifications } = useNotification();
  const [searchValue, setSearchValue] = useState('');
  const [navigationOpen, setNavigationOpen] = useState(true);

  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isLoading, isAuthenticated, router]);

  if (isLoading || (!isAuthenticated && typeof window !== 'undefined')) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Spinner size="large" />
      </div>
    );
  }

  const handleSignout = () => {
    logout();
    router.push('/login');
  };

  const buildBreadcrumbs = () => {
    const items: { text: string; href: string }[] = [
      { text: 'Route 53', href: '/' },
    ];
    const segments = pathname.split('/').filter(Boolean);
    segments.forEach((seg, i) => {
      const href = `/${segments.slice(0, i + 1).join('/')}`;
      const label = BREADCRUMB_LABELS[seg] || decodeURIComponent(seg);
      items.push({ text: label, href });
    });
    return items;
  };

  const accountId = '126078152905';
    const displayName = 'Bud';

    return (
      <>
        <div id="top-nav" style={{ position: 'sticky', top: 0, zIndex: 1002 }}>
          <TopNavigation
            identity={{
              href: '/hosted-zones',
              logo: {
                src: AWS_LOGO_SRC,
                alt: 'AWS',
              },
            }}
            search={
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  width: '100%',
                  height: '32px',
                  border: '1px solid #414d5c',
                  borderRadius: '4px',
                  backgroundColor: '#0f1b2a',
                  padding: '0 8px',
                  gap: '8px',
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#aab7b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                <input
                  type="search"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder="Search"
                  aria-label="Search"
                  style={{
                    flex: 1,
                    minWidth: 0,
                    border: 'none',
                    outline: 'none',
                    background: 'transparent',
                    color: '#fff',
                    fontSize: '14px',
                  }}
                />
                <span style={{ color: '#aab7b8', fontSize: '12px', whiteSpace: 'nowrap', flexShrink: 0 }}>[Option+S]</span>
                <div style={{ width: '1px', height: '18px', backgroundColor: '#414d5c', flexShrink: 0 }} />
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0 }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#00a1c9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="8"></circle><line x1="16" y1="16" x2="20" y2="20"></line></svg>
                  <span style={{ fontSize: '12px', color: '#fff', fontWeight: 'bold' }}>Ask Amazon Q</span>
                </div>
              </div>
            }
            utilities={[
              {
                type: 'button',
                title: mode === Mode.Dark ? 'Switch to light mode' : 'Switch to dark mode',
                ariaLabel: 'Toggle theme',
                iconUrl: mode === Mode.Dark
                  ? "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' width='16' height='16'%3E%3Cpath d='M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9Z' fill='none' stroke='%23aab7b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"
                  : "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' width='16' height='16'%3E%3Ccircle cx='12' cy='12' r='4' fill='none' stroke='%23545b64' stroke-width='2'/%3E%3Cg stroke='%23545b64' stroke-width='2' stroke-linecap='round'%3E%3Cline x1='12' y1='2' x2='12' y2='4'/%3E%3Cline x1='12' y1='20' x2='12' y2='22'/%3E%3Cline x1='4.22' y1='4.22' x2='5.64' y2='5.64'/%3E%3Cline x1='18.36' y1='18.36' x2='19.78' y2='19.78'/%3E%3Cline x1='2' y1='12' x2='4' y2='12'/%3E%3Cline x1='20' y1='12' x2='22' y2='12'/%3E%3Cline x1='4.22' y1='19.78' x2='5.64' y2='18.36'/%3E%3Cline x1='18.36' y1='5.64' x2='19.78' y2='4.22'/%3E%3C/g%3E%3C/svg%3E",
                onClick: () => toggleMode(),
              },
              {
                type: 'button',
                title: 'CloudShell',
                ariaLabel: 'CloudShell',
                iconUrl: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' width='16' height='16'%3E%3Crect x='2' y='4' width='20' height='16' rx='2' stroke='%23aab7b8' stroke-width='2' fill='none'/%3E%3Cpath d='M2 9h20' stroke='%23aab7b8' stroke-width='2'/%3E%3C/svg%3E",
              },
            {
              type: 'button',
              iconName: 'notification',
              title: 'Notifications',
              ariaLabel: 'Notifications',
              badge: false,
            },
            {
              type: 'button',
              iconName: 'support',
              title: 'Support',
              ariaLabel: 'Support',
              badge: false,
            },
            {
              type: 'button',
              iconName: 'settings',
              title: 'Settings',
              ariaLabel: 'Settings',
            },
            {
              type: 'menu-dropdown',
              text: 'Global',
              items: [],
            },
            {
              type: 'menu-dropdown',
              text: <span className="account-pill">{displayName} ({accountId})</span> as any,
              onItemClick: (e) => {
                if (e.detail.id === 'signout') {
                  handleSignout();
                }
              },
              items: [
                {
                  id: 'account',
                  text: 'Account',
                  items: [
                    { id: 'account-id', text: `Account ID: ${accountId}` },
                    { id: 'org', text: 'Organization' },
                    { id: 'service-quotas', text: 'Service quotas' },
                    { id: 'billing', text: 'Billing Dashboard' },
                  ],
                },
                {
                  id: 'security',
                  text: 'Security credentials',
                },
                { id: 'signout', text: 'Sign out' },
              ],
            },
          ]}
        />
        <div style={{ backgroundColor: '#232f3e', color: '#687078', fontSize: '12px', textAlign: 'right', padding: '0 24px 6px 0' }}>
          {displayName}
        </div>
      </div>
      <AppLayout
        navigationOpen={navigationOpen}
        onNavigationChange={({ detail }) => setNavigationOpen(detail.open)}
        maxContentWidth={Number.MAX_VALUE}
        navigation={
          <SideNavigation
            activeHref={pathname}
            onFollow={(e) => {
              if (!e.detail.external) {
                e.preventDefault();
                router.push(e.detail.href);
              }
            }}
            header={{ href: '/hosted-zones', text: 'Route 53' }}
            items={[
              { type: 'link', text: 'Dashboard', href: '/dashboard' },
              { type: 'link', text: 'Hosted zones', href: '/hosted-zones' },
              { type: 'link', text: 'Health checks', href: '/health-checks' },
              { type: 'link', text: 'Profiles', href: '/profiles' },
              {
                type: 'expandable-link-group',
                text: 'Global Resolver',
                href: '#',
                defaultExpanded: true,
                items: [
                  { type: 'link', text: <span>Global resolvers <span style={{ color: '#0073bb', textDecoration: 'underline', fontSize: '10px' }}>New</span></span> as any, href: '#' },
                  { type: 'link', text: <span>Shared DNS views <span style={{ color: '#0073bb', textDecoration: 'underline', fontSize: '10px' }}>New</span></span> as any, href: '#' },
                ],
              },
              {
                type: 'expandable-link-group',
                text: 'VPC Resolver',
                href: '#',
                defaultExpanded: true,
                items: [
                  { type: 'link', text: 'VPCs', href: '#' },
                  { type: 'link', text: 'Inbound endpoints', href: '#' },
                  { type: 'link', text: 'Outbound endpoints', href: '#' },
                  { type: 'link', text: 'Rules', href: '#' },
                  { type: 'link', text: 'Query logging', href: '#' },
                  { type: 'link', text: 'Outposts', href: '#' },
                ],
              },
              {
                type: 'expandable-link-group',
                text: 'Domains',
                href: '#',
                defaultExpanded: true,
                items: [
                  { type: 'link', text: 'Registered domains', href: '#' },
                  { type: 'link', text: 'Requests', href: '#' },
                ],
              },
              {
                type: 'expandable-link-group',
                text: 'IP-based routing',
                href: '#',
                defaultExpanded: true,
                items: [
                  { type: 'link', text: 'CIDR collections', href: '#' },
                ],
              },
              {
                type: 'expandable-link-group',
                text: 'Traffic flow',
                href: '#',
                defaultExpanded: true,
                items: [
                  { type: 'link', text: 'Traffic policies', href: '/traffic-policies' },
                  { type: 'link', text: 'Policy records', href: '#' },
                ],
              },
              { type: 'divider' },
              { type: 'link', text: 'DNS Firewall ↗', href: '#' },
            ]}
          />
        }
        notifications={<Flashbar items={notifications} />}
        breadcrumbs={
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', paddingRight: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <svg onClick={() => setNavigationOpen(!navigationOpen)} xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ cursor: 'pointer', color: mode === Mode.Dark ? '#fff' : '#16191f' }}>
                <path d="M3 12h18M3 6h18M3 18h18" />
              </svg>
              <BreadcrumbGroup
                items={buildBreadcrumbs()}
                onFollow={(e) => {
                  e.preventDefault();
                  router.push(e.detail.href);
                }}
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', color: mode === Mode.Dark ? '#aab7b8' : '#545b64' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ cursor: 'pointer' }}>
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                <line x1="9" y1="3" x2="9" y2="21"/>
              </svg>
              <div style={{ cursor: 'pointer', border: '2px solid currentColor', borderRadius: '50%', width: '18px', height: '18px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 'bold' }}>i</div>
            </div>
          </div>
        }
        content={children}
        headerSelector="#top-nav"
        footerSelector="#aws-console-footer"
        toolsHide
      />
      {/* AWS Console Footer */}
      <footer id="aws-console-footer" className="aws-console-footer">
        <div className="aws-footer-left">
          <a href="#" className="aws-footer-link">
            <span className="aws-footer-icon">⬛</span> CloudShell
          </a>
          <a href="#" className="aws-footer-link">Agent Toolkit for AWS</a>
          <a href="#" className="aws-footer-link">Feedback</a>
          <a href="#" className="aws-footer-link">Console Mobile App</a>
        </div>
        <div className="aws-footer-right">
          <span className="aws-footer-text">© 2026, Amazon Web Services, Inc. or its affiliates.</span>
          <a href="#" className="aws-footer-link">Privacy</a>
          <a href="#" className="aws-footer-link">Terms</a>
          <a href="#" className="aws-footer-link">Cookie preferences</a>
        </div>
      </footer>
    </>
  );
}
