import { CommonModule } from '@angular/common';
import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatsDataGridComponent, CommonRendererComponent } from 'cats-data-grid';
import { NgbModal, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { UserForm, UserFormMode, UserRecord } from '../user-form/user-form';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, FormsModule, CatsDataGridComponent, NgbModalModule],
  templateUrl: './user-list.html',
  styleUrl: './user-list.scss',
})
export class UserList {
  @ViewChild('deleteConfirmModal') deleteConfirmModal!: TemplateRef<unknown>;

  searchOpen = false;
  searchText = '';
  userToDelete: UserRecord | null = null;

  users: UserRecord[] = [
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
    {
      headerName: 'Action',
      fieldName: 'action',
      width: 100,
      filterable: false,
      columnAction: false,
      isAction: true,
      cellRenderer: CommonRendererComponent,
      cellRendererParams: {
        type: 'action-menu',
        subType: 'horizontal',
        actions: [
          { label: 'View', icon: 'eye', value: 'view' },
          { label: 'Edit', icon: 'edit', value: 'edit' },
          { label: 'Delete', icon: 'trash-2', value: 'delete', class: 'text-danger' },
        ],
        onAction: (event: { row: UserRecord; action: { value: string } }) =>
          this.onRowAction(event.row, event.action.value),
      },
    },
  ];

  constructor(private modalService: NgbModal) {}

  openAddUser(): void {
    this.openUserModal('add', null);
  }

  onRowAction(user: UserRecord, action: string): void {
    if (action === 'view') {
      this.openUserModal('view', user);
      return;
    }

    if (action === 'edit') {
      this.openUserModal('edit', user);
      return;
    }

    if (action === 'delete') {
      this.userToDelete = user;
      const modalRef = this.modalService.open(this.deleteConfirmModal, { centered: true });
      modalRef.result
        .then((confirmed) => {
          if (confirmed && this.userToDelete) {
            this.users = this.users.filter((item) => item.id !== this.userToDelete!.id);
          }
        })
        .catch(() => undefined)
        .finally(() => {
          this.userToDelete = null;
        });
    }
  }

  private openUserModal(mode: UserFormMode, user: UserRecord | null): void {
    const modalRef = this.modalService.open(UserForm, { centered: true, size: 'lg' });
    modalRef.componentInstance.mode = mode;
    modalRef.componentInstance.user = user;

    modalRef.result
      .then((formValue: Omit<UserRecord, 'id'> | undefined) => {
        if (!formValue) return;

        if (mode === 'edit' && user) {
          this.users = this.users.map((item) =>
            item.id === user.id ? { ...item, ...formValue } : item,
          );
          return;
        }

        const nextId = Math.max(0, ...this.users.map((item) => item.id)) + 1;
        this.users = [...this.users, { id: nextId, ...formValue }];
      })
      .catch(() => undefined);
  }

  toggleSearch(): void {
    this.searchOpen = !this.searchOpen;
    if (!this.searchOpen) {
      this.searchText = '';
    }
  }

  get filteredUsers(): UserRecord[] {
    const query = this.searchText.trim().toLowerCase();
    if (!query) return this.users;
    return this.users.filter((user) =>
      Object.values(user).some((value) => String(value).toLowerCase().includes(query)),
    );
  }
}
