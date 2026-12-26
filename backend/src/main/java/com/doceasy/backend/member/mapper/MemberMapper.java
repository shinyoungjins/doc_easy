package com.doceasy.backend.member.mapper;

import com.doceasy.backend.member.dto.MemberLoginInfo;
import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

public interface MemberMapper {

    // 이메일 중복 확인
    @Select("""
        SELECT COUNT(*)
        FROM member
        WHERE email = #{email}
        """)
    int countByEmail(@Param("email") String email);

    // 회원 기본 정보 등록
    @Select("""
        INSERT INTO member (
            email,
            member_name,
            phone
        )
        VALUES (
            #{email},
            #{memberName},
            #{phone}
        )
        RETURNING member_id
        """)
    Long insertMember(
            @Param("email") String email,
            @Param("memberName") String memberName,
            @Param("phone") String phone
    );

    // 로그인 인증 정보 등록
    @Insert("""
        INSERT INTO member_auth (
            member_id,
            provider,
            provider_user_id,
            password_hash
        )
        VALUES (
            #{memberId},
            'LOCAL',
            #{email},
            #{passwordHash}
        )
        """)
    int insertMemberAuth(
            @Param("memberId") Long memberId,
            @Param("email") String email,
            @Param("passwordHash") String passwordHash
    );


    @Select("""
    SELECT
        m.member_id,
        m.email,
        m.member_name,
        m.status,
        a.password_hash
    FROM member m
    JOIN member_auth a
        ON m.member_id = a.member_id
    WHERE m.email = #{email}
      AND a.provider = 'LOCAL'
    """)
    @org.apache.ibatis.annotations.Results({
            @org.apache.ibatis.annotations.Result(
                    property = "memberId",
                    column = "member_id"
            ),
            @org.apache.ibatis.annotations.Result(
                    property = "email",
                    column = "email"
            ),
            @org.apache.ibatis.annotations.Result(
                    property = "memberName",
                    column = "member_name"
            ),
            @org.apache.ibatis.annotations.Result(
                    property = "status",
                    column = "status"
            ),
            @org.apache.ibatis.annotations.Result(
                    property = "passwordHash",
                    column = "password_hash"
            )
    })
    MemberLoginInfo findLoginInfoByEmail(
            @org.apache.ibatis.annotations.Param("email") String email
    );

    // 활성 회원 이메일 조회
    @Select("""
    SELECT email
    FROM public.member
    WHERE member_id = #{memberId}
      AND status = 'ACTIVE'
    """)
    String findActiveEmailByMemberId(
            @Param("memberId") Long memberId
    );

}
