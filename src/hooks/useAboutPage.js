import {
  useEffect,
  useState,
  useCallback,
} from 'react';

import {
  getAboutPage,
  getActiveAboutHighlights,
} from '../lib/about';

export default function useAboutPage() {
  const [about, setAbout] = useState(null);

  const [highlights, setHighlights] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState('');

  const [reload, setReload] =
    useState(0);

  const refresh = useCallback(() => {
    setReload(value => value + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadAbout() {
      setLoading(true);
      setError('');

      try {
        const [
          aboutData,
          highlightsData,
        ] = await Promise.all([
          getAboutPage(),
          getActiveAboutHighlights(),
        ]);

        if (cancelled) return;

        setAbout(aboutData);
        setHighlights(highlightsData ?? []);

      } catch (err) {
        console.error(
          'Load about page:',
          err
        );

        if (!cancelled) {
          setError(
            'Không thể tải thông tin giới thiệu.'
          );
        }

      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadAbout();

    return () => {
      cancelled = true;
    };

  }, [reload]);

  return {
    about,
    highlights,
    loading,
    error,
    refresh,
  };
}