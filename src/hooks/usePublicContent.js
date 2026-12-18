
import { useEffect, useState } from 'react';

export default function usePublicContent(
  load,
  initialValue = null
) {
  const [state, setState] = useState({
    data: initialValue,
    loading: true,
    error: '',
  });

  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let disposed = false;
    let request = 0;

    async function fetchContent() {
      const id = ++request;

      try {
        const data = await load();

        if (!disposed && id === request) {
          setState({
            data,
            loading: false,
            error: '',
          });
        }
      } catch (error) {
        console.error('Public content error:', error);

        if (!disposed && id === request) {
          setState(previous => ({
            ...previous,
            loading: false,
            error:
              error?.message ||
              'Không thể tải nội dung.',
          }));
        }
      }
    }

    fetchContent();

    function handleFocus() {
      if (!document.hidden) {
        fetchContent();
      }
    }

    window.addEventListener(
      'focus',
      handleFocus
    );

    return () => {
      disposed = true;

      window.removeEventListener(
        'focus',
        handleFocus
      );
    };
  }, [load, revision]);

  function retry() {
    setState(previous => ({
      ...previous,
      loading: true,
      error: '',
    }));

    setRevision(value => value + 1);
  }

  return {
    ...state,
    retry,
  };
}
