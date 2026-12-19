import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { Breadcrumb } from '../shared/breadcrumb/breadcrumb';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Breadcrumb],
  templateUrl: './user-management.html',
  styleUrl: './user-management.scss',
})
export class UserManagement {}
