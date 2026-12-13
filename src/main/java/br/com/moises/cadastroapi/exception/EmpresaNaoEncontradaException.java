package br.com.moises.cadastroapi.exception;

public class EmpresaNaoEncontradaException extends RuntimeException {
    
    public EmpresaNaoEncontradaException(String mensagem) {
        super(mensagem);
    }
}