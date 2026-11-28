import { sql, isNeonConfigured } from './neon';
import { Chantier, Observation, ChantierInvitation } from '../types';
import {
  getStoredChantiers,
  saveChantier as saveLocalChantier,
  getStoredObservations,
  saveObservation as saveLocalObservation,
  getStoredInvitations,
  saveInvitation as saveLocalInvitation,
} from './storage';

/**
 * Service de Synchronisation Neon PostgreSQL pour OBSERVA BTP Algérie
 * Utilise @neondatabase/serverless avec fallback local offline
 */

// 1. CHANTIERS
export async function fetchChantiers(): Promise<Chantier[]> {
  if (!isNeonConfigured()) {
    return getStoredChantiers();
  }

  try {
    const chantiersRows = await sql`
      SELECT c.*, 
             COALESCE(json_agg(l.*) FILTER (WHERE l.id IS NOT NULL), '[]') as lots
      FROM chantiers c
      LEFT JOIN lots l ON l.chantier_id = c.id
      GROUP BY c.id
      ORDER BY c.created_at DESC;
    `;

    if (!chantiersRows || chantiersRows.length === 0) {
      return getStoredChantiers();
    }

    return chantiersRows.map((row: any) => ({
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
  } catch (err) {
    console.warn('Neon fetch chantiers error, using local storage:', err);
    return getStoredChantiers();
  }
}

export async function createChantier(chantier: Chantier): Promise<boolean> {
  saveLocalChantier(chantier);

  if (!isNeonConfigured()) {
    return true;
  }

  try {
    await sql`
      INSERT INTO chantiers (
        id, code, invite_code, name, programme_type, wilaya, wilaya_number,
        commune, client_name, moe_name, ctc_bureau, bet_bureau, hse_manager,
        progress_percent, status, start_date, duration_months, cover_image
      ) VALUES (
        ${chantier.id}, ${chantier.code}, ${chantier.inviteCode || chantier.code}, ${chantier.name}, ${chantier.programmeType}, ${chantier.wilaya}, ${chantier.wilayaNumber},
        ${chantier.commune}, ${chantier.clientName}, ${chantier.moeName}, ${chantier.ctcBureau}, ${chantier.betBureau}, ${chantier.hseManager},
        ${chantier.progressPercent}, ${chantier.status}, ${chantier.startDate}, ${chantier.durationMonths}, ${chantier.coverImage}
      ) ON CONFLICT (id) DO NOTHING;
    `;

    if (chantier.lots && chantier.lots.length > 0) {
      for (const l of chantier.lots) {
        await sql`
          INSERT INTO lots (id, chantier_id, code, name, company_name, manager_name, manager_phone, color)
          VALUES (${l.id}, ${chantier.id}, ${l.code}, ${l.name}, ${l.companyName}, ${l.managerName}, ${l.managerPhone}, ${l.color})
          ON CONFLICT (id) DO NOTHING;
        `;
      }
    }

    return true;
  } catch (err) {
    console.error('Neon create chantier error:', err);
    return false;
  }
}

// 2. OBSERVATIONS
export async function fetchObservations(chantierId?: string): Promise<Observation[]> {
  if (!isNeonConfigured()) {
    const local = getStoredObservations();
    return chantierId ? local.filter((o) => o.chantierId === chantierId) : local;
  }

  try {
    const obsRows = chantierId
      ? await sql`
          SELECT o.*,
                 COALESCE(json_agg(DISTINCT p.*) FILTER (WHERE p.id IS NOT NULL), '[]') as photos,
                 COALESCE(json_agg(DISTINCT a.*) FILTER (WHERE a.id IS NOT NULL), '[]') as actions
          FROM observations o
          LEFT JOIN observation_photos p ON p.observation_id = o.id
          LEFT JOIN observation_actions a ON a.observation_id = o.id
          WHERE o.chantier_id = ${chantierId}
          GROUP BY o.id
          ORDER BY o.created_at DESC;
        `
      : await sql`
          SELECT o.*,
                 COALESCE(json_agg(DISTINCT p.*) FILTER (WHERE p.id IS NOT NULL), '[]') as photos,
                 COALESCE(json_agg(DISTINCT a.*) FILTER (WHERE a.id IS NOT NULL), '[]') as actions
          FROM observations o
          LEFT JOIN observation_photos p ON p.observation_id = o.id
          LEFT JOIN observation_actions a ON a.observation_id = o.id
          GROUP BY o.id
          ORDER BY o.created_at DESC;
        `;

    if (!obsRows || obsRows.length === 0) {
      const local = getStoredObservations();
      return chantierId ? local.filter((o) => o.chantierId === chantierId) : local;
    }

    return obsRows.map((row: any) => ({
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
        authorName: p.author,
        caption: p.caption,
        isResolution: !p.is_before_fix,
      })),
      actions: (row.actions || []).map((a: any) => ({
        id: a.id,
        observationId: a.observation_id,
        authorId: a.author_id,
        authorName: a.author_name,
        authorRole: a.author_role,
        authorCompany: a.author_company,
        type: a.type,
        comment: a.comment,
        photoUrl: a.photo_url,
        deadline: a.deadline,
        timestamp: a.timestamp,
      })),
    }));
  } catch (err) {
    console.warn('Neon fetch observations error, using local storage:', err);
    const local = getStoredObservations();
    return chantierId ? local.filter((o) => o.chantierId === chantierId) : local;
  }
}

export async function createObservation(obs: Observation): Promise<boolean> {
  saveLocalObservation(obs);

  if (!isNeonConfigured()) {
    return true;
  }

  try {
    await sql`
      INSERT INTO observations (
        id, code, chantier_id, lot_id, lot_name, lot_code, title, description,
        location_bloc, location_etage, location_zone, location_repere,
        severity, status, created_by_id, created_by_name, created_by_role, created_by_company,
        assigned_lot_company, assigned_contact_name, assigned_phone, deadline_date
      ) VALUES (
        ${obs.id}, ${obs.code}, ${obs.chantierId}, ${obs.lotId}, ${obs.lotName}, ${obs.lotCode}, ${obs.title}, ${obs.description},
        ${obs.location.bloc}, ${obs.location.etage}, ${obs.location.zone}, ${obs.location.repere},
        ${obs.severity}, ${obs.status}, ${obs.createdById}, ${obs.createdByName}, ${obs.createdByRole}, ${obs.createdByCompany},
        ${obs.assignedLotCompany}, ${obs.assignedContactName}, ${obs.assignedPhone}, ${obs.deadlineDate}
      ) ON CONFLICT (id) DO NOTHING;
    `;

    if (obs.photos && obs.photos.length > 0) {
      for (const p of obs.photos) {
        await sql`
          INSERT INTO observation_photos (id, observation_id, url, author, caption, is_before_fix)
          VALUES (${p.id}, ${obs.id}, ${p.url}, ${p.authorName}, ${p.caption}, ${!p.isResolution})
          ON CONFLICT (id) DO NOTHING;
        `;
      }
    }

    return true;
  } catch (err) {
    console.error('Neon create observation error:', err);
    return false;
  }
}

// 3. INVITATIONS
export async function createInvitation(inv: ChantierInvitation): Promise<boolean> {
  saveLocalInvitation(inv);

  if (!isNeonConfigured()) {
    return true;
  }

  try {
    await sql`
      INSERT INTO chantier_invitations (
        id, chantier_id, chantier_name, chantier_code, invite_code, email, name,
        role, role_label, company_name, phone, assigned_lot_id, assigned_lot_name,
        inviter_name, inviter_company, status, token
      ) VALUES (
        ${inv.id}, ${inv.chantierId}, ${inv.chantierName}, ${inv.chantierCode}, ${inv.inviteCode}, ${inv.email}, ${inv.name},
        ${inv.role}, ${inv.roleLabel}, ${inv.companyName}, ${inv.phone}, ${inv.assignedLotId}, ${inv.assignedLotName},
        ${inv.inviterName}, ${inv.inviterCompany}, ${inv.status}, ${inv.token}
      ) ON CONFLICT (id) DO NOTHING;
    `;
    return true;
  } catch (err) {
    console.error('Neon create invitation error:', err);
    return false;
  }
}

// Alias de synchronisation
export const syncChantierToNeon = createChantier;
export const syncObservationToNeon = createObservation;
export const syncInvitationToNeon = createInvitation;
