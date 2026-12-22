import { useEffect, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router';
import type { AppIdentity } from '../auth/identityStore';
import { cmsPageForPath, getCmsNavigation } from './navigation';
import { canAccessOwnAccount, isOwnAccountPath } from '../account/accountRoutes';
import { normalizeCmsPath } from './cmsRoutes';

export function useCmsNavigation(user: AppIdentity) {
  const location = useLocation();
  const navigate = useNavigate();
  const navigation = useMemo(() => getCmsNavigation(user), [user]);
  const path = location.pathname.replace(/\/+$/, '') || '/cms';
  const normalizedPath = normalizeCmsPath(path);
  const isIndex = normalizedPath === '/cms';
  const requested = cmsPageForPath(normalizedPath);
  const pages = navigation.filter((item) => !('navigationOnly' in item && item.navigationOnly));
  const selected = isIndex
    ? pages.find((item) => item.code === 'dashboard') || pages[0]
    : pages.find((item) => item.code === requested?.code);

  useEffect(() => {
    if (path !== normalizedPath) {
      navigate(`${normalizedPath}${location.search}${location.hash}`, { replace: true });
      return;
    }
    if (isIndex && selected && selected.path !== normalizedPath) {
      navigate(`${selected.path}${location.search}${location.hash}`, { replace: true });
    }
  }, [path, normalizedPath, isIndex, selected, navigate, location.search, location.hash]);

  return {
    navigation,
    activeSection: isOwnAccountPath(normalizedPath) && canAccessOwnAccount(user) ? 'account' : selected?.code || '',
    normalizedPath,
    unavailableReason: !requested ? 'not-found' : 'forbidden',
  };
}
