import LandingContentAdmin from './LandingContentAdmin';

export default function AdminEquipment({ mode = 'list' }) {
  return <LandingContentAdmin kind="equipment" mode={mode}/>;
}
