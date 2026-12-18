import LandingContentAdmin from './LandingContentAdmin';

export default function AdminGallery({ mode = 'list' }) {
  return <LandingContentAdmin kind="gallery" mode={mode}/>;
}
