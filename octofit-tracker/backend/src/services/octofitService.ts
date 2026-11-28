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

export async function createTeam(_input: unknown) {
  throw Object.assign(new Error('Team validation is not implemented yet'), { status: 501 });
}

export async function getLeaderboard() {
  return [];
}

export async function suggestWorkouts(_userEmail: string) {
  return Workout.find().limit(1).lean();
}

export { User };
