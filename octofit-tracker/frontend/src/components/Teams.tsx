import { CapabilityCard } from './CapabilityCard.js';
import { useApiResource } from './useApiResource.js';
import { getJson } from '../api/client.js';

type Team = { name?: string; members?: Array<string | { name?: string; email?: string }> };
type TeamsResponse = { teams: Team[] };
const loadTeams = () => getJson<TeamsResponse>('/api/teams');

export default function Teams() {
  const { data, loading, error } = useApiResource(loadTeams);
  const teams = data?.teams ?? [];

  return (
    <CapabilityCard
      title="Teams"
      description="Manage teams and members."
      loading={loading}
      error={error}
      isEmpty={teams.length === 0}
      emptyText="No teams found."
    >
      <ul className="list-group">
        {teams.map((team, index) => {
          const members = team.members ?? [];
          return (
            <li className="list-group-item" key={index}>
              <strong>{team.name ?? 'Team'}</strong>
              {members.length > 0 && (
                <span> - {members.map((member) => typeof member === 'string' ? member : member.name ?? member.email ?? 'Member').join(', ')}</span>
              )}
            </li>
          );
        })}
      </ul>
    </CapabilityCard>
  );
}
