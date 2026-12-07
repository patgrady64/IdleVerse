import WorldPage from '../../layouts/WorldPage.jsx';

const activities = ['Coloring pages', 'Mandala generator', 'Pixel art & drawing'];

// Independent world entry point. Future activity code belongs in this feature.
export default function World(props) {
  return <WorldPage {...props} activities={activities} number={4} />;
}
