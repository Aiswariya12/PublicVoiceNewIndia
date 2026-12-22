package com.newindia.media;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.*;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.Set;
import java.util.UUID;

@Service
public class LocalStorageService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(".jpg", ".jpeg", ".png", ".webp", ".gif");

    @Value("${app.upload.dir:uploads}")
    private String uploadDir;

    public record StoredFile(String fileUrl, String fileHash, String sanitizedOriginalName, String contentType, long size) {}

    public StoredFile saveFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Uploaded file is empty");
        }
        String original = file.getOriginalFilename() == null ? "evidence.jpg" : Paths.get(file.getOriginalFilename()).getFileName().toString();
        String lower = original.toLowerCase();
        String ext = lower.contains(".") ? lower.substring(lower.lastIndexOf(".")) : ".jpg";
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new IllegalArgumentException("Only image files (JPG, PNG, WEBP, GIF) are allowed.");
        }

        try {
            Path dirPath = Paths.get(uploadDir).toAbsolutePath().normalize();
            Files.createDirectories(dirPath);

            String storedName = UUID.randomUUID() + ext;
            Path dest = dirPath.resolve(storedName);
            byte[] bytes = file.getBytes();
            Files.write(dest, bytes);

            String hash = sha256(bytes);
            return new StoredFile("/uploads/" + storedName, hash, original, file.getContentType(), file.getSize());
        } catch (IOException e) {
            throw new RuntimeException("Could not store file: " + e.getMessage(), e);
        }
    }

    public Path getUploadPath() {
        return Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    private String sha256(byte[] bytes) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(bytes));
        } catch (Exception e) {
            return UUID.randomUUID().toString();
        }
    }
}
