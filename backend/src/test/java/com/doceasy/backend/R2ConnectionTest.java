package com.doceasy.backend;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;

import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.HeadBucketRequest;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;

@SpringBootTest
class R2ConnectionTest {

    @Autowired
    private S3Client s3Client;

    @Value("${cloudflare.r2.bucket}")
    private String bucket;

    @Test
    void cloudflareR2ConnectionTest() {

        assertDoesNotThrow(() ->
                s3Client.headBucket(
                        HeadBucketRequest.builder()
                                .bucket(bucket)
                                .build()
                )
        );

        System.out.println("================================");
        System.out.println("CLOUDFLARE R2 CONNECTION SUCCESS");
        System.out.println("BUCKET : " + bucket);
        System.out.println("================================");
    }
}
