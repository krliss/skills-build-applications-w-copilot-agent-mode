import { CapabilityCard } from './CapabilityCard.js';
import { useApiResource } from './useApiResource.js';
import { getJson } from '../api/client.js';

type LeaderboardEntry = { teamName?: string; totalPoints?: number; rank?: number };
type LeaderboardResponse = { leaderboard: LeaderboardEntry[] };
const loadLeaderboard = () => getJson<LeaderboardResponse>('/api/leaderboard');

export default function Leaderboard() {
  const { data, loading, error } = useApiResource(loadLeaderboard);
  const leaderboard = data?.leaderboard ?? [];

  return (
    <CapabilityCard
      title="Leaderboard"
      description="Compare team point totals."
      loading={loading}
      error={error}
      isEmpty={leaderboard.length === 0}
      emptyText="No leaderboard scores found."
    >
      <ol className="list-group list-group-numbered">
        {leaderboard.map((entry, index) => (
          <li className="list-group-item" key={index}>
            {entry.teamName ?? 'Team'}: {entry.totalPoints ?? 0} points
          </li>
        ))}
      </ol>
    </CapabilityCard>
  );
}
