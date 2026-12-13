package br.com.moises.cadastroapi.exception;

public class CnpjDuplicadoException extends RuntimeException {
    
    public CnpjDuplicadoException(String mensagem) {
        super(mensagem);
    }
}