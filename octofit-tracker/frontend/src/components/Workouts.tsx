import { CapabilityCard } from './CapabilityCard.js';
import { useApiResource } from './useApiResource.js';

type Workout = { title?: string; reason?: string };
type WorkoutsResponse = { suggestions: Workout[] };

export default function Workouts() {
  const email = 'mona@example.com';
  const path = `/api/workouts/suggestions/${encodeURIComponent(email)}`;
  const { data, loading, error } = useApiResource<WorkoutsResponse>(path);
  const suggestions = data?.suggestions ?? [];

  return (
    <CapabilityCard
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      loading={loading}
      error={error}
      isEmpty={suggestions.length === 0}
      emptyText="No workout suggestions found."
    >
      <ul className="list-group">
        {suggestions.map((suggestion, index) => (
          <li className="list-group-item" key={index}>
            <strong>{suggestion.title ?? 'Workout'}</strong>
            {suggestion.reason && <span> - {suggestion.reason}</span>}
          </li>
        ))}
      </ul>
    </CapabilityCard>
  );
}
