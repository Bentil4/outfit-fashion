import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { PendingLogin } from './models/auth.model';

const STORAGE_KEY = 'outfit.pending-login';

@Injectable({ providedIn: 'root' })
export class PendingLoginStorage {
  private readonly document = inject(DOCUMENT);
  private memory: PendingLogin | null = null;

  read(): PendingLogin | null {
    return this.readFromSession() ?? this.memory;
  }

  save(pending: PendingLogin): void {
    this.memory = pending;
    this.writeToSession(JSON.stringify(pending));
  }

  clear(): void {
    this.memory = null;
    this.writeToSession(null);
  }

  private readFromSession(): PendingLogin | null {
    try {
      const raw = this.document.defaultView?.sessionStorage.getItem(STORAGE_KEY);
      return raw ? parsePendingLogin(raw) : null;
    } catch {
      return null;
    }
  }

  private writeToSession(value: string | null): void {
    try {
      const storage = this.document.defaultView?.sessionStorage;
      if (value === null) {
        storage?.removeItem(STORAGE_KEY);
      } else {
        storage?.setItem(STORAGE_KEY, value);
      }
    } catch {
      // Blocked storage is expected in private modes: the in-memory copy carries the flow.
    }
  }
}

function parsePendingLogin(raw: string): PendingLogin | null {
  try {
    const value: unknown = JSON.parse(raw);
    return isPendingLogin(value) ? value : null;
  } catch {
    return null;
  }
}

function isPendingLogin(value: unknown): value is PendingLogin {
  const candidate = value as Partial<PendingLogin> | null;
  return typeof candidate?.pendingToken === 'string' && typeof candidate.maskedPhone === 'string';
}
