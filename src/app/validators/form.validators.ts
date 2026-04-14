import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function emailValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const valid = emailRegex.test(control.value);

    return valid ? null : { invalidEmail: true };
  };
}

export function cpfValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const cpf = control.value.replace(/\D/g, '');

    if (cpf.length !== 11) {
      return { invalidCpf: true };
    }

    // Verifica se todos os dígitos são iguais
    if (/^(\d)\1{10}$/.test(cpf)) {
      return { invalidCpf: true };
    }

    // Validação do primeiro dígito verificador
    let sum = 0;
    for (let i = 0; i < 9; i++) {
      sum += parseInt(cpf.charAt(i)) * (10 - i);
    }
    let remainder = 11 - (sum % 11);
    let digit1 = remainder >= 10 ? 0 : remainder;

    if (digit1 !== parseInt(cpf.charAt(9))) {
      return { invalidCpf: true };
    }

    // Validação do segundo dígito verificador
    sum = 0;
    for (let i = 0; i < 10; i++) {
      sum += parseInt(cpf.charAt(i)) * (11 - i);
    }
    remainder = 11 - (sum % 11);
    let digit2 = remainder >= 10 ? 0 : remainder;

    if (digit2 !== parseInt(cpf.charAt(10))) {
      return { invalidCpf: true };
    }

    return null;
  };
}

export function telefoneValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const telefone = control.value.replace(/\D/g, '');

    // Telefone fixo: 10 dígitos (XX) XXXX-XXXX
    // Celular: 11 dígitos (XX) 9XXXX-XXXX
    if (telefone.length !== 10 && telefone.length !== 11) {
      return { invalidTelefone: true };
    }

    // Verifica se o DDD é válido (11-99)
    const ddd = parseInt(telefone.substring(0, 2));
    if (ddd < 11 || ddd > 99) {
      return { invalidTelefone: true };
    }

    // Se tem 11 dígitos, verifica se o nono dígito é 9 (celular)
    if (telefone.length === 11 && telefone.charAt(2) !== '9') {
      return { invalidTelefone: true };
    }

    // Se tem 10 dígitos, verifica se NÃO começa com 9 (fixo)
    if (telefone.length === 10 && telefone.charAt(2) === '9') {
      return { invalidTelefone: true };
    }

    return null;
  };
}
