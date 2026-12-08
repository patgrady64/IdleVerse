import { readWorldActivity } from './worldActivity.js';
import { readStatistics, summarizeStatistics, formatDuration } from './activityStatistics.js';
import { loadActivityRecommendation } from './activityRecommendation.js';

export function privateProfileMetrics(storage) {
  const activity = readWorldActivity(storage);
  const statistics = readStatistics(storage);
  const summary = summarizeStatistics(statistics);
  const recommendation = loadActivityRecommendation(storage);
  return {
    favorites: activity.favorites.length,
    likes: recommendation.likedIds.length,
    exclusions: recommendation.blockedIds.length,
    recentLaunches: recommendation.launched.length,
    visits: summary.visits,
    visibleTime: formatDuration(summary.milliseconds),
    tracking: statistics.enabled,
  };
}
