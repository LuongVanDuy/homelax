import { Link, useLocation, type LinkProps } from 'react-router';
import { publicHref } from './publicNavigation';
import { routePaths } from './routePaths';

export function PublicLink({ to, ...props }: Omit<LinkProps, 'to'> & { to: string }) {
  const { search } = useLocation();
  const href = publicHref(to, search);
  // Open the published owner page directly, including in browsers that block scripted popups.
  const ownerPage = href.split(/[?#]/, 1)[0] === routePaths.landlord;
  return <Link {...(ownerPage && { target: '_blank', rel: 'noopener noreferrer' })} {...props} to={href} />;
}
