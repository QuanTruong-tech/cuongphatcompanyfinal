import LandingContentAdmin from './LandingContentAdmin';

export default function AdminProcess({ mode = 'list' }) {
  return <LandingContentAdmin kind="process" mode={mode}/>;
}
