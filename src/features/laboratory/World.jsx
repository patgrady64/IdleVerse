import WorldPage from '../../layouts/WorldPage.jsx';

const activities = ['Programming puzzles', 'Cryptography', 'Digital forensics'];

// Independent world entry point. Future activity code belongs in this feature.
export default function World(props) {
  return <WorldPage {...props} activities={activities} number={7} />;
}
