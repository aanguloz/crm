package com.prototype.crm.model.dto.response;

import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@Builder
public class RoleRespDTO {

    UUID id;
    String name;
    String description;

    // Constructor necesario para el mapeo
    public RoleRespDTO(UUID id, String name, String description) {
        this.id = id;
        this.name = name;
        this.description = description;
    }

    // (No olvides agregar Getters y Setters si los necesitas)
    public UUID getId() { return id; }
    public String getName() { return name; }
    public String getDescription() { return description; }

}
