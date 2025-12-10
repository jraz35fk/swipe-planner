import { eq, and, desc, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, userSwipes, userFavorites, userCollection,
  swipeGroups, groupMembers, groupMatches, publicEvents, 
  eventParticipants, notifications, recommendationScores 
} from "../drizzle/schema";
import { nanoid } from 'nanoid';
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

// Swipe functions
export async function recordSwipe(userId: number, placeId: string, direction: 'left' | 'right' | 'superlike') {
  const db = await getDb();
  if (!db) return;
  
  await db.insert(userSwipes).values({ userId, placeId, swipeDirection: direction });
  await updateRecommendationScore(userId, placeId, direction === 'right' || direction === 'superlike');
  
  if (direction === 'superlike') {
    await addToFavorites(userId, placeId);
  }
}

export async function getUserSwipes(userId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(userSwipes).where(eq(userSwipes.userId, userId)).orderBy(desc(userSwipes.createdAt)).limit(limit);
}

export async function getSwipedPlaceIds(userId: number): Promise<string[]> {
  const db = await getDb();
  if (!db) return [];
  const swipes = await db.select({ placeId: userSwipes.placeId }).from(userSwipes).where(eq(userSwipes.userId, userId));
  return swipes.map(s => s.placeId);
}

// Favorites functions
export async function addToFavorites(userId: number, placeId: string) {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select().from(userFavorites).where(and(eq(userFavorites.userId, userId), eq(userFavorites.placeId, placeId))).limit(1);
  if (existing.length === 0) {
    await db.insert(userFavorites).values({ userId, placeId });
  }
}

export async function removeFromFavorites(userId: number, placeId: string) {
  const db = await getDb();
  if (!db) return;
  await db.delete(userFavorites).where(and(eq(userFavorites.userId, userId), eq(userFavorites.placeId, placeId)));
}

export async function getUserFavorites(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(userFavorites).where(eq(userFavorites.userId, userId)).orderBy(desc(userFavorites.createdAt));
}

// Collection functions
export async function addToCollection(userId: number, placeId: string, notes?: string) {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select().from(userCollection).where(and(eq(userCollection.userId, userId), eq(userCollection.placeId, placeId))).limit(1);
  if (existing.length === 0) {
    await db.insert(userCollection).values({ userId, placeId, notes });
  }
}

export async function getUserCollection(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(userCollection).where(eq(userCollection.userId, userId)).orderBy(desc(userCollection.attendedAt));
}

// Swipe Group functions
export async function createSwipeGroup(userId: number, name: string) {
  const db = await getDb();
  if (!db) return null;
  const inviteCode = nanoid(8).toUpperCase();
  const result = await db.insert(swipeGroups).values({ name, createdBy: userId, inviteCode });
  const groupId = Number(result[0].insertId);
  await db.insert(groupMembers).values({ groupId, userId });
  return { id: groupId, inviteCode };
}

export async function joinSwipeGroup(userId: number, inviteCode: string) {
  const db = await getDb();
  if (!db) return null;
  const groups = await db.select().from(swipeGroups).where(and(eq(swipeGroups.inviteCode, inviteCode), eq(swipeGroups.isActive, true))).limit(1);
  if (groups.length === 0) return null;
  const group = groups[0];
  const existing = await db.select().from(groupMembers).where(and(eq(groupMembers.groupId, group.id), eq(groupMembers.userId, userId))).limit(1);
  if (existing.length === 0) {
    await db.insert(groupMembers).values({ groupId: group.id, userId });
  }
  return group;
}

export async function getUserGroups(userId: number) {
  const db = await getDb();
  if (!db) return [];
  const memberships = await db.select({ groupId: groupMembers.groupId }).from(groupMembers).where(eq(groupMembers.userId, userId));
  if (memberships.length === 0) return [];
  const groupIds = memberships.map(m => m.groupId);
  return db.select().from(swipeGroups).where(inArray(swipeGroups.id, groupIds));
}

export async function checkGroupMatch(groupId: number, placeId: string, userId: number) {
  const db = await getDb();
  if (!db) return null;
  const members = await db.select().from(groupMembers).where(eq(groupMembers.groupId, groupId));
  const memberIds = members.map(m => m.userId);
  const existingMatches = await db.select().from(groupMatches).where(and(eq(groupMatches.groupId, groupId), eq(groupMatches.placeId, placeId))).limit(1);
  
  if (existingMatches.length > 0) {
    const match = existingMatches[0];
    const matchedUsers = match.matchedUsers as number[];
    if (!matchedUsers.includes(userId)) {
      matchedUsers.push(userId);
      const isComplete = matchedUsers.length === memberIds.length;
      await db.update(groupMatches).set({ matchedUsers, isComplete }).where(eq(groupMatches.id, match.id));
      if (isComplete) {
        for (const memberId of memberIds) {
          await createNotification(memberId, 'match', "It's a Date!", `Your group matched on a place!`, match.id);
        }
      }
      return { isComplete, matchedUsers };
    }
  } else {
    await db.insert(groupMatches).values({ groupId, placeId, matchedUsers: [userId] });
  }
  return null;
}

// Notification functions
export async function createNotification(userId: number, type: 'match' | 'event_capacity' | 'new_event' | 'group_invite', title: string, message: string, relatedId?: number) {
  const db = await getDb();
  if (!db) return;
  await db.insert(notifications).values({ userId, type, title, message, relatedId });
}

export async function getUserNotifications(userId: number, limit = 20) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt)).limit(limit);
}

export async function markNotificationRead(userId: number, notificationId: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(notifications).set({ isRead: true }).where(and(eq(notifications.id, notificationId), eq(notifications.userId, userId)));
}

// Recommendation score functions
export async function updateRecommendationScore(userId: number, placeId: string, success: boolean) {
  const db = await getDb();
  if (!db) return;
  const existing = await db.select().from(recommendationScores).where(and(eq(recommendationScores.userId, userId), eq(recommendationScores.placeId, placeId))).limit(1);
  
  if (existing.length > 0) {
    const record = existing[0];
    const newImpressions = record.impressions + 1;
    const newSuccesses = success ? record.successes + 1 : record.successes;
    const newScore = Math.round((newSuccesses / newImpressions) * 1000);
    await db.update(recommendationScores).set({ impressions: newImpressions, successes: newSuccesses, score: newScore }).where(eq(recommendationScores.id, record.id));
  } else {
    await db.insert(recommendationScores).values({ userId, placeId, impressions: 1, successes: success ? 1 : 0, score: success ? 1000 : 0 });
  }
}

export async function getTopRecommendedPlaceIds(userId: number, limit = 20): Promise<string[]> {
  const db = await getDb();
  if (!db) return [];
  const scores = await db.select({ placeId: recommendationScores.placeId }).from(recommendationScores).where(eq(recommendationScores.userId, userId)).orderBy(desc(recommendationScores.score)).limit(limit);
  return scores.map(s => s.placeId);
}

// Public Events
export async function getActivePublicEvents(limit = 20) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(publicEvents).where(eq(publicEvents.isActivated, false)).orderBy(desc(publicEvents.eventDate)).limit(limit);
}

export async function joinPublicEvent(userId: number, eventId: number) {
  const db = await getDb();
  if (!db) return null;
  const events = await db.select().from(publicEvents).where(eq(publicEvents.id, eventId)).limit(1);
  if (events.length === 0) return null;
  const event = events[0];
  if (event.currentCount >= event.maxCapacity) return { error: 'Event is full' };
  const existing = await db.select().from(eventParticipants).where(and(eq(eventParticipants.eventId, eventId), eq(eventParticipants.userId, userId))).limit(1);
  if (existing.length > 0) return { error: 'Already joined' };
  
  await db.insert(eventParticipants).values({ eventId, userId });
  const newCount = event.currentCount + 1;
  const isActivated = newCount >= event.minCapacity;
  await db.update(publicEvents).set({ currentCount: newCount, isActivated }).where(eq(publicEvents.id, eventId));
  
  if (isActivated && !event.isActivated) {
    const participants = await db.select().from(eventParticipants).where(eq(eventParticipants.eventId, eventId));
    for (const p of participants) {
      await createNotification(p.userId, 'event_capacity', 'Event Activated!', `${event.title} has enough participants!`, eventId);
    }
  }
  return { success: true, currentCount: newCount, isActivated };
}
