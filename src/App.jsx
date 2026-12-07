import IdleVerseApp from './app/IdleVerseApp.jsx';

// Only the standalone entry mounts the application as the page's main landmark.
export default function App() {
  return <IdleVerseApp embedded={false} />;
}
