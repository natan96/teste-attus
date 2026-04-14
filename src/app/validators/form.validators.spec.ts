import { FormControl } from '@angular/forms';
import { cpfValidator, emailValidator, telefoneValidator } from './form.validators';

describe('Form Validators', () => {
  describe('emailValidator', () => {
    it('deve retornar null para e-mail válido', () => {
      const control = new FormControl('test@example.com');
      const validator = emailValidator();
      expect(validator(control)).toBeNull();
    });

    it('deve retornar erro para e-mail inválido', () => {
      const control = new FormControl('invalid-email');
      const validator = emailValidator();
      expect(validator(control)).toEqual({ invalidEmail: true });
    });

    it('deve retornar null para campo vazio', () => {
      const control = new FormControl('');
      const validator = emailValidator();
      expect(validator(control)).toBeNull();
    });
  });

  describe('cpfValidator', () => {
    it('deve retornar null para CPF válido', () => {
      const control = new FormControl('123.456.789-09');
      const validator = cpfValidator();
      expect(validator(control)).toBeNull();
    });

    it('deve retornar erro para CPF com todos dígitos iguais', () => {
      const control = new FormControl('111.111.111-11');
      const validator = cpfValidator();
      expect(validator(control)).toEqual({ invalidCpf: true });
    });

    it('deve retornar erro para CPF com tamanho inválido', () => {
      const control = new FormControl('123.456.789');
      const validator = cpfValidator();
      expect(validator(control)).toEqual({ invalidCpf: true });
    });

    it('deve retornar null para campo vazio', () => {
      const control = new FormControl('');
      const validator = cpfValidator();
      expect(validator(control)).toBeNull();
    });

    it('deve validar CPF sem formatação', () => {
      const control = new FormControl('12345678909');
      const validator = cpfValidator();
      expect(validator(control)).toBeNull();
    });
  });

  describe('telefoneValidator', () => {
    it('deve retornar null para telefone celular válido', () => {
      const control = new FormControl('(51) 99999-9999');
      const validator = telefoneValidator();
      expect(validator(control)).toBeNull();
    });

    it('deve retornar null para telefone fixo válido', () => {
      const control = new FormControl('(51) 3333-4444');
      const validator = telefoneValidator();
      expect(validator(control)).toBeNull();
    });

    it('deve retornar erro para telefone com DDD inválido', () => {
      const control = new FormControl('(00) 99999-9999');
      const validator = telefoneValidator();
      expect(validator(control)).toEqual({ invalidTelefone: true });
    });

    it('deve retornar erro para telefone celular sem 9', () => {
      const control = new FormControl('(51) 89999-9999');
      const validator = telefoneValidator();
      expect(validator(control)).toEqual({ invalidTelefone: true });
    });

    it('deve retornar erro para telefone com tamanho inválido', () => {
      const control = new FormControl('(51) 9999-9999');
      const validator = telefoneValidator();
      expect(validator(control)).toEqual({ invalidTelefone: true });
    });

    it('deve retornar null para campo vazio', () => {
      const control = new FormControl('');
      const validator = telefoneValidator();
      expect(validator(control)).toBeNull();
    });
  });
});
