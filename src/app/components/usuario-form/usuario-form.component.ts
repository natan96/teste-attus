import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import {
  AbstractControl,
  AsyncValidatorFn,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { NgxMaskDirective } from 'ngx-mask';
import { Observable } from 'rxjs';
import { distinctUntilChanged, map } from 'rxjs/operators';

import { Usuario } from '../../models/usuario.model';
import { UsuarioService } from '../../services/usuario.service';
import { cpfValidator, emailValidator, telefoneValidator } from '../../validators/form.validators';

@Component({
  selector: 'app-usuario-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    NgxMaskDirective,
  ],
  templateUrl: './usuario-form.component.html',
  styleUrl: './usuario-form.component.scss',
})
export class UsuarioFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private usuarioService = inject(UsuarioService);
  private dialogRef = inject(MatDialogRef<UsuarioFormComponent>);
  public data = inject<Usuario | null>(MAT_DIALOG_DATA);

  form!: FormGroup;
  isEditMode = signal<boolean>(false);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  telefonePlaceholder = signal<string>('(00) 00000-0000');
  telefoneMask = signal<string>('(00) 00000-0000');
  infoMessage = signal<string>(
    'O usuário receberá uma senha provisória para acesso ao sistema por SMS.',
  );

  tiposTelefone = [
    { value: 'CELULAR', label: 'Celular' },
    { value: 'FIXO', label: 'Fixo' },
  ];

  ngOnInit(): void {
    this.isEditMode.set(!!this.data);
    this.initForm();

    if (this.data) {
      this.form.patchValue(this.data);
    }

    // Inicializa os valores baseado no tipo atual (pode ser CELULAR ou FIXO se editando)
    const tipoInicial = this.form.get('tipoTelefone')?.value || 'CELULAR';
    this.atualizarPlaceholderEMascara(tipoInicial);

    // Listener para mudanças no tipo de telefone (após a inicialização)
    // Usa distinctUntilChanged() para só disparar quando o valor realmente mudar
    this.form
      .get('tipoTelefone')
      ?.valueChanges.pipe(distinctUntilChanged())
      .subscribe((tipo) => {
        this.atualizarCamposTelefone(tipo);
      });
  }

  private atualizarCamposTelefone(tipo: string): void {
    // Limpa o campo de telefone e remove erros de validação
    const telefoneControl = this.form.get('telefone');
    telefoneControl?.setValue('');
    telefoneControl?.markAsUntouched();

    // Atualiza placeholder, máscara e mensagem
    this.atualizarPlaceholderEMascara(tipo);
  }

  private atualizarPlaceholderEMascara(tipo: string): void {
    // Atualiza placeholder, máscara e mensagem
    if (tipo === 'FIXO') {
      this.telefonePlaceholder.set('(00) 0000-0000');
      this.telefoneMask.set('(00) 0000-0000');
      this.infoMessage.set(
        'O usuário receberá uma senha provisória para acesso ao sistema por ligação telefônica.',
      );
    } else {
      this.telefonePlaceholder.set('(00) 00000-0000');
      this.telefoneMask.set('(00) 00000-0000');
      this.infoMessage.set(
        'O usuário receberá uma senha provisória para acesso ao sistema por SMS.',
      );
    }
  }

  private initForm(): void {
    this.form = this.fb.group({
      email: ['', [Validators.required, emailValidator()]],
      nome: ['', [Validators.required, Validators.minLength(3)]],
      cpf: ['', [Validators.required, cpfValidator()], [this.cpfDuplicadoValidator()]],
      telefone: ['', [Validators.required, telefoneValidator()]],
      tipoTelefone: ['CELULAR', Validators.required],
      dataNascimento: [''],
    });
  }

  private cpfDuplicadoValidator(): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      if (!control.value) {
        return new Observable((observer) => {
          observer.next(null);
          observer.complete();
        });
      }

      const usuarioId = this.data?.id;
      return this.usuarioService
        .verificarCpfDuplicado(control.value, usuarioId)
        .pipe(map((duplicado) => (duplicado ? { cpfDuplicado: true } : null)));
    };
  }

  getErrorMessage(controlName: string): string {
    const control = this.form.get(controlName);

    if (!control || !control.errors || !control.touched) {
      return '';
    }

    if (control.errors['required']) {
      return 'Este campo é obrigatório';
    }

    if (control.errors['email']) {
      return 'E-mail inválido';
    }

    if (control.errors['invalidEmail']) {
      return 'Formato de e-mail inválido';
    }

    if (control.errors['minlength']) {
      const minLength = control.errors['minlength'].requiredLength;
      return `Mínimo de ${minLength} caracteres`;
    }

    if (control.errors['invalidCpf']) {
      return 'CPF inválido';
    }

    if (control.errors['invalidTelefone']) {
      return 'Telefone inválido';
    }

    if (control.errors['cpfDuplicado']) {
      return 'CPF já cadastrado no sistema';
    }

    return 'Campo inválido';
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    const formValue = this.form.value;

    if (this.isEditMode()) {
      this.usuarioService.updateUsuario({ id: this.data!.id, ...formValue }).subscribe({
        next: () => {
          this.loading.set(false);
          this.dialogRef.close(true);
        },
        error: (err) => {
          this.loading.set(false);
          this.error.set('Erro ao atualizar usuário. Tente novamente.');
          console.error('Erro ao atualizar usuário:', err);
        },
      });
    } else {
      this.usuarioService.createUsuario(formValue).subscribe({
        next: () => {
          this.loading.set(false);
          this.dialogRef.close(true);
        },
        error: (err) => {
          this.loading.set(false);
          this.error.set('Erro ao criar usuário. Tente novamente.');
          console.error('Erro ao criar usuário:', err);
        },
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}
