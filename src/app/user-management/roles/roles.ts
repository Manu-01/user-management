import { Component } from '@angular/core';
import { CatsDataGridComponent } from 'cats-data-grid';
import { Breadcrumb } from '../../shared/breadcrumb/breadcrumb';

interface RoleRecord {
  id: number;
  name: string;
  description: string;
  usersCount: number;
  status: string;
}

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [CatsDataGridComponent, Breadcrumb],
  templateUrl: './roles.html',
  styleUrl: './roles.scss',
})
export class Roles {
  roles: RoleRecord[] = [
    { id: 1, name: 'Administrator', description: 'Full access to users, roles, and system settings', usersCount: 1, status: 'Active' },
    { id: 2, name: 'Manager', description: 'Manage assigned teams and review user records', usersCount: 1, status: 'Active' },
    { id: 3, name: 'User', description: 'Standard portal access with limited permissions', usersCount: 1, status: 'Active' },
  ];

  colDefs = [
    { headerName: 'ID', fieldName: 'id', width: 80 },
    { headerName: 'Role Name', fieldName: 'name', width: 200 },
    { headerName: 'Description', fieldName: 'description', width: 360 },
    { headerName: 'Users', fieldName: 'usersCount', width: 110 },
    { headerName: 'Status', fieldName: 'status', width: 130 },
  ];
}
