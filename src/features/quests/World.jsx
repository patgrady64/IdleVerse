import WorldPage from '../../layouts/WorldPage.jsx';

const activities = ['Personalized quests', 'Campaigns', 'Character progression'];

// Independent world entry point. Future activity code belongs in this feature.
export default function World(props) {
  return <WorldPage {...props} activities={activities} number={5} />;
}
