import { CommonModule } from '@angular/common';
import { Component, DestroyRef, Injectable, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import {
  MatPaginatorIntl,
  MatPaginatorModule,
  PageEvent
} from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import { of } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged } from 'rxjs/operators';

import { Usuario } from '../../models/usuario.model';
import { UsuarioService } from '../../services/usuario.service';
import { UsuarioFormComponent } from '../usuario-form/usuario-form.component';

@Injectable()
class PaginatorPtBr extends MatPaginatorIntl {
  override itemsPerPageLabel = 'Itens por página:';
  override nextPageLabel = 'Próxima página';
  override previousPageLabel = 'Página anterior';
  override firstPageLabel = 'Primeira página';
  override lastPageLabel = 'Última página';

  override getRangeLabel = (page: number, pageSize: number, length: number) => {
    if (length === 0 || pageSize === 0) {
      return `0 de ${length}`;
    }
    length = Math.max(length, 0);
    const startIndex = page * pageSize;
    const endIndex =
      startIndex < length ? Math.min(startIndex + pageSize, length) : startIndex + pageSize;
    return `${startIndex + 1} - ${endIndex} de ${length}`;
  };
}

@Component({
  selector: 'app-usuario-list',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatTableModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    MatDialogModule,
  ],
  providers: [{ provide: MatPaginatorIntl, useClass: PaginatorPtBr }],
  templateUrl: './usuario-list.component.html',
  styleUrl: './usuario-list.component.scss',
})
export class UsuarioListComponent implements OnInit {
  private usuarioService = inject(UsuarioService);
  private dialog = inject(MatDialog);
  private destroyRef = inject(DestroyRef);

  dataSource = new MatTableDataSource<Usuario>([]);
  displayedColumns: string[] = ['icon', 'nome', 'email', 'actions'];
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  searchControl = new FormControl('');

  totalItems = signal<number>(0);
  currentPage = signal<number>(0);
  pageSize = signal<number>(10);

  ngOnInit(): void {
    this.loadUsuarios();
    this.setupSearch();
  }

  onPageChange(event: PageEvent): void {
    this.currentPage.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
    this.loadUsuarios();
  }

  loadUsuarios(): void {
    this.loading.set(true);
    const searchTerm = this.searchControl.value || '';

    this.usuarioService
      .getUsuariosPaginados(this.currentPage(), this.pageSize(), searchTerm)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((_err) => {
          this.error.set('Erro ao carregar usuários. Tente novamente.');
          this.loading.set(false);
          return of({ data: [], total: 0, page: 0, pageSize: 10 });
        }),
      )
      .subscribe((response) => {
        this.dataSource.data = response.data;
        this.totalItems.set(response.total);
        this.loading.set(false);
      });
  }

  private setupSearch(): void {
    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        // Resetar para primeira página ao buscar
        this.currentPage.set(0);
        this.loadUsuarios();
      });
  }

  openCreateDialog(): void {
    const dialogRef = this.dialog.open(UsuarioFormComponent, {
      width: '800px',
      maxWidth: '90vw',
      data: null,
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        if (result) {
          this.loadUsuarios();
        }
      });
  }

  openEditDialog(usuario: Usuario): void {
    const dialogRef = this.dialog.open(UsuarioFormComponent, {
      width: '800px',
      maxWidth: '90vw',
      data: usuario,
    });

    dialogRef
      .afterClosed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((result) => {
        if (result) {
          this.loadUsuarios();
        }
      });
  }
}
