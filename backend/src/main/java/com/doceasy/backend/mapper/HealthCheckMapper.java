package com.doceasy.backend.mapper;

import org.apache.ibatis.annotations.Select;

public interface HealthCheckMapper {

    @Select("SELECT 1")
    Integer selectOne();
}
