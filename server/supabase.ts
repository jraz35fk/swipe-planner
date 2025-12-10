import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Place type matching the Supabase schema
export interface Place {
  id: string;
  name: string;
  neighborhood?: string;
  address?: string;
  description?: string;
  primary_layer1?: string;
  primary_layer2?: string;
  tags?: string[];
  latitude?: number;
  longitude?: number;
  image_url?: string;
  google_maps_url?: string;
  rating?: number;
  price_level?: string;
  hours?: string;
  website?: string;
  phone?: string;
}

// Fetch places from Supabase
export async function getPlaces(limit = 50, offset = 0): Promise<Place[]> {
  const { data, error } = await supabase
    .from('places')
    .select('*')
    .range(offset, offset + limit - 1);
  
  if (error) {
    console.error('Error fetching places:', error);
    return [];
  }
  
  return data || [];
}

// Fetch a single place by ID
export async function getPlaceById(id: string): Promise<Place | null> {
  const { data, error } = await supabase
    .from('places')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) {
    console.error('Error fetching place:', error);
    return null;
  }
  
  return data;
}

// Fetch places by category
export async function getPlacesByCategory(category: string, limit = 20): Promise<Place[]> {
  const { data, error } = await supabase
    .from('places')
    .select('*')
    .eq('primary_layer1', category)
    .limit(limit);
  
  if (error) {
    console.error('Error fetching places by category:', error);
    return [];
  }
  
  return data || [];
}

// Get random places for swiping
export async function getRandomPlaces(excludeIds: string[] = [], limit = 10): Promise<Place[]> {
  let query = supabase
    .from('places')
    .select('*')
    .limit(limit);
  
  if (excludeIds.length > 0) {
    query = query.not('id', 'in', `(${excludeIds.join(',')})`);
  }
  
  const { data, error } = await query;
  
  if (error) {
    console.error('Error fetching random places:', error);
    return [];
  }
  
  // Shuffle the results
  return (data || []).sort(() => Math.random() - 0.5);
}

// Test connection
export async function testConnection(): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from('places')
      .select('id')
      .limit(1);
    
    if (error) {
      console.error('Supabase connection test failed:', error);
      return false;
    }
    
    return true;
  } catch (e) {
    console.error('Supabase connection error:', e);
    return false;
  }
}
