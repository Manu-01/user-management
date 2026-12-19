import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { SharedDataService } from '../../auth/shared-data.service';

interface NavigationItem {
  label: string;
  route: string;
  icon: string;
  children?: NavigationItem[];
}

const featherIcons: Record<string, string> = {
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7"/><path d="M9 22V12h6v10"/><path d="M21 22H3"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
  activity: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
};

@Component({
  selector: 'app-sidebar',
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly sharedData = inject(SharedDataService);

  readonly navigation = signal<NavigationItem[]>([]);
  readonly expandedRoutes = signal<string[]>([]);

  constructor() {
    this.http.get<NavigationItem[]>('/navigation.json').subscribe((items) => {
      this.navigation.set(items);
      this.sharedData.set('sidebar-navigation', items);
      this.syncExpandedWithUrl(this.router.url);
    });

    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => this.syncExpandedWithUrl(event.urlAfterRedirects));
  }

  isExpanded(route: string): boolean {
    return this.expandedRoutes().includes(route);
  }

  toggleMenu(route: string, event?: MouseEvent): void {
    event?.preventDefault();
    event?.stopPropagation();

    this.expandedRoutes.update((current) =>
      current.includes(route) ? current.filter((item) => item !== route) : [...current, route],
    );
  }

  onParentLinkClick(item: NavigationItem): void {
    if (!item.children?.length) return;

    const url = this.router.url;
    if (url === item.route || url.startsWith(`${item.route}/`)) {
      this.toggleMenu(item.route);
    } else if (!this.isExpanded(item.route)) {
      this.expandedRoutes.update((current) => [...current, item.route]);
    }
  }

  private syncExpandedWithUrl(url: string): void {
    const matchedParents = this.navigation()
      .filter((item) => item.children?.length && (url === item.route || url.startsWith(`${item.route}/`)))
      .map((item) => item.route);

    if (!matchedParents.length) return;

    this.expandedRoutes.update((current) => Array.from(new Set([...current, ...matchedParents])));
  }

  iconSvg(icon: string): string {
    return featherIcons[icon] ?? featherIcons['home'];
  }
}
