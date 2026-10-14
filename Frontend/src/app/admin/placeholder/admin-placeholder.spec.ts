import { TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { AdminPlaceholder } from './admin-placeholder';

describe('AdminPlaceholder', () => {
  it('renders the route heading as the h1', async () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: ActivatedRoute, useValue: { snapshot: { data: { heading: 'Users' } } } },
      ],
    });
    const fixture = TestBed.createComponent(AdminPlaceholder);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).querySelector('h1')?.textContent).toBe('Users');
  });
});
