import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';

const STORAGE_KEY = 'outfit.reset-identifier';

@Injectable({ providedIn: 'root' })
export class ResetIdentifierStorage {
  private readonly document = inject(DOCUMENT);
  private memory = '';

  read(): string {
    return this.readFromSession() ?? this.memory;
  }

  save(identifier: string): void {
    this.memory = identifier;
    this.writeToSession(identifier);
  }

  clear(): void {
    this.memory = '';
    this.writeToSession(null);
  }

  private readFromSession(): string | null {
    try {
      return this.document.defaultView?.sessionStorage.getItem(STORAGE_KEY) ?? null;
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
