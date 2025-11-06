package com.cwc.photoapp.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.*;

import java.io.IOException;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.stream.Collectors;

import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;
import software.amazon.awssdk.services.s3.presigner.model.PresignedGetObjectRequest;
import java.time.Duration;

@Service
@RequiredArgsConstructor
public class S3Service {

    private final S3Client s3Client;

    @Value("${aws.s3.bucket-name}")
    private String bucketName;

    @Value("${aws.region}")
    private String region;

    /**
     * Uploads a file to S3 bucket
     */
    public String uploadFile(MultipartFile file) throws IOException {
        String fileName = file.getOriginalFilename();

        PutObjectRequest putRequest = PutObjectRequest.builder()
                .bucket(bucketName)
                .key(fileName)
                .contentType(file.getContentType())
                .build();

        s3Client.putObject(putRequest, software.amazon.awssdk.core.sync.RequestBody.fromBytes(file.getBytes()));

        return "File uploaded successfully: " + fileName;
    }

    /**
     * Lists all photo URLs in the S3 bucket
     */
    public List<String> listFiles() {
        ListObjectsV2Response response = s3Client.listObjectsV2(
                ListObjectsV2Request.builder().bucket(bucketName).build());

        return response.contents().stream()
                .map(S3Object::key)
                .map(key -> String.format("https://%s.s3.%s.amazonaws.com/%s",
                        bucketName, region, URLDecoder.decode(key, StandardCharsets.UTF_8)))
                .collect(Collectors.toList());
    }
    /**
     * Deletes a file from the S3 bucket
     */
    public String deleteFile(String fileName) {
        try {
            DeleteObjectRequest deleteRequest = DeleteObjectRequest.builder()
                    .bucket(bucketName)
                    .key(fileName)
                    .build();

            s3Client.deleteObject(deleteRequest);

            return "File deleted successfully: " + fileName;
        } catch (S3Exception e) {
            return "Error deleting file: " + e.awsErrorDetails().errorMessage();
        }
    }

    /**
     * Option 1: Returns the public URL of a specific photo in the S3 bucket
     */
    public String getPhotoUrl(String fileName) {
        return String.format("https://%s.s3.%s.amazonaws.com/%s",
                bucketName, region, fileName);
    }
    /**
     * OPTION 2 — Private Bucket (Secure Access)
     * If your S3 bucket or objects are private, you can return a pre-signed URL —
     * a temporary, secure link that allows access for a short duration.
     */
    /**
     * Generates a pre-signed URL for a photo (valid for 10 minutes)
     */
    public String generatePresignedUrl(String fileName) {
        S3Presigner presigner = S3Presigner.create();
        GetObjectRequest getObjectRequest = GetObjectRequest.builder()
                .bucket(bucketName)
                .key(fileName)
                .build();

        GetObjectPresignRequest presignRequest = GetObjectPresignRequest.builder()
                .signatureDuration(Duration.ofMinutes(10)) // valid for 10 minutes
                .getObjectRequest(getObjectRequest)
                .build();

        PresignedGetObjectRequest presignedRequest = presigner.presignGetObject(presignRequest);
        presigner.close();

        return presignedRequest.url().toString();
    }

}
