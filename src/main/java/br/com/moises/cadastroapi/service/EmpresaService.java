package br.com.moises.cadastroapi.service;

import java.util.List;

import org.springframework.stereotype.Service;

import br.com.moises.cadastroapi.exception.CnpjDuplicadoException;
import br.com.moises.cadastroapi.exception.EmpresaNaoEncontradaException;
import br.com.moises.cadastroapi.model.Empresa;
import br.com.moises.cadastroapi.repository.EmpresaRepository;

@Service
public class EmpresaService {

    private final EmpresaRepository empresaRepository;

    public EmpresaService(EmpresaRepository empresaRepository) {
        this.empresaRepository = empresaRepository;
    }

    public Empresa cadastrar(Empresa empresa) {
        if (empresa == null || empresa.getCnpj() == null || empresa.getCnpj().isBlank()){
            throw new IllegalArgumentException("CNPJ está vazio, por favor preencha os dados obrigatorios");
        }

        String cnpjPadronizado = empresa.getCnpj().replaceAll("[./\\\\-]", "").toUpperCase();

        if (!cnpjPadronizado.matches("[A-Z0-9]{12}[0-9]{2}")) {
            throw new IllegalArgumentException("Formato de CNPJ inválido.");
        }

        if (empresaRepository.existsByCnpj(cnpjPadronizado)) {
            throw new CnpjDuplicadoException("Já existe uma empresa cadastrada com este CNPJ.");
        }

        empresa.setCnpj(cnpjPadronizado);
        return empresaRepository.save(empresa);
    }

   public List<Empresa> listarEmpresas(){
    return empresaRepository.findAll();
    }
   
   public Empresa buscarPorId(Integer id) {
    return empresaRepository.findById(id)
            .orElseThrow(() -> new EmpresaNaoEncontradaException("Empresa não encontrada com o ID: " + id));
    }

    public Empresa atualizar(Integer id, Empresa dadosAtualizados) {
        Empresa empresaExistente = buscarPorId(id);

        if(dadosAtualizados == null || dadosAtualizados.getCnpj() == null || dadosAtualizados.getCnpj().isBlank()){
            throw new IllegalArgumentException("CNPJ está vazio, por favor preencha os dados obrigatorios");
        }

        String cnpjPadronizado = dadosAtualizados.getCnpj().replaceAll("[./\\\\-]", "").toUpperCase();

        if (!cnpjPadronizado.matches("[A-Z0-9]{12}[0-9]{2}")) {
            throw new IllegalArgumentException("Formato de CNPJ inválido.");
        }

        boolean cnpjMudou = !empresaExistente.getCnpj().equals(cnpjPadronizado);

        if (cnpjMudou && empresaRepository.existsByCnpj(cnpjPadronizado)){
            throw new CnpjDuplicadoException("Já existe uma empresa cadastrada com este CNPJ.");
        }

        empresaExistente.setRazaoSocial(dadosAtualizados.getRazaoSocial());
        empresaExistente.setCnpj(cnpjPadronizado);
        empresaExistente.setEmail(dadosAtualizados.getEmail());
        empresaExistente.setRegimeTributario(dadosAtualizados.getRegimeTributario());

        return empresaRepository.save(empresaExistente);

    }

    public void deletarPorId(Integer id){
        Empresa empresa = empresaRepository.findById(id).orElseThrow(() -> new EmpresaNaoEncontradaException("Empresa não encontrada"));
        empresaRepository.delete(empresa);
    }
}