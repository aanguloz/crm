package com.prototype.crm.repository;

import com.prototype.crm.model.entity.Role;
import io.lettuce.core.dynamic.annotation.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Set;
import java.util.UUID;

public interface RoleRepository extends JpaRepository<Role, UUID> {

    Set<Role> findAllByNameIn(Set<String> names);

    @Query("SELECT r FROM Role r WHERE (:filter IS NULL OR LOWER(r.name) LIKE LOWER(CONCAT('%', :filter, '%')) OR LOWER(r.description) LIKE LOWER(CONCAT('%', :filter, '%')))")
    List<Role> search(@Param("filter") String filter);

}
