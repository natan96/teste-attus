import { TestBed } from '@angular/core/testing';
import { CreateUsuarioDto } from '../models/usuario.model';
import { UsuarioService } from './usuario.service';

describe('UsuarioService', () => {
  let service: UsuarioService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UsuarioService);
  });

  it('deve ser criado', () => {
    expect(service).toBeTruthy();
  });

  it('deve retornar lista de usuários', (done) => {
    service.getUsuarios().subscribe((usuarios) => {
      expect(usuarios.length).toBeGreaterThan(0);
      expect(service.loading$()).toBe(false);
      done();
    });
  });

  it('deve buscar usuário por ID', (done) => {
    service.getUsuarioById('1').subscribe((usuario) => {
      expect(usuario).toBeDefined();
      expect(usuario?.id).toBe('1');
      done();
    });
  });

  it('deve criar novo usuário', (done) => {
    const novoUsuario: CreateUsuarioDto = {
      email: 'teste@test.com',
      nome: 'Teste Usuario',
      cpf: '111.222.333-44',
      telefone: '(51) 99999-8888',
      tipoTelefone: 'CELULAR',
    };

    service.createUsuario(novoUsuario).subscribe((usuarioCriado) => {
      expect(usuarioCriado).toBeDefined();
      expect(usuarioCriado?.nome).toBe(novoUsuario.nome);
      expect(service.usuarios$().length).toBeGreaterThan(3);
      done();
    });
  });

  it('deve atualizar usuário existente', (done) => {
    const usuarioAtualizado = {
      id: '1',
      nome: 'Nome Atualizado',
    };

    service.updateUsuario(usuarioAtualizado).subscribe((resultado) => {
      expect(resultado).toBeDefined();
      expect(resultado?.nome).toBe('Nome Atualizado');
      done();
    });
  });

  it('deve deletar usuário', (done) => {
    const quantidadeInicial = service.usuarios$().length;

    service.deleteUsuario('1').subscribe(() => {
      expect(service.usuarios$().length).toBe(quantidadeInicial - 1);
      done();
    });
  });

  it('deve buscar usuários por nome', (done) => {
    service.searchUsuarios('Giana').subscribe((usuarios) => {
      expect(usuarios.length).toBeGreaterThan(0);
      expect(usuarios[0].nome).toContain('Giana');
      done();
    });
  });

  it('deve retornar lista vazia quando busca não encontra resultados', (done) => {
    service.searchUsuarios('XYZ123').subscribe((usuarios) => {
      expect(usuarios.length).toBe(0);
      done();
    });
  });

  it('deve retornar usuários paginados', (done) => {
    service.getUsuariosPaginados(0, 5).subscribe((response) => {
      expect(response.data.length).toBe(5);
      expect(response.total).toBe(15);
      expect(response.page).toBe(0);
      expect(response.pageSize).toBe(5);
      done();
    });
  });

  it('deve retornar segunda página de usuários', (done) => {
    service.getUsuariosPaginados(1, 5).subscribe((response) => {
      expect(response.data.length).toBe(5);
      expect(response.total).toBe(15);
      expect(response.page).toBe(1);
      expect(response.data[0].id).not.toBe('1'); // Primeira página tem id '1'
      done();
    });
  });

  it('deve retornar usuários paginados filtrados por busca', (done) => {
    service.getUsuariosPaginados(0, 10, 'Giana').subscribe((response) => {
      expect(response.data.length).toBeGreaterThan(0);
      expect(response.data[0].nome).toContain('Giana');
      expect(response.total).toBeLessThan(15); // Total filtrado é menor
      done();
    });
  });

  it('deve verificar CPF duplicado existente', (done) => {
    service.verificarCpfDuplicado('12345678909').subscribe((duplicado) => {
      expect(duplicado).toBe(true);
      done();
    });
  });

  it('deve verificar CPF não duplicado', (done) => {
    service.verificarCpfDuplicado('99999999999').subscribe((duplicado) => {
      expect(duplicado).toBe(false);
      done();
    });
  });

  it('deve permitir CPF do próprio usuário em edição', (done) => {
    service.verificarCpfDuplicado('12345678909', '1').subscribe((duplicado) => {
      expect(duplicado).toBe(false);
      done();
    });
  });

  it('deve verificar CPF duplicado removendo máscara', (done) => {
    service.verificarCpfDuplicado('123.456.789-09').subscribe((duplicado) => {
      expect(duplicado).toBe(true);
      done();
    });
  });
});
