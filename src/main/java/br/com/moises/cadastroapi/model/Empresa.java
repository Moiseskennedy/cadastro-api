package br.com.moises.cadastroapi.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "empresa")
public class Empresa {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "razao_social")
    private String razaoSocial;

    @Column(name = "cnpj")
    private String cnpj;

    @Column(name = "email")
    private String email;

    @Enumerated(EnumType.STRING) @Column(name = "regime_tributario")
    private RegimeTributario regimeTributario;

    public Empresa(){}

     public Empresa(Integer id, String razaoSocial, String cnpj, String email, RegimeTributario regimeTributario) {
        this.id = id;
        this.razaoSocial = razaoSocial;
        this.cnpj = cnpj;
        this.email = email;
        this.regimeTributario = regimeTributario;
    }

     public Integer getId() {
         return id;
     }

     public String getRazaoSocial() {
         return razaoSocial;
     }

     public String getCnpj() {
         return cnpj;
     }

     public String getEmail() {
         return email;
     }

     public RegimeTributario getRegimeTributario() {
         return regimeTributario;
     }

     public void setId(Integer id) {
         this.id = id;
     }

     public void setRazaoSocial(String razaoSocial) {
         this.razaoSocial = razaoSocial;
     }

     public void setCnpj(String cnpj) {
        this.cnpj = cnpj;
     }

     public void setEmail(String email) {
         this.email = email;
     }

     public void setRegimeTributario(RegimeTributario regimeTributario) {
         this.regimeTributario = regimeTributario;
     }

    
}
