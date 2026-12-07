import { BrowserRouter } from 'react-router-dom';
import IdleVerseApp from './app/IdleVerseApp.jsx';

// Standalone owns the router. The future host supplies its existing router.
export default function App() {
  return <BrowserRouter><IdleVerseApp /></BrowserRouter>;
}
