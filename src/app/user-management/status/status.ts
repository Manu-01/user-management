import { Component } from '@angular/core';
import { CatsDataGridComponent } from 'cats-data-grid';
import { Breadcrumb } from '../../shared/breadcrumb/breadcrumb';

interface StatusRecord {
  id: number;
  name: string;
  description: string;
  usersCount: number;
  state: string;
}

@Component({
  selector: 'app-status',
  standalone: true,
  imports: [CatsDataGridComponent, Breadcrumb],
  templateUrl: './status.html',
  styleUrl: './status.scss',
})
export class Status {
  statuses: StatusRecord[] = [
    { id: 1, name: 'Active', description: 'User account is enabled and can sign in', usersCount: 2, state: 'Enabled' },
    { id: 2, name: 'Inactive', description: 'User account is temporarily disabled', usersCount: 1, state: 'Disabled' },
  ];

  colDefs = [
    { headerName: 'ID', fieldName: 'id', width: 80 },
    { headerName: 'Status Name', fieldName: 'name', width: 200 },
    { headerName: 'Description', fieldName: 'description', width: 360 },
    { headerName: 'Users', fieldName: 'usersCount', width: 110 },
    { headerName: 'State', fieldName: 'state', width: 130 },
  ];
}
