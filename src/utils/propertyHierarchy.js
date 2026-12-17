/**
 * Shared helpers for normalizing Property -> Tower/Block -> Floor -> Flat
 * hierarchies returned by `/api/Property/:id/blocks`.
 */

export const normalizeBlockHierarchy = (blocks = []) => {
  if (!Array.isArray(blocks)) return [];
  return blocks.map((blk) => {
    const rawFloors = Array.isArray(blk.floors) ? blk.floors : [];
    const normalizedFloors = rawFloors
      .map((fl) => ({
        id: fl.id ? String(fl.id) : '',
        floorNumber: Number(fl.floorNumber || 1),
        flats: (Array.isArray(fl.flats) ? fl.flats : [])
          .map((ft) => ({
            id: ft.id ? String(ft.id) : '',
            number: String(ft.number || ft.flatNumber || '').trim(),
            floorNumber: Number(fl.floorNumber || ft.floorNumber || 1)
          }))
          .filter((ft) => ft.number)
          .sort((a, b) => a.number.localeCompare(b.number, undefined, { numeric: true }))
      }))
      .sort((a, b) => a.floorNumber - b.floorNumber);

    const floorsCount = Number(blk.floorsCount || blk.totalFloors || normalizedFloors.length || 1);
    const flatsCount = Number(
      blk.flatsCount ||
      normalizedFloors.reduce((sum, fl) => sum + fl.flats.length, 0) ||
      0
    );

    return {
      ...blk,
      id: blk.id ? String(blk.id) : '',
      name: blk.name || blk.blockName || blk.code || 'Tower',
      code: blk.code || blk.prefix || blk.name || 'Tower',
      floorsCount,
      flatsCount,
      floorsList: normalizedFloors,
      unitsPerFloor: normalizedFloors[0]?.flats?.length || Number(blk.unitsPerFloor || 0)
    };
  });
};

export const fetchPropertyBlocksMap = async (apartments, getPropertyBlocks) => {
  if (!Array.isArray(apartments) || apartments.length === 0 || typeof getPropertyBlocks !== 'function') {
    return {};
  }
  const results = await Promise.allSettled(
    apartments.map(async (apt) => ({
      propertyId: String(apt.id || ''),
      blocks: normalizeBlockHierarchy(await getPropertyBlocks(apt.id))
    }))
  );

  const nextMap = {};
  results.forEach((res) => {
    if (res.status === 'fulfilled' && res.value?.propertyId) {
      nextMap[res.value.propertyId] = res.value.blocks;
    }
  });
  return nextMap;
};

export const extractBlockFlats = (block, selectedFloor = 'All') => {
  if (!block) return [];
  const floorsList = Array.isArray(block.floorsList) && block.floorsList.length > 0
    ? block.floorsList
    : normalizeBlockHierarchy([block])[0]?.floorsList || [];

  const targetFloor = selectedFloor === 'All' || !selectedFloor ? null : Number(selectedFloor);
  const flats = [];
  floorsList.forEach((fl) => {
    if (targetFloor !== null && fl.floorNumber !== targetFloor) return;
    (fl.flats || []).forEach((ft) => {
      flats.push({
        id: ft.id,
        flat: ft.number,
        floor: fl.floorNumber,
        isVacant: Boolean(ft.isVacant || ft.status === 'Vacant')
      });
    });
  });
  return flats;
};

/**
 * Aggregates primary flat occupancy (Owners/Tenants) vs household family members
 * so Dashboard and Residence pages display matching resident and occupancy totals.
 */
export const summarizeResidentOccupancy = (residentsList = []) => {
  const list = Array.isArray(residentsList) ? residentsList : [];
  const flatGroups = new Map();
  const familyByFlat = new Map();

  list.forEach((r) => {
    const t = String(r.type || r.residentType || '').trim().toLowerCase();
    const propKey = String(r.propertyId || r.apartment || '').trim().toLowerCase();
    const blkKey = String(r.blockCode || r.tower || '').trim().toLowerCase();
    const flKey = String(r.floor || r.floorNumber || 1);
    const flatKey = String(r.flat || r.flatNumber || '').trim().toLowerCase();
    const key = `${propKey}|${blkKey}|${flKey}|${flatKey}`;

    if (t === 'flat owner' || t === 'owner' || t === 'tenant') {
      if (!flatGroups.has(key)) flatGroups.set(key, []);
      flatGroups.get(key).push({ key, row: r });
    } else if (flatKey) {
      if (!familyByFlat.has(key)) familyByFlat.set(key, []);
      familyByFlat.get(key).push(r);
    }
  });

  const primaryResidents = [];
  let ownersCount = 0;
  let tenantsCount = 0;
  let linkedFamilyCount = 0;

  flatGroups.forEach((group, key) => {
    const tenants = group.filter((item) => String(item.row.type || item.row.residentType || '').trim().toLowerCase() === 'tenant');
    const picked = (tenants.length > 0 ? tenants[0] : group[0]).row;
    const family = familyByFlat.get(key) || [];
    linkedFamilyCount += family.length;
    if (String(picked.type || picked.residentType || '').trim().toLowerCase() === 'tenant') {
      tenantsCount += 1;
    } else {
      ownersCount += 1;
    }
    primaryResidents.push({
      ...picked,
      familyMembersCount: family.length,
      familyMembers: family
    });
  });

  // Include any standalone family rows without a primary allottee match
  let unlinkedFamilyCount = 0;
  familyByFlat.forEach((members, key) => {
    if (!flatGroups.has(key)) {
      unlinkedFamilyCount += members.length;
    }
  });
  const familyCount = linkedFamilyCount + unlinkedFamilyCount;

  return {
    primaryResidents,
    occupiedFlatsCount: primaryResidents.length,
    ownersCount,
    tenantsCount,
    familyCount,
    totalPeopleCount: primaryResidents.length + familyCount
  };
};

const normStr = (v) => String(v || '').trim().toLowerCase();
const digits10 = (v) => {
  const d = String(v || '').replace(/\D/g, '');
  return d.length >= 10 ? d.slice(-10) : d;
};

/**
 * Normalizes a tower/block label or code and extracts any trailing tower index.
 */
export const doesTowerLabelMatch = (candidateA = '', candidateB = '') => {
  const a = normStr(candidateA);
  const b = normStr(candidateB);
  if (!a || !b) return false;
  if (a === b) return true;
  if (a.replace(/[-\s]/g, '') === b.replace(/[-\s]/g, '')) return true;
  const numA = a.match(/(?:tower|block|gt|silv|plat)[-\s]*([a-z0-9]+)$/i)?.[1] || a.match(/(\d+)$/)?.[1];
  const numB = b.match(/(?:tower|block|gt|silv|plat)[-\s]*([a-z0-9]+)$/i)?.[1] || b.match(/(\d+)$/)?.[1];
  if (numA && numB && numA === numB && (a.includes('tower') || a.includes('t1') || a.includes('t2') || a.includes('t3') || b.includes('tower') || b.includes('t1') || b.includes('t2') || b.includes('t3'))) {
    return true;
  }
  return false;
};

/**
 * Resolves the active tower assignments (if any) for the logged-in RWA team member.
 * Empty array means the user has full complex/enclave access without a per-tower lock.
 */
export const resolveAssignedTowersForUser = (currentUser, committeeMembers = []) => {
  if (!currentUser) return [];
  const assignments = [];
  const seen = new Set();

  const pushAssignment = (item) => {
    const blockId = String(item?.blockId || '').trim();
    const blockName = String(item?.blockName || item?.towerName || '').trim();
    if (!blockId && !blockName) return;
    const propertyId = String(item?.propertyId || '').trim();
    const propertyName = String(item?.propertyName || item?.apartmentName || '').trim();
    const key = `${propertyId}|${blockId || normStr(blockName)}`;
    if (seen.has(key)) return;
    seen.add(key);
    assignments.push({ propertyId, propertyName, blockId, blockName });
  };

  if (Array.isArray(currentUser.assignedTowers)) {
    currentUser.assignedTowers.forEach(pushAssignment);
  }
  if (currentUser.blockId || currentUser.blockName) {
    pushAssignment({
      propertyId: currentUser.propertyId,
      propertyName: currentUser.propertyName || currentUser.apartmentName,
      blockId: currentUser.blockId,
      blockName: currentUser.blockName
    });
  }

  const userEmail = normStr(currentUser.email);
  const userPhone = digits10(currentUser.phone || currentUser.username);
  (committeeMembers || []).forEach((cm) => {
    if (normStr(cm.status || 'Active') === 'inactive') return;
    const cmEmail = normStr(cm.email);
    const cmPhone = digits10(cm.phone);
    const isMatch =
      (userEmail && cmEmail && userEmail === cmEmail) ||
      (userPhone && cmPhone && userPhone === cmPhone);
    if (isMatch && (cm.blockId || cm.blockName || cm.assignedBlockId || cm.assignedBlockName)) {
      pushAssignment({
        propertyId: cm.propertyId,
        propertyName: cm.propertyName || cm.apartmentName || cm.tower,
        blockId: cm.assignedBlockId ?? cm.blockId,
        blockName: cm.assignedBlockName ?? cm.blockName
      });
    }
  });

  return assignments;
};

/**
 * Checks whether a block/tower object is accessible to the user's assigned tower scope.
 */
export const isBlockAccessible = (block, propertyId, assignedTowers = []) => {
  if (!Array.isArray(assignedTowers) || assignedTowers.length === 0) return true;
  return assignedTowers.some((a) => {
    const propOk = !a.propertyId || !propertyId || String(a.propertyId) === String(propertyId);
    if (!propOk) return false;
    const idOk = Boolean(a.blockId && block?.id && String(a.blockId) === String(block.id));
    const nameOk =
      doesTowerLabelMatch(block?.name, a.blockName) ||
      doesTowerLabelMatch(block?.code, a.blockName) ||
      doesTowerLabelMatch(block?.prefix, a.blockName);
    return idOk || nameOk;
  });
};

/**
 * Checks whether a domain record (resident, complaint, announcement, etc.) belongs
 * to one of the user's assigned towers when tower-restricted.
 */
export const doesRecordMatchTowerAccess = (record, assignedTowers = [], { allowUnscoped = false } = {}) => {
  if (!Array.isArray(assignedTowers) || assignedTowers.length === 0) return true;
  if (!record) return false;

  const recPropId = String(record.propertyId || '').trim();
  const recApt = normStr(record.apartment || record.propertyName || record.apartmentScope);
  const recBlockId = String(record.blockId || '').trim();
  const recTowerCandidates = [
    record.assignedBlockName,
    record.blockName,
    record.blockCode,
    record.tower
  ].filter(Boolean);

  if (recTowerCandidates.length === 0 && !recBlockId) {
    // Check location / flat tokens cleanly (e.g. "Golden Tower 1", "Tower 2")
    const locText = `${record.location || ''} ${record.flat || ''} ${record.title || ''}`.trim();
    const explicitTower = locText.match(/\b(?:golden\s+)?tower[-\s]*\d+\b/i)?.[0]
      || locText.match(/\bgt[-\s]*(\d+)/i)?.[0];
    if (!explicitTower) {
      return allowUnscoped;
    }
    recTowerCandidates.push(explicitTower);
  }

  return assignedTowers.some((a) => {
    const aPropId = String(a.propertyId || '').trim();
    const aPropName = normStr(a.propertyName);
    const propOk =
      (!aPropId && !aPropName) ||
      (!recPropId && (!recApt || recApt === 'all apartments')) ||
      (aPropId && recPropId && aPropId === recPropId) ||
      (aPropName && recApt && recApt === aPropName);
    if (!propOk) return false;

    if (a.blockId && recBlockId && String(a.blockId) === recBlockId) return true;
    return recTowerCandidates.some((cand) => doesTowerLabelMatch(cand, a.blockName) || doesTowerLabelMatch(cand, a.blockId));
  });
};

/**
 * Shared Services scope filter across Sidebar badge, summary cards, and Services table
 * so badge counts, KPI card totals, and paginated table rows stay strictly synchronized.
 */
export const filterComplaintsByScope = (complaints = [], selectedApartment = '', assignedTowers = []) => {
  const list = Array.isArray(complaints) ? complaints : [];
  const selApt = String(selectedApartment || '').trim().toLowerCase();
  const isTowerRestricted = Array.isArray(assignedTowers) && assignedTowers.length > 0;

  return list.filter((cmp) => {
    const cmpApt = String(cmp?.apartment || '').trim().toLowerCase();
    const matchesApt =
      !selectedApartment ||
      selectedApartment === 'All' ||
      cmp.apartment === selectedApartment ||
      cmpApt.includes('common') ||
      cmpApt.includes('tower') ||
      cmpApt.includes('community') ||
      (selApt.includes('golden') && cmpApt.includes('golden'));

    if (!matchesApt) return false;
    if (isTowerRestricted) {
      return doesRecordMatchTowerAccess(cmp, assignedTowers, { allowUnscoped: true });
    }
    return true;
  });
};

/**
 * Resolves the single assigned apartment complex name for the logged-in RWA member
 * using live committee records first, then user metadata against loaded properties.
 */
export const resolveAssignedApartmentForUser = (currentUser, apartments = [], councilUsers = []) => {
  if (!currentUser) return '';
  const userEmail = normStr(currentUser.email);
  const userPhone = digits10(currentUser.phone || currentUser.username);

  const matchedMember = (councilUsers || []).find((u) => {
    const uEmail = normStr(u.email);
    const uPhone = digits10(u.phone);
    return (userEmail && uEmail && uEmail === userEmail) || (userPhone && uPhone && uPhone === userPhone);
  });
  const memberApt = matchedMember?.tower || matchedMember?.propertyName || '';
  if (memberApt) {
    const found = (apartments || []).find((a) => normStr(a.name) === normStr(memberApt));
    return found?.name || memberApt;
  }

  const userPropId = String(currentUser.propertyId || '').trim();
  const byId = (apartments || []).find((a) => userPropId && String(a.id) === userPropId);
  if (byId?.name) return byId.name;

  const titlePrefix = String(currentUser.title || '').split(' - ')[0].trim();
  const candidates = [titlePrefix, currentUser.propertyName, currentUser.apartmentName].filter(Boolean);
  for (const cand of candidates) {
    const found = (apartments || []).find((a) => normStr(a.name) === normStr(cand));
    if (found?.name) return found.name;
  }
  return '';
};




