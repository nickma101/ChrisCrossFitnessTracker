import { supabase } from './supabase.js'

// Coaching data access. These rely on admin Row-Level Security (migration 0004):
// an admin can read/write any user's profiles, plans and sessions.

const withLabel = (p) => ({ ...p, label: p.username || p.email || 'Unknown user' })

export async function listProfiles() {
  const { data, error } = await supabase.from('profiles').select('id, username, email')
  if (error) throw error
  return (data ?? [])
    .map(withLabel)
    .sort((a, b) => a.label.localeCompare(b.label))
}

export async function getProfile(id) {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, username, email')
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data ? withLabel(data) : null
}

export async function getAthletePlans(userId) {
  const { data, error } = await supabase
    .from('plans')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    exercises: r.exercises ?? [],
    schedule: r.schedule ?? [],
    createdAt: r.created_at,
  }))
}

export async function getAthleteSessions(userId) {
  const { data, error } = await supabase
    .from('sessions')
    .select('*')
    .eq('user_id', userId)
    .order('performed_at', { ascending: false })
  if (error) throw error
  return (data ?? []).map((r) => ({
    id: r.id,
    planId: r.plan_id,
    planName: r.plan_name,
    performedAt: new Date(r.performed_at).getTime(),
    entries: r.entries ?? [],
  }))
}

export async function createPlanForUser(userId, plan) {
  const { data, error } = await supabase
    .from('plans')
    .insert({
      user_id: userId,
      name: plan.name,
      exercises: plan.exercises,
      schedule: plan.schedule ?? [],
    })
    .select()
    .single()
  if (error) throw error
  return data
}
