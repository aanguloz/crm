package com.prototype.crm.service;

import com.prototype.crm.model.dto.request.RoleReqDTO;
import com.prototype.crm.model.dto.response.RoleRespDTO;

import java.util.List;

public interface RoleService {

    RoleRespDTO addRole(RoleReqDTO roleReqDTO);

    List<RoleRespDTO> searchRole (String filter);

}
