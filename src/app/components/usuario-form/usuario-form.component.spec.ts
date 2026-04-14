import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { provideNgxMask } from 'ngx-mask';
import { of, throwError } from 'rxjs';

import { Usuario } from '../../models/usuario.model';
import { UsuarioService } from '../../services/usuario.service';
import { UsuarioFormComponent } from './usuario-form.component';

describe('UsuarioFormComponent', () => {
  let component: UsuarioFormComponent;
  let fixture: ComponentFixture<UsuarioFormComponent>;
  let usuarioService: jest.Mocked<UsuarioService>;
  let dialogRef: jest.Mocked<MatDialogRef<UsuarioFormComponent>>;

  const mockUsuario: Usuario = {
    id: '1',
    email: 'test@test.com',
    nome: 'Test User',
    cpf: '12345678909',
    telefone: '51999999999',
    tipoTelefone: 'CELULAR',
  };

  beforeEach(async () => {
    const usuarioServiceMock = {
      createUsuario: jest.fn(),
      updateUsuario: jest.fn(),
      verificarCpfDuplicado: jest.fn().mockReturnValue(of(false)),
    };
    const dialogRefMock = {
      close: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [UsuarioFormComponent, ReactiveFormsModule, NoopAnimationsModule],
      providers: [
        { provide: UsuarioService, useValue: usuarioServiceMock },
        { provide: MatDialogRef, useValue: dialogRefMock },
        { provide: MAT_DIALOG_DATA, useValue: null },
        provideNgxMask(),
      ],
    }).compileComponents();

    usuarioService = TestBed.inject(UsuarioService) as jest.Mocked<UsuarioService>;
    dialogRef = TestBed.inject(MatDialogRef) as jest.Mocked<MatDialogRef<UsuarioFormComponent>>;
    fixture = TestBed.createComponent(UsuarioFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('deve ser criado', () => {
    expect(component).toBeTruthy();
  });

  it('deve inicializar formulário vazio no modo de criação', () => {
    expect(component.isEditMode()).toBe(false);
    expect(component.form.get('email')?.value).toBe('');
  });

  it('deve inicializar formulário com dados no modo de edição', async () => {
    await TestBed.resetTestingModule();

    const usuarioServiceMock = {
      createUsuario: jest.fn(),
      updateUsuario: jest.fn(),
      verificarCpfDuplicado: jest.fn().mockReturnValue(of(false)),
    };
    const dialogRefMock = {
      close: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [UsuarioFormComponent, ReactiveFormsModule, NoopAnimationsModule],
      providers: [
        { provide: UsuarioService, useValue: usuarioServiceMock },
        { provide: MatDialogRef, useValue: dialogRefMock },
        { provide: MAT_DIALOG_DATA, useValue: mockUsuario },
        provideNgxMask(),
      ],
    }).compileComponents();

    const newFixture = TestBed.createComponent(UsuarioFormComponent);
    const newComponent = newFixture.componentInstance;
    newFixture.detectChanges();

    expect(newComponent.isEditMode()).toBe(true);
    expect(newComponent.form.get('email')?.value).toBe('test@test.com');
  });

  it('deve validar email obrigatório', () => {
    const emailControl = component.form.get('email');
    emailControl?.setValue('');
    emailControl?.markAsTouched();

    expect(emailControl?.hasError('required')).toBe(true);
  });

  it('deve validar formato de email', () => {
    const emailControl = component.form.get('email');
    emailControl?.setValue('invalid-email');
    emailControl?.markAsTouched();

    expect(emailControl?.invalid).toBe(true);
  });

  it('deve criar usuário com dados válidos', (done) => {
    usuarioService.createUsuario.mockReturnValue(of(mockUsuario));

    component.form.patchValue({
      email: 'test@test.com',
      nome: 'Test User',
      cpf: '12345678909',
      telefone: '51999999999',
    });

    // Aguarda validação assíncrona do CPF (300ms)
    setTimeout(() => {
      component.onSubmit();
      expect(usuarioService.createUsuario).toHaveBeenCalled();
      expect(dialogRef.close).toHaveBeenCalledWith(true);
      done();
    }, 350);
  });

  it('deve atualizar usuário no modo de edição', async () => {
    await TestBed.resetTestingModule();

    const usuarioServiceMock = {
      createUsuario: jest.fn(),
      updateUsuario: jest.fn().mockReturnValue(of(mockUsuario)),
      verificarCpfDuplicado: jest.fn().mockReturnValue(of(false)),
    };
    const dialogRefMock = {
      close: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [UsuarioFormComponent, ReactiveFormsModule, NoopAnimationsModule],
      providers: [
        { provide: UsuarioService, useValue: usuarioServiceMock },
        { provide: MatDialogRef, useValue: dialogRefMock },
        { provide: MAT_DIALOG_DATA, useValue: mockUsuario },
        provideNgxMask(),
      ],
    }).compileComponents();

    const newFixture = TestBed.createComponent(UsuarioFormComponent);
    const newComponent = newFixture.componentInstance;
    newFixture.detectChanges();

    newComponent.onSubmit();

    expect(usuarioServiceMock.updateUsuario).toHaveBeenCalled();
    expect(dialogRefMock.close).toHaveBeenCalledWith(true);
  });

  it('não deve submeter formulário inválido', () => {
    component.form.patchValue({
      email: '',
      nome: '',
      cpf: '',
      telefone: '',
      tipoTelefone: 'CELULAR',
    });

    component.onSubmit();

    expect(usuarioService.createUsuario).not.toHaveBeenCalled();
    expect(component.form.touched).toBe(true);
  });

  it('deve lidar com erro ao criar usuário', (done) => {
    usuarioService.createUsuario.mockReturnValue(throwError(() => new Error('Erro ao criar')));

    component.form.patchValue({
      email: 'test@test.com',
      nome: 'Test User',
      cpf: '12345678909',
      telefone: '51999999999',
    });

    // Aguarda validação assíncrona do CPF (300ms)
    setTimeout(() => {
      component.onSubmit();

      setTimeout(() => {
        expect(component.error()).toBe('Erro ao criar usuário. Tente novamente.');
        expect(component.loading()).toBe(false);
        done();
      }, 100);
    }, 350);
  });

  it('deve fechar dialog ao cancelar', () => {
    component.onCancel();

    expect(dialogRef.close).toHaveBeenCalledWith(false);
  });

  it('deve validar nome com minLength', () => {
    const nomeControl = component.form.get('nome');
    nomeControl?.setValue('AB');
    nomeControl?.markAsTouched();

    expect(nomeControl?.hasError('minlength')).toBe(true);
    expect(component.getErrorMessage('nome')).toContain('Mínimo de 3 caracteres');
  });

  it('deve validar telefone inválido', () => {
    const telefoneControl = component.form.get('telefone');
    telefoneControl?.setValue('123');
    telefoneControl?.markAsTouched();

    expect(telefoneControl?.hasError('invalidTelefone')).toBe(true);
    expect(component.getErrorMessage('telefone')).toBe('Telefone inválido');
  });

  it('deve validar CPF duplicado', (done) => {
    usuarioService.verificarCpfDuplicado = jest.fn().mockReturnValue(of(true));

    component.form.get('cpf')?.setValue('12345678909');
    component.form.get('cpf')?.markAsTouched();

    setTimeout(() => {
      expect(component.form.get('cpf')?.hasError('cpfDuplicado')).toBe(true);
      expect(component.getErrorMessage('cpf')).toBe('CPF já cadastrado no sistema');
      done();
    }, 400);
  });

  it('não deve validar CPF duplicado para o próprio usuário em edição', async () => {
    await TestBed.resetTestingModule();

    const usuarioServiceMock = {
      createUsuario: jest.fn(),
      updateUsuario: jest.fn(),
      verificarCpfDuplicado: jest.fn().mockReturnValue(of(false)),
    };
    const dialogRefMock = {
      close: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [UsuarioFormComponent, ReactiveFormsModule, NoopAnimationsModule],
      providers: [
        { provide: UsuarioService, useValue: usuarioServiceMock },
        { provide: MatDialogRef, useValue: dialogRefMock },
        { provide: MAT_DIALOG_DATA, useValue: mockUsuario },
        provideNgxMask(),
      ],
    }).compileComponents();

    const newFixture = TestBed.createComponent(UsuarioFormComponent);
    const newComponent = newFixture.componentInstance;
    newFixture.detectChanges();

    setTimeout(() => {
      expect(usuarioServiceMock.verificarCpfDuplicado).toHaveBeenCalledWith(
        '12345678909',
        mockUsuario.id,
      );
    }, 400);
  });

  it('deve lidar com erro ao atualizar usuário', async () => {
    await TestBed.resetTestingModule();

    const usuarioServiceMock = {
      createUsuario: jest.fn(),
      updateUsuario: jest.fn().mockReturnValue(throwError(() => new Error('Erro ao atualizar'))),
      verificarCpfDuplicado: jest.fn().mockReturnValue(of(false)),
    };
    const dialogRefMock = {
      close: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [UsuarioFormComponent, ReactiveFormsModule, NoopAnimationsModule],
      providers: [
        { provide: UsuarioService, useValue: usuarioServiceMock },
        { provide: MatDialogRef, useValue: dialogRefMock },
        { provide: MAT_DIALOG_DATA, useValue: mockUsuario },
        provideNgxMask(),
      ],
    }).compileComponents();

    const newFixture = TestBed.createComponent(UsuarioFormComponent);
    const newComponent = newFixture.componentInstance;
    newFixture.detectChanges();

    newComponent.onSubmit();

    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(newComponent.error()).toBe('Erro ao atualizar usuário. Tente novamente.');
    expect(newComponent.loading()).toBe(false);
  });

  it('deve atualizar campos ao mudar tipo de telefone para FIXO', () => {
    component.form.get('tipoTelefone')?.setValue('FIXO');

    expect(component.telefonePlaceholder()).toBe('(00) 0000-0000');
    expect(component.telefoneMask()).toBe('(00) 0000-0000');
    expect(component.infoMessage()).toContain('ligação telefônica');
  });

  it('deve retornar string vazia para campo sem erros', () => {
    const emailControl = component.form.get('email');
    emailControl?.setValue('test@test.com');

    expect(component.getErrorMessage('email')).toBe('');
  });

  it('deve retornar string vazia para campo não tocado', () => {
    const emailControl = component.form.get('email');
    emailControl?.setValue('');

    expect(component.getErrorMessage('email')).toBe('');
  });

  it('deve limpar campo telefone ao mudar tipo de CELULAR para FIXO', () => {
    const telefoneControl = component.form.get('telefone');
    telefoneControl?.setValue('51999999999');
    telefoneControl?.markAsTouched();

    expect(telefoneControl?.value).toBe('51999999999');
    expect(telefoneControl?.touched).toBe(true);

    component.form.get('tipoTelefone')?.setValue('FIXO');

    expect(telefoneControl?.value).toBe('');
    expect(telefoneControl?.touched).toBe(false);
  });

  it('deve limpar campo telefone ao mudar tipo de FIXO para CELULAR', () => {
    component.form.get('tipoTelefone')?.setValue('FIXO');
    const telefoneControl = component.form.get('telefone');
    telefoneControl?.setValue('5133334444');
    telefoneControl?.markAsTouched();

    expect(telefoneControl?.value).toBe('5133334444');
    expect(telefoneControl?.touched).toBe(true);

    component.form.get('tipoTelefone')?.setValue('CELULAR');

    expect(telefoneControl?.value).toBe('');
    expect(telefoneControl?.touched).toBe(false);
  });
});
