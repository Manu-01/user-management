import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Sidebar } from './sidebar/sidebar/sidebar';
import { Loader } from './shared/loader/loader';
import { BreadcrumbItem, BreadcrumbService } from './shared/breadcrumb/breadcrumb.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Sidebar, Loader],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('User management');
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly breadcrumbService = inject(BreadcrumbService);

  constructor() {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(() => this.updateBreadcrumbs());
  }

  private updateBreadcrumbs(): void {
    let route = this.activatedRoute.root;
    while (route.firstChild) {
      route = route.firstChild;
    }

    const breadcrumbs = (route.snapshot.data['breadcrumbs'] ?? []) as BreadcrumbItem[];
    this.breadcrumbService.setBreadcrumbs(breadcrumbs);
  }
}
