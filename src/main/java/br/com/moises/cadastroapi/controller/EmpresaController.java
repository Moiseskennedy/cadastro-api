package br.com.moises.cadastroapi.controller;

import java.util.List;

import org.springframework.http.HttpStatus;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.moises.cadastroapi.exception.CnpjDuplicadoException;
import br.com.moises.cadastroapi.exception.EmpresaNaoEncontradaException;
import br.com.moises.cadastroapi.model.Empresa;
import br.com.moises.cadastroapi.service.EmpresaService;

@RestController
@RequestMapping("/api/empresas")
public class EmpresaController {

    private final EmpresaService empresaService;

    public EmpresaController(EmpresaService empresaService) {
        this.empresaService = empresaService;
    }

   @PostMapping
    public ResponseEntity<?> criarEmpresa(@RequestBody Empresa empresa) {
        try {

            Empresa empresaSalva = empresaService.cadastrar(empresa);
            return ResponseEntity.status(HttpStatus.CREATED).body(empresaSalva);

        } catch (CnpjDuplicadoException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());

        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());

        }
    }

    @GetMapping
    public ResponseEntity<List<Empresa>> listarEmpresa(){
        List<Empresa> empresas = empresaService.listarEmpresas();
        return ResponseEntity.ok(empresas); 
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<?> buscarPorId(@PathVariable Integer id) {
        try {

            Empresa empresa = empresaService.buscarPorId(id);
            return ResponseEntity.ok(empresa);

        } catch (EmpresaNaoEncontradaException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> atualizarEmpresa(@PathVariable Integer id, @RequestBody Empresa empresa){
        try {
            Empresa empresaAtualizada = empresaService.atualizar(id, empresa);
            return ResponseEntity.ok(empresaAtualizada);
        
        } catch (EmpresaNaoEncontradaException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());

        } catch (CnpjDuplicadoException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(e.getMessage());

        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletarEmpresa(@PathVariable Integer id) {
        try {
            empresaService.deletarPorId(id);
            return ResponseEntity.noContent().build();
        
        } catch (EmpresaNaoEncontradaException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

}