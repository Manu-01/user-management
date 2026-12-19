import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatsDataGridComponent } from 'cats-data-grid';
import { NgbModal, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { UserForm } from './user-form/user-form';
import { Breadcrumb } from '../auth/breadcrumb/breadcrumb';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule, CatsDataGridComponent, NgbModalModule, Breadcrumb],
  templateUrl: './user-management.html',
  styleUrl: './user-management.scss',
})
export class UserManagement {
  searchOpen = false;
  searchText = '';

  users = [
    { id: 1, name: 'Aarav Sharma', email: 'aarav@example.com', role: 'Administrator', status: 'Active' },
    { id: 2, name: 'Mia Wilson', email: 'mia@example.com', role: 'Manager', status: 'Active' },
    { id: 3, name: 'Noah Brown', email: 'noah@example.com', role: 'User', status: 'Inactive' },
  ];

  colDefs = [
    { headerName: 'ID', fieldName: 'id', width: 80 },
    { headerName: 'Name', fieldName: 'name', width: 220 },
    { headerName: 'Email', fieldName: 'email', width: 280 },
    { headerName: 'Role', fieldName: 'role', width: 180 },
    { headerName: 'Status', fieldName: 'status', width: 140 },
  ];

  constructor(private modalService: NgbModal) {}

  openAddUser(): void {
    const modalRef = this.modalService.open(UserForm, { centered: true, size: 'lg' });
    modalRef.result
      .then((user) => {
        if (!user) return;
        this.users = [...this.users, { id: Math.max(...this.users.map((item) => item.id)) + 1, ...user }];
      })
      .catch(() => undefined);
  }

  toggleSearch(): void {
    this.searchOpen = !this.searchOpen;
    if (!this.searchOpen) {
      this.searchText = '';
    }
  }

  get filteredUsers() {
    const query = this.searchText.trim().toLowerCase();
    if (!query) return this.users;
    return this.users.filter((user) =>
      Object.values(user).some((value) => String(value).toLowerCase().includes(query)),
    );
  }
}
