import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, json } from "drizzle-orm/mysql-core";

// Core user table
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  avatarUrl: text("avatarUrl"),
  preferredCategories: json("preferredCategories").$type<string[]>(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

// User swipes - tracks all swipe interactions
export const userSwipes = mysqlTable("user_swipes", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  placeId: varchar("placeId", { length: 64 }).notNull(), // Supabase place UUID
  swipeDirection: mysqlEnum("swipeDirection", ["left", "right", "superlike"]).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// User favorites (super likes)
export const userFavorites = mysqlTable("user_favorites", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  placeId: varchar("placeId", { length: 64 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// User collection (attended places)
export const userCollection = mysqlTable("user_collection", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  placeId: varchar("placeId", { length: 64 }).notNull(),
  attendedAt: timestamp("attendedAt").defaultNow().notNull(),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// Swipe groups for private matching
export const swipeGroups = mysqlTable("swipe_groups", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  createdBy: int("createdBy").notNull(),
  inviteCode: varchar("inviteCode", { length: 16 }).notNull().unique(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// Group members
export const groupMembers = mysqlTable("group_members", {
  id: int("id").autoincrement().primaryKey(),
  groupId: int("groupId").notNull(),
  userId: int("userId").notNull(),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
});

// Group matches - when multiple members swipe right on same place
export const groupMatches = mysqlTable("group_matches", {
  id: int("id").autoincrement().primaryKey(),
  groupId: int("groupId").notNull(),
  placeId: varchar("placeId", { length: 64 }).notNull(),
  matchedUsers: json("matchedUsers").$type<number[]>().notNull(),
  isComplete: boolean("isComplete").default(false).notNull(), // All members matched
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// Public events with capacity
export const publicEvents = mysqlTable("public_events", {
  id: int("id").autoincrement().primaryKey(),
  placeId: varchar("placeId", { length: 64 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  eventDate: timestamp("eventDate").notNull(),
  minCapacity: int("minCapacity").default(2).notNull(),
  maxCapacity: int("maxCapacity").default(20).notNull(),
  currentCount: int("currentCount").default(0).notNull(),
  isActivated: boolean("isActivated").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// Public event participants
export const eventParticipants = mysqlTable("event_participants", {
  id: int("id").autoincrement().primaryKey(),
  eventId: int("eventId").notNull(),
  userId: int("userId").notNull(),
  joinedAt: timestamp("joinedAt").defaultNow().notNull(),
});

// Notifications
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: mysqlEnum("type", ["match", "event_capacity", "new_event", "group_invite"]).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  message: text("message").notNull(),
  relatedId: int("relatedId"), // groupMatchId, eventId, etc
  isRead: boolean("isRead").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// Recommendation scores (bandit algorithm)
export const recommendationScores = mysqlTable("recommendation_scores", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  placeId: varchar("placeId", { length: 64 }).notNull(),
  score: int("score").default(500).notNull(), // 0-1000 scale
  impressions: int("impressions").default(0).notNull(),
  successes: int("successes").default(0).notNull(), // right swipes
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type UserSwipe = typeof userSwipes.$inferSelect;
export type UserFavorite = typeof userFavorites.$inferSelect;
export type UserCollectionItem = typeof userCollection.$inferSelect;
export type SwipeGroup = typeof swipeGroups.$inferSelect;
export type GroupMatch = typeof groupMatches.$inferSelect;
export type PublicEvent = typeof publicEvents.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
