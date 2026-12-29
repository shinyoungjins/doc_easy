
package com.doceasy.backend.organization.service;

import com.doceasy.backend.organization.dto.OrganizationResponse;
import com.doceasy.backend.organization.mapper.OrganizationMapper;

import lombok.RequiredArgsConstructor;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class OrganizationService {

    private final OrganizationMapper organizationMapper;

    @Transactional(readOnly = true)
    public List<OrganizationResponse> getMyOrganizations(
            Long memberId
    ) {

        return organizationMapper.findMyOrganizations(memberId);
    }
}
