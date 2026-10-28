/**
 * Public list queries must not expose hidden items unless the caller is admin.
 */
export function resolvePublicIsVisibleFilter(
  isAdmin: boolean,
  queryIsVisible?: boolean,
): boolean | undefined {
  if (isAdmin) {
    return queryIsVisible;
  }

  return true;
}
