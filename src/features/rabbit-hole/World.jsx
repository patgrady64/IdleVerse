import WorldPage from '../../layouts/WorldPage.jsx';
import WebsiteDirectory from './WebsiteDirectory.jsx';
import '../../styles/website-directory.css';

const activities = ['Website roulette', 'Internet oddities', 'Website collections'];

export default function World(props) {
  return <WorldPage {...props} activities={activities} number={1}><WebsiteDirectory /></WorldPage>;
}
