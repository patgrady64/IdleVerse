import { describe, expect, it } from 'vitest';
import { worlds } from '../src/data/worlds.js';
import { getRouteById, getRouteByPath, overviewRoute, routeManifest, worldRoutes } from '../src/app/routeManifest.js';

describe('IdleVerse route manifest', () => {
  it('includes one overview and ten world routes', () => {
    expect(routeManifest).toHaveLength(11);
    expect(worldRoutes).toHaveLength(10);
    expect(routeManifest[0]).toBe(overviewRoute);
    expect(overviewRoute.path).toBe('');
  });

  it('uses unique, mount-relative paths and IDs', () => {
    expect(new Set(routeManifest.map(route => route.id)).size).toBe(11);
    expect(new Set(routeManifest.map(route => route.path)).size).toBe(11);
    for (const route of worldRoutes) expect(route.path).toMatch(/^[a-z]+(?:-[a-z]+)*$/);
  });

  it('preserves the world catalog metadata and order', () => {
    expect(worldRoutes.map(({ path, kind, status, ...world }) => {
      expect(path).toBe(world.id);
      expect(kind).toBe('world');
      expect(status).toBe('planned');
      return world;
    })).toEqual(worlds);
  });

  it('finds every route by ID and by relative path', () => {
    for (const route of routeManifest) {
      expect(getRouteById(route.id)).toBe(route);
      expect(getRouteByPath(route.path)).toBe(route);
    }
    expect(getRouteByPath('arcade/')).toBe(getRouteById('arcade'));
  });

  it('returns null for unknown, absolute and malformed paths', () => {
    expect(getRouteById('missing')).toBeNull();
    for (const path of ['missing', '/arcade', '/idleverse/arcade', 'arcade/game', '../arcade', null, undefined, 123]) {
      expect(getRouteByPath(path)).toBeNull();
    }
  });

  it('keeps the route registry immutable', () => {
    expect(Object.isFrozen(routeManifest)).toBe(true);
    expect(Object.isFrozen(worldRoutes)).toBe(true);
    expect(routeManifest.every(Object.isFrozen)).toBe(true);
  });
});
