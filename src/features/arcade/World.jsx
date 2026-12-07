import WorldPage from '../../layouts/WorldPage.jsx';

const activities = ['Classic arcade games', 'Browser game directory', 'High scores'];

// Independent world entry point. Future activity code belongs in this feature.
export default function World(props) {
  return <WorldPage {...props} activities={activities} number={2} />;
}
