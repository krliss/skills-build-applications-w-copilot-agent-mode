import { CapabilityCard } from './CapabilityCard.js';
import { useApiResource } from './useApiResource.js';
import { getJson } from '../api/client.js';

type Activity = { type?: string; minutes?: number; points?: number };
type ActivitiesResponse = { activities: Activity[] };
const loadActivities = () => getJson<ActivitiesResponse>('/api/activities');

export default function Activities() {
  const { data, loading, error } = useApiResource(loadActivities);
  const activities = data?.activities ?? [];

  return (
    <CapabilityCard
      title="Activities"
      description="Track student activity minutes and points."
      loading={loading}
      error={error}
      isEmpty={activities.length === 0}
      emptyText="No activities found."
    >
      <ul className="list-group">
        {activities.map((activity, index) => (
          <li className="list-group-item" key={index}>
            {activity.type ?? 'Activity'}: {activity.minutes ?? 0} minutes, {activity.points ?? 0} points
          </li>
        ))}
      </ul>
    </CapabilityCard>
  );
}
