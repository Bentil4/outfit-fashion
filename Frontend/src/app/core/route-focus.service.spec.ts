import { ErrorHandler } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
} from '@angular/router';
import { Subject } from 'rxjs';
import { RouteFocusService } from './route-focus.service';

describe('RouteFocusService', () => {
  const events = new Subject<unknown>();
  let nextId: number;

  const renderPage = (html: string) => {
    document.body.innerHTML = `<main id="main-content" tabindex="-1">${html}</main>`;
  };
  const end = (url: string, afterRedirects = url) =>
    events.next(new NavigationEnd(++nextId, url, afterRedirects));
  const focusedTag = () => document.activeElement?.tagName;

  beforeEach(() => {
    nextId = 0;
    TestBed.configureTestingModule({ providers: [{ provide: Router, useValue: { events } }] });
    TestBed.inject(RouteFocusService);
    renderPage('<h1>Home</h1>');
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('does not move focus on first load', () => {
    end('/');
    TestBed.tick();
    expect(focusedTag()).toBe('BODY');
  });

  it('moves focus to the h1 with tabindex -1 after a path-changing navigation', () => {
    end('/');
    renderPage('<h1>Admin</h1>');
    end('/admin');
    TestBed.tick();
    const heading = document.querySelector('h1');
    expect(document.activeElement).toBe(heading);
    expect(heading?.getAttribute('tabindex')).toBe('-1');
  });

  it('moves focus on back and forward navigation to a different path', () => {
    end('/');
    end('/admin');
    TestBed.tick();
    document.querySelector('h1')?.blur();
    end('/');
    TestBed.tick();
    expect(focusedTag()).toBe('H1');
  });

  it('ignores a navigation to the same URL', () => {
    end('/admin');
    end('/admin');
    TestBed.tick();
    expect(focusedTag()).toBe('BODY');
  });

  it('ignores query-only and fragment-only changes', () => {
    end('/products');
    end('/products?page=2');
    end('/products?page=2#top');
    TestBed.tick();
    expect(focusedTag()).toBe('BODY');
  });

  it('ignores cancelled and failed navigations and keeps the previous path', () => {
    end('/');
    events.next(new NavigationStart(9, '/admin'));
    events.next(new NavigationCancel(9, '/admin', 'guard'));
    events.next(new NavigationError(10, '/admin', new Error('boom')));
    TestBed.tick();
    expect(focusedTag()).toBe('BODY');
    end('/');
    TestBed.tick();
    expect(focusedTag()).toBe('BODY');
  });

  it('uses the redirected URL to decide whether the path changed', () => {
    end('/old', '/');
    end('/other', '/');
    TestBed.tick();
    expect(focusedTag()).toBe('BODY');
    end('/old2', '/admin');
    TestBed.tick();
    expect(focusedTag()).toBe('H1');
  });

  it('waits for the next render so a late-rendered h1 is found', () => {
    end('/');
    renderPage('');
    end('/admin');
    renderPage('<h1>Admin</h1>');
    TestBed.tick();
    expect(focusedTag()).toBe('H1');
  });

  it('falls back to main and throws in dev mode when no h1 exists', () => {
    end('/');
    renderPage('<p>No heading</p>');
    end('/admin');
    const handleError = vi
      .spyOn(TestBed.inject(ErrorHandler), 'handleError')
      .mockImplementation(() => undefined);
    TestBed.tick();
    expect(handleError).toHaveBeenCalledWith(
      expect.objectContaining({ message: expect.stringContaining('no <h1>') }),
    );
    expect(document.activeElement?.id).toBe('main-content');
  });
});
