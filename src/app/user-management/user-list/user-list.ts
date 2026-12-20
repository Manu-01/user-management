import { CommonModule } from '@angular/common';
import { Component, DestroyRef, OnInit, TemplateRef, ViewChild, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { CatsDataGridComponent, CommonRendererComponent } from 'cats-data-grid';
import { NgbModal, NgbModalModule } from '@ng-bootstrap/ng-bootstrap';
import { UserForm, UserFormMode } from '../user-form/user-form';
import { UserResponse, UserService } from '../user.service';

@Component({
  selector: 'app-user-list',
  standalone: true,
  imports: [CommonModule, FormsModule, CatsDataGridComponent, NgbModalModule],
  templateUrl: './user-list.html',
  styleUrl: './user-list.scss',
})
export class UserList implements OnInit {
  private readonly modalService = inject(NgbModal);
  private readonly userService = inject(UserService);
  private readonly destroyRef = inject(DestroyRef);

  @ViewChild('deleteConfirmModal') deleteConfirmModal!: TemplateRef<unknown>;

  readonly searchOpen = signal(false);
  readonly searchText = signal('');
  readonly userToDelete = signal<UserResponse | null>(null);
  readonly users = signal<UserResponse[]>([]);
  readonly errorMessage = signal<string | null>(null);

  readonly currentPage = signal(0);
  readonly pageSize = signal(20);
  readonly totalRecords = signal(0);
  readonly pageSizeList = [10, 20, 50, 100];

  readonly filteredUsers = computed(() => {
    const query = this.searchText().trim().toLowerCase();
    const list = this.users();
    if (!query) return list;
    return list.filter((user) =>
      Object.values(user).some((value) =>
        value !== null && value !== undefined && String(value).toLowerCase().includes(query),
      ),
    );
  });

  readonly displayCount = computed(() =>
    this.searchText().trim() ? this.filteredUsers().length : this.totalRecords(),
  );

  colDefs = [
    { headerName: 'ID', fieldName: 'id', width: 70 },
    { headerName: 'First Name', fieldName: 'firstName', width: 150 },
    { headerName: 'Last Name', fieldName: 'lastName', width: 150 },
    { headerName: 'Email', fieldName: 'email', width: 240 },
    { headerName: 'Phone', fieldName: 'phone', width: 150 },
    { headerName: 'Age', fieldName: 'age', width: 80 },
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
        onAction: (event: { row: UserResponse; action: { value: string } }) =>
          this.onRowAction(event.row, event.action.value),
      },
    },
  ];

  ngOnInit(): void {
    this.loadUsers(0, 20);
  }

  loadUsers(page = this.currentPage(), size = this.pageSize()): void {
    this.errorMessage.set(null);
    this.userService
      .getAllUsers(page, size)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (response) => {
          this.users.set(response.content ?? []);
          this.totalRecords.set(response.totalElements ?? 0);
          this.currentPage.set(response.number ?? page);
          this.pageSize.set(response.size ?? size);
        },
        error: () => this.errorMessage.set('Failed to load users. Please check that the backend is running.'),
      });
  }

  onPaginationChange(event: { page: number; pageSize: number }): void {
    if (!event) return;
    if (event.page === this.currentPage() && event.pageSize === this.pageSize()) {
      return;
    }
    this.loadUsers(event.page, event.pageSize);
  }

  openAddUser(): void {
    this.openUserModal('add', null);
  }

  onRowAction(user: UserResponse, action: string): void {
    if (action === 'view' || action === 'edit') {
      this.errorMessage.set(null);
      this.userService
        .getUserById(user.id)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (freshUser) => this.openUserModal(action, freshUser),
          error: () => this.errorMessage.set(`Failed to load details for user #${user.id}.`),
        });
      return;
    }

    if (action === 'delete') {
      this.userToDelete.set(user);
      const modalRef = this.modalService.open(this.deleteConfirmModal, { centered: true });
      modalRef.result
        .then((confirmed) => {
          const target = this.userToDelete();
          if (confirmed && target) {
            this.deleteUser(target.id);
          }
        })
        .catch(() => undefined)
        .finally(() => {
          this.userToDelete.set(null);
        });
    }
  }

  private deleteUser(id: number): void {
    this.errorMessage.set(null);
    const shouldStepBack = this.users().length === 1 && this.currentPage() > 0;
    const nextPage = shouldStepBack ? this.currentPage() - 1 : this.currentPage();

    this.userService
      .deleteUser(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => this.loadUsers(nextPage, this.pageSize()),
        error: () => this.errorMessage.set('Failed to delete user. Please try again.'),
      });
  }

  private openUserModal(mode: UserFormMode, user: UserResponse | null): void {
    const modalRef = this.modalService.open(UserForm, { centered: true, size: 'lg' });
    modalRef.componentInstance.mode = mode;
    modalRef.componentInstance.user = user;

    modalRef.result
      .then((savedUser: UserResponse | undefined) => {
        if (!savedUser) return;

        if (mode === 'edit') {
          this.users.update((list) =>
            list.map((item) => (item.id === savedUser.id ? savedUser : item)),
          );
          return;
        }

        this.loadUsers(this.currentPage(), this.pageSize());
      })
      .catch(() => undefined);
  }

  toggleSearch(): void {
    this.searchOpen.update((open) => {
      if (open) {
        this.searchText.set('');
      }
      return !open;
    });
  }
}
