import { fireEvent, screen, within } from '@testing-library/react';
import { beforeEach, afterEach, it, expect } from 'vitest';
import { render } from './renderWithRouter.jsx';
import WebsiteDirectory from '../src/features/rabbit-hole/WebsiteDirectory.jsx';
import WebsiteRoulette from '../src/features/rabbit-hole/WebsiteRoulette.jsx';
import { ACTIVITY_RECOMMENDATION_KEY, loadActivityRecommendation } from '../src/data/activityRecommendation.js';
import { activityCatalog } from '../src/data/activityCatalog.js';
import { StorageScope, getAccountScope } from '../src/services/storage/StorageScope.jsx';
const account = getAccountScope('favorites-test:alice');
const clear = () => { localStorage.removeItem(ACTIVITY_RECOMMENDATION_KEY); account.storage.removeItem(ACTIVITY_RECOMMENDATION_KEY); };
beforeEach(clear);
afterEach(clear);
const button = title => screen.getByRole('button', { name: `Favorite website: ${title}` });

it('saves in the directory, preserves it on remount, and removes it from the library', () => {
  const first = render(<WebsiteDirectory />);
  fireEvent.click(button('Jigsaw Planet'));
  expect(button('Jigsaw Planet')).toHaveAttribute('aria-pressed','true');
  expect(screen.getByRole('button',{name:'Like Jigsaw Planet'})).toHaveAttribute('aria-pressed','false');
  first.unmount();
  render(<WebsiteDirectory favoritesOnly />);
  const library = screen.getByRole('region',{name:'Saved websites'});
  expect(within(library).getAllByRole('article')).toHaveLength(1);
  fireEvent.click(button('Jigsaw Planet'));
  expect(screen.getByRole('heading',{name:'No saved websites yet'})).toBeInTheDocument();
});
it('retains blocked saved sites without enabling their launch or changing exclusions when removed', () => {
  const first = render(<WebsiteDirectory />);
  fireEvent.click(button('Jigsaw Planet'));
  fireEvent.click(screen.getByRole('button',{name:'Block Jigsaw Planet'}));
  first.unmount();
  render(<WebsiteDirectory favoritesOnly />);
  expect(screen.queryByRole('link',{name:'Open Jigsaw Planet'})).not.toBeInTheDocument();
  expect(screen.getByRole('button',{name:'Restore Jigsaw Planet'})).toBeInTheDocument();
  fireEvent.click(button('Jigsaw Planet'));
  expect(loadActivityRecommendation().blockedIds).toContain('jigsaw-planet');
});
it('saves a roulette result to the account library without affecting the guest', () => {
  const result = render(<StorageScope.Provider value={account}><WebsiteRoulette catalog={activityCatalog.filter(a => a.id === 'jigsaw-planet')} random={() => 0}/></StorageScope.Provider>);
  fireEvent.click(screen.getByRole('button',{name:'Find a website'}));
  fireEvent.click(button('Jigsaw Planet'));
  expect(button('Jigsaw Planet')).toHaveAttribute('aria-pressed','true');
  expect(loadActivityRecommendation().websiteFavoriteIds).toBeUndefined();
  expect(loadActivityRecommendation(account.storage).websiteFavoriteIds).toEqual(['jigsaw-planet']);
  result.unmount();
  render(<StorageScope.Provider value={account}><WebsiteDirectory favoritesOnly /></StorageScope.Provider>);
  expect(button('Jigsaw Planet')).toHaveAttribute('aria-pressed','true');
});
