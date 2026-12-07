import WorldPage from '../../layouts/WorldPage.jsx';

const activities = ['Fascinating topics', 'Science simulations', 'Knowledge challenges'];

// Independent world entry point. Future activity code belongs in this feature.
export default function World(props) {
  return <WorldPage {...props} activities={activities} number={6} />;
}
