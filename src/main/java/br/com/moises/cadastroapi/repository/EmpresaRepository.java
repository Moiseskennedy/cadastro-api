package br.com.moises.cadastroapi.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import br.com.moises.cadastroapi.model.Empresa;

public interface EmpresaRepository extends JpaRepository<Empresa, Integer> {
    boolean existsByCnpj(String cnpj);
}