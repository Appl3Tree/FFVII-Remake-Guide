import type {
  GuidePersistedState,
  GuidePreferences,
  SyncConflict,
  SyncStatus,
} from '../types/guide';
import {
  buildSyncConflict,
  createDefaultState,
  hashPersistedState,
  hasMeaningfulProgress,
  isSameProgress,
  mergeStates,
  sanitizePreferences,
} from './storage';

function sameStringSet(a: readonly string[], b: readonly string[]): boolean {
  const setA = new Set(a);
  const setB = new Set(b);
  if (setA.size !== setB.size) return false;
  for (const item of setB) {
    if (!setA.has(item)) return false;
  }
  return true;
}

export function mergePreferencesWithBase(
  localPrefs: GuidePreferences,
  remotePrefs: GuidePreferences,
  basePrefs: GuidePreferences | null,
): GuidePreferences {
  if (!basePrefs) {
    return sanitizePreferences(localPrefs);
  }
  const pick = <T,>(localVal: T, remoteVal: T, baseVal: T): T =>
    localVal === baseVal && remoteVal !== baseVal ? remoteVal : localVal;

  const activeScopes =
    sameStringSet(localPrefs.activeScopes, basePrefs.activeScopes) &&
    !sameStringSet(remotePrefs.activeScopes, basePrefs.activeScopes)
      ? [...remotePrefs.activeScopes]
      : [...localPrefs.activeScopes];

  const reviewedWatchpoints =
    sameStringSet(localPrefs.reviewedWatchpoints, basePrefs.reviewedWatchpoints) &&
    !sameStringSet(remotePrefs.reviewedWatchpoints, basePrefs.reviewedWatchpoints)
      ? [...remotePrefs.reviewedWatchpoints]
      : [...localPrefs.reviewedWatchpoints];

  return sanitizePreferences({
    spoilerSafe: pick(localPrefs.spoilerSafe, remotePrefs.spoilerSafe, basePrefs.spoilerSafe),
    theme: pick(localPrefs.theme, remotePrefs.theme, basePrefs.theme),
    platform: pick(localPrefs.platform, remotePrefs.platform, basePrefs.platform),
    reviewedWatchpoints,
    activeChapter: pick(
      localPrefs.activeChapter,
      remotePrefs.activeChapter,
      basePrefs.activeChapter,
    ),
    routeBookmark: pick(
      localPrefs.routeBookmark,
      remotePrefs.routeBookmark,
      basePrefs.routeBookmark,
    ),
    hideCompleted: pick(
      localPrefs.hideCompleted,
      remotePrefs.hideCompleted,
      basePrefs.hideCompleted,
    ),
    activeScopes,
  });
}

export type ConditionalWriteResult =
  | { status: 'saved'; hash: string }
  | { status: 'conflict'; remoteState: GuidePersistedState; remoteHash: string | null };

export interface SyncMeta {
  lastSyncedCloudHash: string | null;
  lastSyncedBase: GuidePersistedState | null;
}

export interface CloudSyncAdapter {
  readCloud: (uid: string) => Promise<GuidePersistedState | null>;
  writeCloudConditional: (
    uid: string,
    nextState: GuidePersistedState,
    expectedRemoteHash: string | null,
  ) => Promise<ConditionalWriteResult>;
  readLocal: (uid: string | null) => GuidePersistedState;
  hasLocalRecord?: (uid: string | null) => boolean;
  writeLocal: (uid: string | null, state: GuidePersistedState) => boolean;
  clearLocal?: (uid: string | null) => void;
  readSyncMeta?: (uid: string) => SyncMeta | null;
  writeSyncMeta?: (uid: string, meta: SyncMeta) => void;
}

export interface SyncEngineCallbacks {
  onStateChange: (state: GuidePersistedState) => void;
  onStatusChange: (status: SyncStatus) => void;
  onErrorChange: (error: string | null) => void;
  onConflictChange: (conflict: SyncConflict | null) => void;
  onAuthGenerationChange?: (generation: number) => void;
}

export class GuideSyncEngine {
  private static readonly STORAGE_FULL_ERROR =
    'Browser storage is full or unavailable — download a backup to keep your progress safe.';

  private readonly adapter: CloudSyncAdapter;
  private readonly cb: SyncEngineCallbacks;

  private authGen = 0;
  private activeUid: string | null = null;
  private persistUid: string | null = null;
  private latestState: GuidePersistedState;

  private cloudLoaded = false;
  private cloudReady = false;
  private lastSyncedCloudHash: string | null | undefined = undefined;
  private lastSyncedBase: GuidePersistedState | null = null;
  private loadingGen: number | null = null;
  private awaitingDrainGen: number | null = null;
  private writeInFlight = false;
  private writeInFlightGen: number | null = null;
  private writeInFlightUid: string | null = null;
  private drainPending = false;
  private activeDrainToken: symbol | null = null;
  private activeDrainPromise: Promise<void> | null = null;
  private readonly inFlightDrainsByUid = new Map<
    string,
    { token: symbol; promise: Promise<void> }
  >();
  private activeConflict: SyncConflict | null = null;
  private activeConflictBase: GuidePersistedState | null = null;
  private activeConflictReason: 'initial-load' | 'concurrent-write' | null = null;
  private conflictOwnerGen = 0;
  private pendingGuestMigration = false;
  private pendingHasUidCache = false;
  private pendingEmptyCloudDoc = false;
  private dirtyBeforeCloudLoad = false;
  private localStorageError = false;

  constructor(
    initialGuestState: GuidePersistedState,
    adapter: CloudSyncAdapter,
    cb: SyncEngineCallbacks,
  ) {
    this.latestState = initialGuestState;
    this.adapter = adapter;
    this.cb = cb;
  }

  public getPersistUid(): string | null {
    return this.persistUid;
  }

  public getActiveUid(): string | null {
    return this.activeUid;
  }

  public getAuthGeneration(): number {
    return this.authGen;
  }

  public getConflictReason(): 'initial-load' | 'concurrent-write' | null {
    return this.activeConflictReason;
  }

  public canImportBackup(generation: number): boolean {
    return (
      generation === this.authGen &&
      this.loadingGen === null &&
      this.awaitingDrainGen === null &&
      !this.activeConflict
    );
  }

  public isCloudReady(): boolean {
    return this.cloudLoaded && this.cloudReady && !this.activeConflict;
  }

  public hasLocalDataToPreserve(): boolean {
    return (
      this.persistUid === null ||
      this.cloudLoaded ||
      this.pendingHasUidCache ||
      this.dirtyBeforeCloudLoad
    );
  }

  public isCleanlySynced(): boolean {
    if (
      !this.isCloudReady() ||
      (this.writeInFlight && this.writeInFlightGen === this.authGen)
    ) {
      return false;
    }
    const currentHash = hashPersistedState(this.latestState);
    if (currentHash === this.lastSyncedCloudHash) return true;
    return (
      this.pendingEmptyCloudDoc &&
      this.lastSyncedBase !== null &&
      currentHash === hashPersistedState(this.lastSyncedBase)
    );
  }

  private clearActiveConflict(): void {
    this.activeConflict = null;
    this.activeConflictBase = null;
    this.activeConflictReason = null;
  }

  private persistLocal(uid: string | null, state: GuidePersistedState): boolean {
    const ok = this.adapter.writeLocal(uid, state);
    this.localStorageError = !ok;
    if (!ok) {
      this.cb.onErrorChange(GuideSyncEngine.STORAGE_FULL_ERROR);
    }
    return ok;
  }

  private persistSyncMeta(uid: string): void {
    if (this.persistUid !== uid || this.lastSyncedCloudHash === undefined) return;
    this.adapter.writeSyncMeta?.(uid, {
      lastSyncedCloudHash: this.lastSyncedCloudHash,
      lastSyncedBase: this.lastSyncedBase,
    });
  }

  private finishGuestMigration(): void {
    if (!this.pendingGuestMigration) return;
    this.pendingGuestMigration = false;
    if (this.adapter.clearLocal) {
      this.adapter.clearLocal(null);
    } else {
      this.adapter.writeLocal(null, createDefaultState());
    }
  }

  public setLocalState(next: GuidePersistedState, persist = true): boolean {
    this.latestState = next;
    if (this.activeUid !== null && !this.cloudLoaded) {
      this.dirtyBeforeCloudLoad = true;
    }
    if (!persist) return true;
    return this.persistLocal(this.persistUid, next);
  }

  public applyExternalSyncMeta(uid: string, meta: SyncMeta): void {
    if (this.activeUid !== uid || this.persistUid !== uid || !this.cloudLoaded) return;
    const resolvesConflict =
      meta.lastSyncedCloudHash !== null &&
      hashPersistedState(this.latestState) === meta.lastSyncedCloudHash;
    if (this.activeConflict && !resolvesConflict) return;

    this.lastSyncedCloudHash = meta.lastSyncedCloudHash;
    this.lastSyncedBase = meta.lastSyncedBase;
    if (meta.lastSyncedCloudHash !== null) {
      this.pendingEmptyCloudDoc = false;
    }
    if (this.activeConflict && resolvesConflict) {
      this.clearActiveConflict();
      this.cb.onConflictChange(null);
      this.cloudReady = true;
      this.cb.onStatusChange('saved');
    }
  }

  public applyExternalStorageState(external: GuidePersistedState): void {
    this.latestState = external;
    const externalHash = hashPersistedState(external);
    if (
      this.activeUid !== null &&
      this.persistUid === this.activeUid &&
      this.cloudLoaded
    ) {
      const meta = this.adapter.readSyncMeta?.(this.activeUid);
      if (meta) {
        const resolvesConflict =
          meta.lastSyncedCloudHash !== null &&
          externalHash === meta.lastSyncedCloudHash;
        if (!this.activeConflict || resolvesConflict) {
          this.lastSyncedCloudHash = meta.lastSyncedCloudHash;
          this.lastSyncedBase = meta.lastSyncedBase;
          if (meta.lastSyncedCloudHash !== null) {
            this.pendingEmptyCloudDoc = false;
          }
        }
      }
    }
    if (
      this.activeConflict &&
      this.activeUid !== null &&
      this.persistUid === this.activeUid &&
      this.lastSyncedCloudHash !== null &&
      externalHash === this.lastSyncedCloudHash
    ) {
      this.clearActiveConflict();
      this.cb.onConflictChange(null);
      this.cloudReady = true;
      this.cb.onStatusChange('saved');
    }
  }

  public dispose(): void {
    this.authGen += 1;
    this.activeUid = null;
    this.persistUid = null;
    this.loadingGen = null;
    this.awaitingDrainGen = null;
    this.cloudLoaded = false;
    this.cloudReady = false;
    this.clearActiveConflict();
    this.dirtyBeforeCloudLoad = false;
    this.localStorageError = false;
    this.drainPending = false;
  }

  public async handleAuthChange(nextUid: string | null): Promise<void> {
    const gen = ++this.authGen;
    this.cb.onAuthGenerationChange?.(gen);
    const prevUid = this.activeUid;
    this.activeUid = nextUid;
    this.loadingGen = null;
    this.awaitingDrainGen = null;
    this.clearActiveConflict();
    this.pendingEmptyCloudDoc = false;
    this.dirtyBeforeCloudLoad = false;
    this.localStorageError = false;
    this.drainPending = false;
    this.cb.onConflictChange(null);
    this.cb.onErrorChange(null);

    if (!nextUid) {
      this.cloudLoaded = false;
      this.cloudReady = false;
      this.lastSyncedCloudHash = undefined;
      this.lastSyncedBase = null;
      this.pendingGuestMigration = false;
      this.pendingHasUidCache = false;
      this.persistUid = null;
      const guestState = this.adapter.readLocal(null);
      this.latestState = guestState;
      this.cb.onStateChange(guestState);
      this.cb.onStatusChange('local-only');
      return;
    }

    const guestSnapshot =
      prevUid === null ? this.latestState : createDefaultState();
    const uidCachedState = this.adapter.readLocal(nextUid);
    const hasUidProgress = hasMeaningfulProgress(uidCachedState);
    const hasUidRecord = this.adapter.hasLocalRecord
      ? this.adapter.hasLocalRecord(nextUid)
      : hasUidProgress;
    const guestHas = hasMeaningfulProgress(guestSnapshot);

    const isGuestMigration =
      prevUid === null && !hasUidRecord && !hasUidProgress && guestHas;
    const localCandidate =
      hasUidProgress || hasUidRecord ? uidCachedState : guestSnapshot;

    this.pendingHasUidCache = hasUidProgress || hasUidRecord;
    this.pendingGuestMigration = isGuestMigration;
    this.persistUid = isGuestMigration ? null : nextUid;
    this.latestState = localCandidate;
    this.cb.onStateChange(localCandidate);

    this.cloudLoaded = false;
    this.cloudReady = false;
    this.lastSyncedCloudHash = undefined;
    this.lastSyncedBase = null;

    const priorSameUidDrain =
      this.writeInFlightUid === nextUid
        ? this.activeDrainPromise
        : (this.inFlightDrainsByUid.get(nextUid)?.promise ?? null);
    if (priorSameUidDrain) {
      this.awaitingDrainGen = gen;
      this.cb.onStatusChange('loading-cloud');
      try {
        await priorSameUidDrain.catch(() => {});
      } finally {
        if (this.awaitingDrainGen === gen) {
          this.awaitingDrainGen = null;
        }
      }
      if (gen !== this.authGen || this.activeUid !== nextUid) return;
    }

    await this.loadCloud(nextUid, gen);
  }

  private formatSyncError(err: unknown, fallback: string): string {
    if (typeof err === 'object' && err !== null && 'code' in err) {
      const code = String(err.code ?? '');
      switch (code) {
        case 'permission-denied':
          return 'Could not sync your save right now. Try signing in again or downloading a backup.';
        case 'unauthenticated':
          return 'Your session expired. Sign in again to resume cloud sync.';
        case 'unavailable':
        case 'deadline-exceeded':
          return 'Cloud sync is temporarily unavailable. Check your connection and retry.';
        case 'resource-exhausted':
          return 'Cloud sync is temporarily busy. Your progress is still saved on this device.';
        case 'aborted':
        case 'failed-precondition':
          return 'Your save was updated on another device. Click Try again to sync.';
        default:
          return fallback;
      }
    }
    return fallback;
  }

  private async loadCloud(uid: string, gen: number): Promise<void> {
    if (this.loadingGen === gen) return;
    this.loadingGen = gen;
    this.cb.onStatusChange('loading-cloud');
    if (!this.localStorageError) this.cb.onErrorChange(null);

    try {
      const cloudState = await this.adapter.readCloud(uid);
      if (gen !== this.authGen || this.activeUid !== uid) return;

      this.cloudLoaded = true;
      const localNow = this.latestState;
      const localHas = hasMeaningfulProgress(localNow);
      const wasDirty = this.dirtyBeforeCloudLoad;

      if (!cloudState) {
        this.lastSyncedCloudHash = null;
        this.lastSyncedBase = null;
        this.pendingEmptyCloudDoc = true;
        this.dirtyBeforeCloudLoad = false;

        if (localHas && this.pendingGuestMigration) {
          this.raiseConflict(
            buildSyncConflict(localNow, createDefaultState()),
            null,
            'initial-load',
            gen,
          );
          return;
        }

        this.persistUid = uid;
        const persisted = this.persistLocal(uid, localNow);
        if (persisted) {
          this.finishGuestMigration();
        }
        this.cloudReady = true;

        if (localHas || this.pendingHasUidCache || wasDirty) {
          this.persistSyncMeta(uid);
          await this.drainCloudWrites(uid, gen);
        } else {
          this.lastSyncedBase = localNow;
          this.persistSyncMeta(uid);
          this.cb.onStatusChange('saved');
        }
        return;
      }

      const cloudHash = hashPersistedState(cloudState);
      const cloudHas = hasMeaningfulProgress(cloudState);
      const persistedMeta =
        this.pendingHasUidCache && this.persistUid === uid
          ? (this.adapter.readSyncMeta?.(uid) ?? null)
          : null;
      const preservedBase = persistedMeta?.lastSyncedBase ?? null;
      const hadSyncedProgress =
        preservedBase !== null && hasMeaningfulProgress(preservedBase);

      this.lastSyncedCloudHash = cloudHash;
      this.lastSyncedBase = preservedBase ?? cloudState;
      this.pendingEmptyCloudDoc = false;
      this.dirtyBeforeCloudLoad = false;

      if (!localHas && cloudHas && !wasDirty && !hadSyncedProgress) {
        this.adoptCloudState(uid, cloudState, cloudHash);
        return;
      }

      if (isSameProgress(localNow, cloudState)) {
        const localHash = hashPersistedState(localNow);
        const unchangedSinceLastSync =
          Boolean(persistedMeta?.lastSyncedCloudHash) &&
          localHash === persistedMeta?.lastSyncedCloudHash;
        if (
          localHash === cloudHash ||
          (!this.pendingHasUidCache && !wasDirty) ||
          unchangedSinceLastSync
        ) {
          this.adoptCloudState(uid, cloudState, cloudHash);
          return;
        }
        const mergedState: GuidePersistedState = {
          ...localNow,
          preferences: mergePreferencesWithBase(
            localNow.preferences,
            cloudState.preferences,
            preservedBase?.preferences ?? null,
          ),
        };
        if (hashPersistedState(mergedState) === cloudHash) {
          this.adoptCloudState(uid, cloudState, cloudHash);
          return;
        }
        this.persistUid = uid;
        this.latestState = mergedState;
        const persisted = this.persistLocal(uid, mergedState);
        if (persisted) {
          this.finishGuestMigration();
        }
        this.lastSyncedBase = cloudState;
        this.persistSyncMeta(uid);
        this.cb.onStateChange(mergedState);
        this.cloudReady = true;
        await this.drainCloudWrites(uid, gen);
        return;
      }

      this.raiseConflict(
        buildSyncConflict(localNow, cloudState),
        preservedBase,
        'initial-load',
        gen,
      );
    } catch (err) {
      if (gen !== this.authGen || this.activeUid !== uid) return;
      this.cloudLoaded = false;
      this.cloudReady = false;
      this.cb.onStatusChange('error');
      this.cb.onErrorChange(
        this.formatSyncError(
          err,
          'Could not reach cloud sync right now — your progress is still saved on this device.',
        ),
      );
    } finally {
      if (this.loadingGen === gen) {
        this.loadingGen = null;
      }
    }
  }

  private adoptCloudState(
    uid: string,
    cloudState: GuidePersistedState,
    cloudHash: string,
  ): void {
    this.persistUid = uid;
    this.pendingEmptyCloudDoc = false;
    this.lastSyncedCloudHash = cloudHash;
    this.lastSyncedBase = cloudState;
    this.cloudReady = true;
    this.latestState = cloudState;
    const persisted = this.persistLocal(uid, cloudState);
    if (persisted) {
      this.finishGuestMigration();
    }
    this.persistSyncMeta(uid);
    this.cb.onStateChange(cloudState);
    this.cb.onStatusChange('saved');
  }

  private raiseConflict(
    conflict: SyncConflict,
    base: GuidePersistedState | null,
    reason: 'initial-load' | 'concurrent-write',
    gen: number,
  ): void {
    this.cloudReady = false;
    this.conflictOwnerGen = gen;
    this.activeConflict = conflict;
    this.activeConflictBase = base;
    this.activeConflictReason = reason;
    this.cb.onConflictChange(conflict);
    this.cb.onStatusChange('conflict');
  }

  public async drainCloudWrites(
    uid = this.activeUid,
    gen = this.authGen,
  ): Promise<void> {
    if (!uid || gen !== this.authGen || this.activeUid !== uid) return;
    if (!this.cloudLoaded || !this.cloudReady || this.activeConflict) return;
    if (
      this.writeInFlight &&
      this.activeDrainPromise &&
      this.writeInFlightGen === gen &&
      this.writeInFlightUid === uid
    ) {
      this.drainPending = true;
      return this.activeDrainPromise;
    }

    const token = Symbol('drain');

    const runDrain = async (initialUid: string, initialGen: number): Promise<void> => {
      const loopUid = initialUid;
      const loopGen = initialGen;
      try {
        while (
          loopGen === this.authGen &&
          this.activeUid === loopUid &&
          this.cloudLoaded &&
          this.cloudReady &&
          !this.activeConflict
        ) {
          this.drainPending = false;
          let errored = false;
          let prefReconcileAttempts = 0;

          while (
            loopGen === this.authGen &&
            this.activeUid === loopUid &&
            this.cloudLoaded &&
            this.cloudReady &&
            !this.activeConflict
          ) {
            const snapshot = this.latestState;
            const hash = hashPersistedState(snapshot);
            if (
              hash === this.lastSyncedCloudHash ||
              (this.pendingEmptyCloudDoc &&
                this.lastSyncedBase &&
                hash === hashPersistedState(this.lastSyncedBase))
            ) {
              this.cb.onStatusChange('saved');
              break;
            }

            this.cb.onStatusChange('saving');
            if (!this.localStorageError) this.cb.onErrorChange(null);

            try {
              const expectedHash = this.lastSyncedCloudHash ?? null;
              const result = await this.adapter.writeCloudConditional(
                loopUid,
                snapshot,
                expectedHash,
              );
              if (loopGen !== this.authGen || this.activeUid !== loopUid) break;

              if (result.status === 'conflict') {
                if (hashPersistedState(this.latestState) === result.remoteHash) {
                  this.lastSyncedCloudHash = result.remoteHash;
                  this.lastSyncedBase = result.remoteState;
                  this.pendingEmptyCloudDoc = result.remoteHash === null;
                  this.persistSyncMeta(loopUid);
                  this.cb.onStatusChange('saved');
                  break;
                }
                if (
                  result.remoteHash !== null &&
                  isSameProgress(this.latestState, result.remoteState) &&
                  prefReconcileAttempts < 2
                ) {
                  prefReconcileAttempts += 1;
                  const mergedState: GuidePersistedState = {
                    ...this.latestState,
                    preferences: mergePreferencesWithBase(
                      this.latestState.preferences,
                      result.remoteState.preferences,
                      this.lastSyncedBase?.preferences ?? null,
                    ),
                  };
                  this.lastSyncedCloudHash = result.remoteHash;
                  this.lastSyncedBase = result.remoteState;
                  this.pendingEmptyCloudDoc = false;
                  if (hashPersistedState(mergedState) !== hashPersistedState(this.latestState)) {
                    this.latestState = mergedState;
                    this.persistLocal(this.persistUid, mergedState);
                    this.cb.onStateChange(mergedState);
                  }
                  this.persistSyncMeta(loopUid);
                  continue;
                }

                this.lastSyncedCloudHash = result.remoteHash;
                this.pendingEmptyCloudDoc = result.remoteHash === null;
                const conflict = buildSyncConflict(this.latestState, result.remoteState);
                this.raiseConflict(conflict, this.lastSyncedBase, 'concurrent-write', loopGen);
                break;
              }

              this.lastSyncedCloudHash = result.hash;
              this.lastSyncedBase = snapshot;
              this.pendingEmptyCloudDoc = false;
              this.persistSyncMeta(loopUid);
              if (hashPersistedState(this.latestState) === result.hash) {
                this.cb.onStatusChange('saved');
                break;
              }
            } catch (err) {
              if (loopGen !== this.authGen || this.activeUid !== loopUid) break;
              errored = true;
              this.cb.onStatusChange('error');
              this.cb.onErrorChange(
                this.formatSyncError(
                  err,
                  'Could not save your progress to the cloud right now — your progress is still saved on this device.',
                ),
              );
              break;
            }
          }

          if (
            errored ||
            !this.drainPending ||
            loopGen !== this.authGen ||
            this.activeUid !== loopUid
          ) {
            break;
          }
          const currentHash = hashPersistedState(this.latestState);
          const matchesEmptyBase =
            this.pendingEmptyCloudDoc &&
            this.lastSyncedBase !== null &&
            currentHash === hashPersistedState(this.lastSyncedBase);
          if (
            !this.cloudLoaded ||
            !this.cloudReady ||
            this.activeConflict ||
            currentHash === this.lastSyncedCloudHash ||
            matchesEmptyBase
          ) {
            break;
          }
        }
      } finally {
        if (this.activeDrainToken === token) {
          this.writeInFlight = false;
          this.writeInFlightGen = null;
          this.writeInFlightUid = null;
          this.activeDrainToken = null;
          this.activeDrainPromise = null;
        }
        if (this.inFlightDrainsByUid.get(initialUid)?.token === token) {
          this.inFlightDrainsByUid.delete(initialUid);
        }
      }
    };

    this.writeInFlight = true;
    this.writeInFlightGen = gen;
    this.writeInFlightUid = uid;
    this.activeDrainToken = token;
    this.drainPending = false;
    const promise = runDrain(uid, gen);
    if (this.activeDrainToken === token) {
      this.activeDrainPromise = promise;
      this.inFlightDrainsByUid.set(uid, { token, promise });
    }
    return promise;
  }

  public async retrySync(): Promise<void> {
    const uid = this.activeUid;
    if (!uid) return;
    if (this.activeConflict) return;

    const gen = this.authGen;
    if (!this.cloudLoaded) {
      await this.loadCloud(uid, gen);
      return;
    }

    if (!this.cloudReady) return;
    await this.drainCloudWrites(uid, gen);
  }

  public async resolveConflict(
    choice: 'local' | 'cloud' | 'merge',
  ): Promise<void> {
    const uid = this.activeUid;
    const conflict = this.activeConflict;
    if (!conflict || !uid) return;
    if (this.conflictOwnerGen !== this.authGen) {
      this.clearActiveConflict();
      this.cb.onConflictChange(null);
      return;
    }

    const gen = this.authGen;
    const currentLocal = this.latestState;
    const conflictBase = this.activeConflictBase;
    const chosen =
      choice === 'local'
        ? currentLocal
        : choice === 'cloud'
          ? conflict.cloudState
          : mergeStates(currentLocal, conflict.cloudState, conflictBase);
    const wasEmptyCloudDoc =
      this.pendingEmptyCloudDoc && this.lastSyncedCloudHash === null;

    this.clearActiveConflict();
    this.cb.onConflictChange(null);
    this.persistUid = uid;
    this.latestState = chosen;
    const persisted = this.persistLocal(uid, chosen);
    if (persisted || choice === 'cloud') {
      this.finishGuestMigration();
    }
    this.cb.onStateChange(chosen);
    this.cloudReady = true;

    if (choice === 'cloud') {
      this.lastSyncedCloudHash = wasEmptyCloudDoc
        ? null
        : hashPersistedState(chosen);
      this.lastSyncedBase = chosen;
      this.persistSyncMeta(uid);
      this.cb.onStatusChange('saved');
      return;
    }

    if (!wasEmptyCloudDoc) {
      this.lastSyncedBase = conflict.cloudState;
    }
    this.persistSyncMeta(uid);
    await this.drainCloudWrites(uid, gen);
  }
}
