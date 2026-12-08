import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, afterEach, it, expect } from 'vitest';
import { render } from './renderWithRouter.jsx';
import WebsiteCollections from '../src/features/rabbit-hole/WebsiteCollections.jsx';
import { ACTIVITY_RECOMMENDATION_KEY, loadActivityRecommendation, blockActivity, saveActivityRecommendation } from '../src/data/activityRecommendation.js';
import { StorageScope, getAccountScope } from '../src/services/storage/StorageScope.jsx';
const account = getAccountScope('collections-test:alice');
const clear = () => { localStorage.removeItem(ACTIVITY_RECOMMENDATION_KEY); account.storage.removeItem(ACTIVITY_RECOMMENDATION_KEY); };
beforeEach(clear); afterEach(clear);
function create(name) {
  fireEvent.click(screen.getByRole('button',{name:'+ New collection'}));
  fireEvent.change(screen.getByLabelText('Collection name'),{target:{value:name}});
  fireEvent.click(screen.getByRole('button',{name:'Create',exact:true}));
}
function add() {
  fireEvent.change(screen.getByLabelText('Add a website'),{target:{value:'jigsaw-planet'}});
  fireEvent.click(screen.getByRole('button',{name:'Add website'}));
}
it('creates, adds, renames and removes a website after remount', () => {
  const first = render(<WebsiteCollections/>); create('Puzzles'); add();
  expect(screen.getByRole('link',{name:'Open Jigsaw Planet'})).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Rename'}));
  fireEvent.change(screen.getByLabelText('Collection name'),{target:{value:'Brain games'}});
  fireEvent.click(screen.getByRole('button',{name:'Save name'}));
  first.unmount(); render(<WebsiteCollections/>);
  expect(screen.getByRole('heading',{name:'Brain games'})).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Remove Jigsaw Planet from collection'}));
  expect(screen.getByRole('heading',{name:'No websites in this collection'})).toBeInTheDocument();
});
it('does not launch blocked websites and requires explicit collection deletion', () => {
  saveActivityRecommendation(blockActivity(loadActivityRecommendation(),'jigsaw-planet'));
  render(<WebsiteCollections/>); create('Puzzles'); add();
  expect(screen.queryByRole('link',{name:'Open Jigsaw Planet'})).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:'Delete collection'}));
  expect(loadActivityRecommendation().websiteCollections).toHaveLength(1);
  fireEvent.click(screen.getByRole('button',{name:'Confirm delete'}));
  expect(loadActivityRecommendation().websiteCollections).toBeUndefined();
  expect(loadActivityRecommendation().blockedIds).toEqual(['jigsaw-planet']);
});
it('keeps account collections separate from guest and rejects duplicate names', () => {
  render(<StorageScope.Provider value={account}><WebsiteCollections/></StorageScope.Provider>);
  create('Puzzles'); create('puzzles');
  expect(screen.getByRole('alert')).toBeInTheDocument();
  expect(loadActivityRecommendation().websiteCollections).toBeUndefined();
  expect(loadActivityRecommendation(account.storage).websiteCollections).toHaveLength(1);
});
