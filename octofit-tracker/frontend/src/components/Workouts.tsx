import { CapabilityCard } from './CapabilityCard.js';
import { useApiResource } from './useApiResource.js';
import { getJson } from '../api/client.js';

type Workout = { title?: string; reason?: string };
type WorkoutsResponse = { suggestions: Workout[] };
const userEmail = 'mona@example.com';
const loadSuggestions = () => getJson<WorkoutsResponse>(`/api/workouts/suggestions/${encodeURIComponent(userEmail)}`);

export default function Workouts() {
  const { data, loading, error } = useApiResource(loadSuggestions);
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
