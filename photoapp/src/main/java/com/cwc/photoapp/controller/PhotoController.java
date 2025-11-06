package com.cwc.photoapp.controller;


import com.cwc.photoapp.service.S3Service;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/photos")
@CrossOrigin(origins = "*") // Allow frontend (React) to call this API
public class PhotoController {

    private final S3Service s3Service;

    /**
     * POST /api/photos/upload
     * Uploads a photo to AWS S3
     */
    @PostMapping("/upload")
    public ResponseEntity<String> uploadPhoto(@RequestParam("file") MultipartFile file) throws IOException {
        String response = s3Service.uploadFile(file);
        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/photos
     * Returns list of photo URLs stored in S3
     */
    @GetMapping
    public ResponseEntity<List<String>> getAllPhotos() {
        return ResponseEntity.ok(s3Service.listFiles());
    }

    /**
     * DELETE /api/photos/{fileName}
     * Deletes a photo from AWS S3
     */
    @DeleteMapping("/{fileName}")
    public ResponseEntity<String> deletePhoto(@PathVariable String fileName) {
        String response = s3Service.deleteFile(fileName);
        return ResponseEntity.ok(response);
    }

    /**
     * GET /api/photos/{fileName}
     * Returns the public URL of a specific photo
     */
    @GetMapping("/{fileName}")
    public ResponseEntity<String> getPhoto(@PathVariable String fileName) {
        String url = s3Service.getPhotoUrl(fileName);
        return ResponseEntity.ok(url);
    }

    /**
     * GET /api/photos/{fileName}/secure
     * Returns a temporary pre-signed URL for private access
     */
    @GetMapping("/{fileName}/secure")
    public ResponseEntity<String> getPhotoSecure(@PathVariable String fileName) {
        String presignedUrl = s3Service.generatePresignedUrl(fileName);
        return ResponseEntity.ok(presignedUrl);
    }



}
