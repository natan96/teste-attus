import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';

import { OverlayContainer } from '@angular/cdk/overlay';
import { PaginatedResponse, Usuario } from '../../models/usuario.model';
import { UsuarioService } from '../../services/usuario.service';
import { UsuarioListComponent } from './usuario-list.component';

describe('UsuarioListComponent', () => {
  let component: UsuarioListComponent;
  let fixture: ComponentFixture<UsuarioListComponent>;
  let usuarioService: jest.Mocked<UsuarioService>;
  let overlayContainer: OverlayContainer;

  const mockUsuarios: Usuario[] = [
    {
      id: '1',
      email: 'test@test.com',
      nome: 'Test User',
      cpf: '123.456.789-00',
      telefone: '(51) 99999-9999',
      tipoTelefone: 'CELULAR',
    },
  ];

  beforeEach(async () => {
    const usuarioServiceMock = {
      getUsuariosPaginados: jest.fn(),
      deleteUsuario: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [UsuarioListComponent, ReactiveFormsModule, NoopAnimationsModule],
      providers: [{ provide: UsuarioService, useValue: usuarioServiceMock }],
    }).compileComponents();

    usuarioService = TestBed.inject(UsuarioService) as jest.Mocked<UsuarioService>;
    overlayContainer = TestBed.inject(OverlayContainer);
    fixture = TestBed.createComponent(UsuarioListComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    overlayContainer.ngOnDestroy();
  });

  it('deve ser criado', () => {
    expect(component).toBeTruthy();
  });

  it('deve carregar usuários na inicialização', () => {
    const paginatedResponse: PaginatedResponse<Usuario> = {
      data: mockUsuarios,
      total: 1,
      page: 0,
      pageSize: 10,
    };
    usuarioService.getUsuariosPaginados.mockReturnValue(of(paginatedResponse));

    fixture.detectChanges();

    expect(component.dataSource.data.length).toBe(1);
    expect(component.totalItems()).toBe(1);
    expect(component.loading()).toBe(false);
  });

  it('deve lidar com erros ao carregar usuários', () => {
    usuarioService.getUsuariosPaginados.mockReturnValue(throwError(() => new Error('Erro')));

    fixture.detectChanges();

    expect(component.error()).toBeTruthy();
    expect(component.loading()).toBe(false);
  });

  it('deve realizar busca com debounce', (done) => {
    const paginatedResponse: PaginatedResponse<Usuario> = {
      data: mockUsuarios,
      total: 1,
      page: 0,
      pageSize: 10,
    };
    usuarioService.getUsuariosPaginados.mockReturnValue(of(paginatedResponse));

    fixture.detectChanges();

    component.searchControl.setValue('Test');

    setTimeout(() => {
      // Deve ter sido chamado 2 vezes: uma no ngOnInit (com '') e outra após o debounce (com 'Test')
      expect(usuarioService.getUsuariosPaginados).toHaveBeenCalledTimes(2);
      expect(usuarioService.getUsuariosPaginados).toHaveBeenLastCalledWith(0, 10, 'Test');
      expect(component.currentPage()).toBe(0);
      done();
    }, 350);
  });

  it('deve lidar com erro na busca', (done) => {
    const paginatedResponse: PaginatedResponse<Usuario> = {
      data: mockUsuarios,
      total: 1,
      page: 0,
      pageSize: 10,
    };
    usuarioService.getUsuariosPaginados.mockReturnValue(of(paginatedResponse));

    fixture.detectChanges();

    usuarioService.getUsuariosPaginados.mockReturnValue(throwError(() => new Error('Erro')));
    component.searchControl.setValue('Test');

    setTimeout(() => {
      expect(component.error()).toBe('Erro ao carregar usuários. Tente novamente.');
      done();
    }, 350);
  });

  it('deve buscar todos usuários quando termo de busca for vazio', (done) => {
    const paginatedResponse: PaginatedResponse<Usuario> = {
      data: mockUsuarios,
      total: 1,
      page: 0,
      pageSize: 10,
    };
    usuarioService.getUsuariosPaginados.mockReturnValue(of(paginatedResponse));

    fixture.detectChanges();

    component.searchControl.setValue('Test');

    setTimeout(() => {
      component.searchControl.setValue('');

      setTimeout(() => {
        expect(usuarioService.getUsuariosPaginados).toHaveBeenCalledWith(0, 10, '');
        done();
      }, 350);
    }, 350);
  });

  it('deve atualizar dados ao mudar página', () => {
    const paginatedResponse: PaginatedResponse<Usuario> = {
      data: mockUsuarios,
      total: 30,
      page: 0,
      pageSize: 10,
    };
    usuarioService.getUsuariosPaginados.mockReturnValue(of(paginatedResponse));

    fixture.detectChanges();

    // Simular mudança de página
    component.onPageChange({ pageIndex: 1, pageSize: 10, length: 30 });

    expect(component.currentPage()).toBe(1);
    expect(component.pageSize()).toBe(10);
    expect(usuarioService.getUsuariosPaginados).toHaveBeenCalledWith(1, 10, '');
  });

  it('deve atualizar dados ao mudar itens por página', () => {
    const paginatedResponse: PaginatedResponse<Usuario> = {
      data: mockUsuarios,
      total: 30,
      page: 0,
      pageSize: 10,
    };
    usuarioService.getUsuariosPaginados.mockReturnValue(of(paginatedResponse));

    fixture.detectChanges();

    // Simular mudança de tamanho de página
    component.onPageChange({ pageIndex: 0, pageSize: 20, length: 30 });

    expect(component.currentPage()).toBe(0);
    expect(component.pageSize()).toBe(20);
    expect(usuarioService.getUsuariosPaginados).toHaveBeenCalledWith(0, 20, '');
  });
});
