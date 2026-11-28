import { supabase, isSupabaseConfigured } from './supabase';
import { Chantier, Observation, ChantierInvitation, UserProfile } from '../types';
import {
  getStoredChantiers,
  saveChantier as saveLocalChantier,
  getStoredObservations,
  saveObservation as saveLocalObservation,
  getStoredInvitations,
  saveInvitation as saveLocalInvitation,
} from './storage';

/**
 * Service de Synchronisation Supabase pour OBSERVA BTP Algérie
 * Assure la persistance Cloud PostgreSQL avec fallback local offline
 */

// 1. CHANTIERS
export async function fetchChantiers(): Promise<Chantier[]> {
  if (!isSupabaseConfigured()) {
    return getStoredChantiers();
  }

  try {
    const { data, error } = await supabase
      .from('chantiers')
      .select('*, lots (*)')
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      console.warn('Supabase fetch chantiers error or empty, using local cache:', error);
      return getStoredChantiers();
    }

    const mapped: Chantier[] = data.map((row: any) => ({
      id: row.id,
      code: row.code,
      inviteCode: row.invite_code,
      name: row.name,
      programmeType: row.programme_type,
      wilaya: row.wilaya,
      wilayaNumber: row.wilaya_number,
      commune: row.commune,
      clientName: row.client_name,
      moeName: row.moe_name,
      ctcBureau: row.ctc_bureau,
      betBureau: row.bet_bureau,
      hseManager: row.hse_manager,
      progressPercent: row.progress_percent,
      status: row.status,
      activeObservationsCount: row.active_observations_count,
      urgentHseCount: row.urgent_hse_count,
      startDate: row.start_date,
      durationMonths: row.duration_months,
      estimatedEndDate: row.estimated_end_date,
      coverImage: row.cover_image,
      createdAt: row.created_at,
      lots: (row.lots || []).map((l: any) => ({
        id: l.id,
        code: l.code,
        name: l.name,
        companyName: l.company_name,
        managerName: l.manager_name,
        managerPhone: l.manager_phone,
        color: l.color,
        totalObservations: l.total_observations,
        openObservations: l.open_observations,
      })),
    }));

    // Mettre en cache localement pour le mode hors-ligne
    mapped.forEach((c) => saveLocalChantier(c));
    return mapped;
  } catch (err) {
    console.error('Supabase exception:', err);
    return getStoredChantiers();
  }
}

export async function createChantier(chantier: Chantier): Promise<boolean> {
  saveLocalChantier(chantier);

  if (!isSupabaseConfigured()) {
    return true;
  }

  try {
    const { error: chantierError } = await supabase.from('chantiers').insert({
      id: chantier.id,
      code: chantier.code,
      invite_code: chantier.inviteCode || chantier.code,
      name: chantier.name,
      programme_type: chantier.programmeType,
      wilaya: chantier.wilaya,
      wilaya_number: chantier.wilayaNumber,
      commune: chantier.commune,
      client_name: chantier.clientName,
      moe_name: chantier.moeName,
      ctc_bureau: chantier.ctcBureau,
      bet_bureau: chantier.betBureau,
      hse_manager: chantier.hseManager,
      progress_percent: chantier.progressPercent,
      status: chantier.status,
      start_date: chantier.startDate,
      duration_months: chantier.durationMonths,
      cover_image: chantier.coverImage,
    });

    if (chantierError) {
      console.error('Supabase create chantier error:', chantierError);
      return false;
    }

    if (chantier.lots && chantier.lots.length > 0) {
      const lotsRows = chantier.lots.map((l) => ({
        id: l.id,
        chantier_id: chantier.id,
        code: l.code,
        name: l.name,
        company_name: l.companyName,
        manager_name: l.managerName,
        manager_phone: l.managerPhone,
        color: l.color,
      }));
      await supabase.from('lots').insert(lotsRows);
    }

    return true;
  } catch (err) {
    console.error('Supabase exception createChantier:', err);
    return false;
  }
}

// 2. OBSERVATIONS & RÉSERVES
export async function fetchObservations(chantierId?: string): Promise<Observation[]> {
  if (!isSupabaseConfigured()) {
    const local = getStoredObservations();
    return chantierId ? local.filter((o) => o.chantierId === chantierId) : local;
  }

  try {
    let query = supabase.from('observations').select('*, photos:observation_photos(*), actions:observation_actions(*)');
    if (chantierId) {
      query = query.eq('chantier_id', chantierId);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      const local = getStoredObservations();
      return chantierId ? local.filter((o) => o.chantierId === chantierId) : local;
    }

    const mapped: Observation[] = data.map((row: any) => ({
      id: row.id,
      code: row.code,
      chantierId: row.chantier_id,
      lotId: row.lot_id,
      lotName: row.lot_name,
      lotCode: row.lot_code,
      title: row.title,
      description: row.description,
      location: {
        bloc: row.location_bloc,
        etage: row.location_etage,
        zone: row.location_zone,
        repere: row.location_repere,
        planPdfName: row.location_plan_name,
        planPdfUrl: row.location_plan_url,
      },
      severity: row.severity,
      status: row.status,
      createdById: row.created_by_id,
      createdByName: row.created_by_name,
      createdByRole: row.created_by_role,
      createdByCompany: row.created_by_company,
      assignedLotCompany: row.assigned_lot_company,
      assignedContactName: row.assigned_contact_name,
      assignedPhone: row.assigned_phone,
      deadlineDate: row.deadline_date,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      photos: (row.photos || []).map((p: any) => ({
        id: p.id,
        url: p.url,
        timestamp: p.timestamp,
        author: p.author,
        caption: p.caption,
        isBeforeFix: p.is_before_fix,
      })),
      actions: (row.actions || []).map((a: any) => ({
        id: a.id,
        observationId: row.id,
        authorId: a.author_id,
        authorName: a.author_name,
        authorRole: a.author_role,
        authorCompany: a.author_company,
        type: a.type,
        comment: a.comment,
        photoUrl: a.photo_url,
        timestamp: a.timestamp,
      })),
    }));

    mapped.forEach((o) => saveLocalObservation(o));
    return mapped;
  } catch (err) {
    console.error('Supabase exception fetchObservations:', err);
    return getStoredObservations();
  }
}

export async function createObservation(obs: Observation): Promise<boolean> {
  saveLocalObservation(obs);

  if (!isSupabaseConfigured()) {
    return true;
  }

  try {
    const { error: obsError } = await supabase.from('observations').insert({
      id: obs.id,
      code: obs.code,
      chantier_id: obs.chantierId,
      lot_id: obs.lotId,
      lot_name: obs.lotName,
      lot_code: obs.lotCode,
      title: obs.title,
      description: obs.description,
      location_bloc: obs.location.bloc,
      location_etage: obs.location.etage,
      location_zone: obs.location.zone,
      location_repere: obs.location.repere,
      severity: obs.severity,
      status: obs.status,
      created_by_id: obs.createdById,
      created_by_name: obs.createdByName,
      created_by_role: obs.createdByRole,
      created_by_company: obs.createdByCompany,
      assigned_lot_company: obs.assignedLotCompany,
      assigned_contact_name: obs.assignedContactName,
      assigned_phone: obs.assignedPhone,
      deadline_date: obs.deadlineDate,
    });

    if (obsError) {
      console.error('Supabase create observation error:', obsError);
      return false;
    }

    if (obs.photos && obs.photos.length > 0) {
      const photosRows = obs.photos.map((p) => ({
        id: p.id,
        observation_id: obs.id,
        url: p.url,
        author: p.authorName,
        caption: p.caption,
        is_before_fix: !p.isResolution,
      }));
      await supabase.from('observation_photos').insert(photosRows);
    }

    return true;
  } catch (err) {
    console.error('Supabase exception createObservation:', err);
    return false;
  }
}

// 3. INVITATIONS
export async function createInvitation(inv: ChantierInvitation): Promise<boolean> {
  saveLocalInvitation(inv);

  if (!isSupabaseConfigured()) {
    return true;
  }

  try {
    const { error } = await supabase.from('chantier_invitations').insert({
      id: inv.id,
      chantier_id: inv.chantierId,
      chantier_name: inv.chantierName,
      chantier_code: inv.chantierCode,
      invite_code: inv.inviteCode,
      email: inv.email,
      name: inv.name,
      role: inv.role,
      role_label: inv.roleLabel,
      company_name: inv.companyName,
      phone: inv.phone,
      assigned_lot_id: inv.assignedLotId,
      assigned_lot_name: inv.assignedLotName,
      inviter_name: inv.inviterName,
      inviter_company: inv.inviterCompany,
      status: inv.status,
      token: inv.token,
    });

    if (error) {
      console.error('Supabase create invitation error:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Supabase exception createInvitation:', err);
    return false;
  }
}

// Alias d'exportation pour la synchronisation
export const syncChantierToSupabase = createChantier;
export const syncObservationToSupabase = createObservation;
export const syncInvitationToSupabase = createInvitation;

