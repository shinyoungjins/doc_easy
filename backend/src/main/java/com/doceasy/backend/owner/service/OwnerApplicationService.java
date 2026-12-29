
package com.doceasy.backend.owner.service;

import com.doceasy.backend.owner.dto.OwnerApplicationRequest;
import com.doceasy.backend.owner.dto.OwnerApplicationResponse;
import com.doceasy.backend.owner.mapper.OwnerApplicationMapper;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class OwnerApplicationService {

    private final OwnerApplicationMapper ownerApplicationMapper;

    @Transactional
    public OwnerApplicationResponse apply(
            Long memberId,
            OwnerApplicationRequest request
    ) {

        if (ownerApplicationMapper.countPendingApplication(memberId) > 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "이미 심사 중인 OWNER 신청이 있습니다."
            );
        }

        if (ownerApplicationMapper.countActiveOwner(memberId) > 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "이미 OWNER 권한을 보유하고 있습니다."
            );
        }

        Long applicationId =
                ownerApplicationMapper.insertApplication(
                        memberId,
                        request.organizationName().trim(),
                        request.organizationType(),
                        request.businessNumber(),
                        request.representativeName(),
                        request.contactEmail(),
                        request.applicationReason()
                );

        return new OwnerApplicationResponse(
                applicationId,
                "PENDING",
                "OWNER 신청이 완료되었습니다. 관리자 승인 후 이용할 수 있습니다."
        );
    }
}
