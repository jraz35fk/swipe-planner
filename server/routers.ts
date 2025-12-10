import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { getPlaces, getPlaceById, getRandomPlaces } from "./supabase";

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  places: router({
    list: publicProcedure
      .input(z.object({ limit: z.number().optional(), offset: z.number().optional() }).optional())
      .query(async ({ input }) => getPlaces(input?.limit || 50, input?.offset || 0)),
    
    getById: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(async ({ input }) => getPlaceById(input.id)),
    
    getForSwiping: publicProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(async ({ ctx, input }) => {
        // For demo mode (no user), return random places without filtering
        if (!ctx.user) {
          return getRandomPlaces([], input?.limit || 10);
        }
        const swipedIds = await db.getSwipedPlaceIds(ctx.user.id);
        return getRandomPlaces(swipedIds, input?.limit || 10);
      }),
  }),

  swipes: router({
    record: protectedProcedure
      .input(z.object({
        placeId: z.string(),
        direction: z.enum(['left', 'right', 'superlike']),
        groupId: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.recordSwipe(ctx.user.id, input.placeId, input.direction);
        if (input.groupId && (input.direction === 'right' || input.direction === 'superlike')) {
          const matchResult = await db.checkGroupMatch(input.groupId, input.placeId, ctx.user.id);
          if (matchResult?.isComplete) {
            return { success: true, match: true, message: "It's a Date!" };
          }
        }
        return { success: true, match: false };
      }),
    
    history: protectedProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(async ({ ctx, input }) => {
        const swipes = await db.getUserSwipes(ctx.user.id, input?.limit || 50);
        const enriched = await Promise.all(swipes.map(async (swipe) => {
          const place = await getPlaceById(swipe.placeId);
          return { ...swipe, place };
        }));
        return enriched;
      }),
  }),

  favorites: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const favorites = await db.getUserFavorites(ctx.user.id);
      const enriched = await Promise.all(favorites.map(async (fav) => {
        const place = await getPlaceById(fav.placeId);
        return { ...fav, place };
      }));
      return enriched;
    }),
    add: protectedProcedure.input(z.object({ placeId: z.string() })).mutation(async ({ ctx, input }) => {
      await db.addToFavorites(ctx.user.id, input.placeId);
      return { success: true };
    }),
    remove: protectedProcedure.input(z.object({ placeId: z.string() })).mutation(async ({ ctx, input }) => {
      await db.removeFromFavorites(ctx.user.id, input.placeId);
      return { success: true };
    }),
  }),

  collection: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const collection = await db.getUserCollection(ctx.user.id);
      const enriched = await Promise.all(collection.map(async (item) => {
        const place = await getPlaceById(item.placeId);
        return { ...item, place };
      }));
      return enriched;
    }),
    add: protectedProcedure.input(z.object({ placeId: z.string(), notes: z.string().optional() })).mutation(async ({ ctx, input }) => {
      await db.addToCollection(ctx.user.id, input.placeId, input.notes);
      return { success: true };
    }),
  }),

  groups: router({
    list: protectedProcedure.query(async ({ ctx }) => db.getUserGroups(ctx.user.id)),
    create: protectedProcedure.input(z.object({ name: z.string() })).mutation(async ({ ctx, input }) => db.createSwipeGroup(ctx.user.id, input.name)),
    join: protectedProcedure.input(z.object({ inviteCode: z.string() })).mutation(async ({ ctx, input }) => {
      const group = await db.joinSwipeGroup(ctx.user.id, input.inviteCode);
      if (!group) return { success: false, error: 'Invalid invite code' };
      return { success: true, group };
    }),
  }),

  notifications: router({
    list: protectedProcedure.input(z.object({ limit: z.number().optional() }).optional()).query(async ({ ctx, input }) => db.getUserNotifications(ctx.user.id, input?.limit || 20)),
    markRead: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      await db.markNotificationRead(ctx.user.id, input.id);
      return { success: true };
    }),
  }),

  events: router({
    list: protectedProcedure.input(z.object({ limit: z.number().optional() }).optional()).query(async ({ input }) => {
      const events = await db.getActivePublicEvents(input?.limit || 20);
      const enriched = await Promise.all(events.map(async (event) => {
        const place = await getPlaceById(event.placeId);
        return { ...event, place };
      }));
      return enriched;
    }),
    join: protectedProcedure.input(z.object({ eventId: z.number() })).mutation(async ({ ctx, input }) => db.joinPublicEvent(ctx.user.id, input.eventId)),
  }),
});

export type AppRouter = typeof appRouter;
