import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button.tsx';

export function NotFoundPage() {
  return (
    <div className="max-w-[1320px] w-full mx-auto px-3 sm:px-4 py-20 text-center">
      <h1 className="text-5xl font-heading font-extrabold text-primary mb-3">
        404
      </h1>
      <p className="text-base text-ink-muted mb-6">
        The page you are looking for could not be found.
      </p>
      <Link to="/">
        <Button>Back to Home</Button>
      </Link>
    </div>
  );
}
