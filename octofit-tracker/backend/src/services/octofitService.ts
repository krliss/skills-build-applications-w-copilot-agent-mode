import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function httpError(message: string, status: number) {
  return Object.assign(new Error(message), { status });
}

interface CreateActivityInput {
  userId?: unknown;
  teamId?: unknown;
  type?: unknown;
  minutes?: unknown;
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  const { userId, teamId, type, minutes } = (input ?? {}) as CreateActivityInput;

  if (
    typeof userId !== 'string'
    || typeof teamId !== 'string'
    || !mongoose.isValidObjectId(userId)
    || !mongoose.isValidObjectId(teamId)
  ) {
    throw httpError('A valid userId and teamId are required', 400);
  }
  if (typeof type !== 'string' || type.trim().length === 0) {
    throw httpError('A valid activity type is required', 400);
  }
  if (typeof minutes !== 'number' || !Number.isFinite(minutes) || minutes <= 0) {
    throw httpError('Minutes must be a positive number', 400);
  }

  const [user, team] = await Promise.all([
    User.findById(userId).lean(),
    Team.findById(teamId).lean(),
  ]);
  if (!user) throw httpError('User not found', 404);
  if (!team) throw httpError('Team not found', 404);

  return Activity.create({
    user: user._id,
    team: team._id,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  const teamInput = (input ?? {}) as {
    name?: unknown;
    mascot?: unknown;
    members?: unknown;
  };

  if (typeof teamInput.name !== 'string' || teamInput.name.trim().length === 0) {
    throw httpError('A team name is required', 400);
  }

  const members = teamInput.members ?? [];
  if (!Array.isArray(members)) {
    throw httpError('Team members must be an array', 400);
  }

  const memberIds = members.map((member) => {
    if (typeof member !== 'string' || !mongoose.isValidObjectId(member)) {
      throw httpError('A valid member ID is required', 400);
    }
    return member;
  });

  if (memberIds.length > 0) {
    const existingMembers = await User.find({ _id: { $in: memberIds } }).select('_id').lean();
    if (existingMembers.length !== memberIds.length) {
      throw httpError('One or more team members were not found', 400);
    }
  }

  return Team.create({
    name: teamInput.name.trim(),
    mascot: typeof teamInput.mascot === 'string' ? teamInput.mascot : '',
    members: memberIds,
  });
}

export async function getLeaderboard() {
  const totals = await Activity.aggregate<{ _id: mongoose.Types.ObjectId; totalPoints: number }>([
    {
      $group: {
        _id: '$team',
        totalPoints: { $sum: '$points' },
      },
    },
  ]);
  const teamIds = totals.map((entry) => entry._id);
  const teams = await Team.find({ _id: { $in: teamIds } }).lean();
  const teamNames = new Map(
    teams.map((team) => [team._id.toString(), team.name]),
  );

  return totals
    .map((entry) => ({
      teamName: teamNames.get(entry._id.toString()) ?? 'Unknown team',
      totalPoints: entry.totalPoints,
    }))
    .sort((left, right) =>
      right.totalPoints - left.totalPoints
      || left.teamName.localeCompare(right.teamName)
    )
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) throw httpError('User not found', 404);

  const [workouts, recentActivities] = await Promise.all([
    Workout.find().lean(),
    Activity.find({ user: user._id }).sort({ occurredAt: -1 }).limit(5).lean(),
  ]);
  if (workouts.length === 0) return [];

  const focusByActivityType: Record<string, string> = {
    run: 'endurance',
    cycle: 'endurance',
    cycling: 'endurance',
    walk: 'endurance',
    strength: 'strength',
  };
  const recentFocus = recentActivities
    .map((activity) => ({
      focus: focusByActivityType[activity.type.toLowerCase()] ?? activity.type.toLowerCase(),
      type: activity.type,
    }))
    .find((activity) =>
      workouts.some((workout) => workout.focus.toLowerCase() === activity.focus)
    );
  const goalFocus = workouts.find(
    (workout) => workout.focus.toLowerCase() === user.fitnessGoal.toLowerCase(),
  )?.focus;
  const selectedFocus = recentFocus?.focus ?? goalFocus;
  if (!selectedFocus) return [];

  const reason = recentFocus
    ? `Recommended based on your recent ${recentFocus.type} activity.`
    : `Recommended to support your ${user.fitnessGoal} goal.`;
  return workouts
    .filter((workout) => workout.focus.toLowerCase() === selectedFocus)
    .map((workout) => ({ ...workout, reason }));
}

export { User };
