import WorldPage from '../../layouts/WorldPage.jsx';
import CreativeScratchpad from './CreativeScratchpad.jsx';

const activities = ['Guided writing challenges', 'Story generators', 'Worldbuilding'];

// Independent world entry point. Future activity code belongs in this feature.
export default function World({ activitySessions, ...props }) {
  return <WorldPage {...props} activities={activities} number={9}>{activitySessions && <CreativeScratchpad activitySessions={activitySessions} />}</WorldPage>;
}
