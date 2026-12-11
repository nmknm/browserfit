import { Component, type ErrorInfo, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Empty } from './ui/Controls';
import { clearAll } from '../lib/backup';

/** The last way out when saved data is what breaks the page: clear this site's data on this device, then reload. */
function resetSavedData() {
  if (!window.confirm('Clear Browserfit’s saved data on this device (shortlist, compare list, quizzes, settings) and reload?')) return;
  clearAll();
  location.reload();
}

interface State {
  failed: boolean;
}

/**
 * Catches a page that fails to load or render, most often because the site was updated while this tab was open
 * and an old script file no longer exists. It offers a reload instead of a blank screen.
 */
class Boundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Page failed to render', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="container page">
        <div className="panel">
          <Empty
            title="This page didn’t load"
            action={
              <>
                <button type="button" className="btn btn--primary" onClick={() => location.reload()}>
                  Reload page
                </button>{' '}
                <button type="button" className="btn" onClick={resetSavedData}>
                  Reset saved data
                </button>
              </>
            }
          >
            Browserfit may have been updated while this tab was open, so reload first. If it still fails, data saved on
            this device may be damaged, and resetting it clears it.
          </Empty>
        </div>
      </div>
    );
  }
}

/** Wraps the whole app, so a failure outside any page (such as in saved state) still shows a way out. */
export function AppBoundary({ children }: { children: ReactNode }) {
  return <Boundary>{children}</Boundary>;
}

/** One boundary per page, so moving to another page clears a failure. */
export function RouteBoundary({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return <Boundary key={pathname}>{children}</Boundary>;
}
