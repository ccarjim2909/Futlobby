export function PrivateRoute({ isAuthenticated, children }) {
  if (!isAuthenticated) {
    return null;
  }
  return <>{children}</>;
}
