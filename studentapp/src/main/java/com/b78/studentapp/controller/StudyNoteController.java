package com.b78.studentapp.controller;

import com.b78.studentapp.entity.Account;
import com.b78.studentapp.entity.StudyNote;
import com.b78.studentapp.repository.AccountRepository;
import com.b78.studentapp.service.StudyNoteService;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.core.io.FileSystemResource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/notes")
@CrossOrigin(origins = "http://localhost:3000")
public class StudyNoteController {
    private final StudyNoteService service;
    private final AccountRepository accounts;

    public StudyNoteController(StudyNoteService service, AccountRepository accounts) {
        this.service = service;
        this.accounts = accounts;
    }

    @GetMapping
    public List<Map<String, Object>> list(java.security.Principal principal) {
        Account account = currentAccount(principal);
        return service.listFor(account).stream().map(this::view).toList();
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Map<String, Object>> upload(
            @RequestParam String title,
            @RequestParam String subject,
            @RequestParam(required = false) String academicLevel,
            @RequestParam(required = false) String targetClass,
            @RequestParam(required = false) String targetSection,
            @RequestParam(required = false) String academicYear,
            @RequestParam(required = false) String course,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Integer semester,
            @RequestParam(required = false) String description,
            @RequestParam MultipartFile file) {
        StudyNote note = service.create(title, subject, academicLevel, targetClass, targetSection,
                academicYear, course, department, semester, description, file);
        return ResponseEntity.status(HttpStatus.CREATED).body(view(note));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, Object> update(
            @PathVariable long id,
            @RequestParam String title,
            @RequestParam String subject,
            @RequestParam(required = false) String academicLevel,
            @RequestParam(required = false) String targetClass,
            @RequestParam(required = false) String targetSection,
            @RequestParam(required = false) String academicYear,
            @RequestParam(required = false) String course,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) Integer semester,
            @RequestParam(required = false) String description,
            @RequestParam(required = false) MultipartFile file) {
        return view(service.update(id, title, subject, academicLevel, targetClass, targetSection,
                academicYear, course, department, semester, description, file));
    }

    @GetMapping("/{id}/download")
    public ResponseEntity<FileSystemResource> download(@PathVariable long id, java.security.Principal principal) {
        Account account = currentAccount(principal);
        StudyNote note = service.get(id);
        if (!service.isVisibleTo(note, account)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Note not found");
        }
        return ResponseEntity.ok()
                .contentType(mediaType(note.getContentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(note.getOriginalName()).build().toString())
                .body(new FileSystemResource(service.file(note)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    private Account currentAccount(java.security.Principal principal) {
        if (principal == null) throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        return accounts.findByEmailIgnoreCase(principal.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
    }

    private MediaType mediaType(String contentType) {
        try { return MediaType.parseMediaType(contentType); }
        catch (RuntimeException ignored) { return MediaType.APPLICATION_OCTET_STREAM; }
    }

    private Map<String, Object> view(StudyNote note) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("id", note.getId());
        data.put("title", note.getTitle());
        data.put("subject", note.getSubject());
        data.put("academicLevel", note.getAcademicLevel());
        data.put("targetClass", note.getTargetClass());
        data.put("targetSection", note.getTargetSection());
        data.put("academicYear", note.getAcademicYear());
        data.put("course", note.getCourse());
        data.put("department", note.getDepartment());
        data.put("semester", note.getSemester());
        data.put("description", note.getDescription() == null ? "" : note.getDescription());
        data.put("fileName", note.getOriginalName());
        data.put("fileType", extension(note.getOriginalName()));
        data.put("size", note.getSize());
        data.put("uploadedAt", note.getUploadedAt().toString());
        return data;
    }

    private String extension(String filename) {
        if (filename == null) return "file";
        int dot = filename.lastIndexOf('.');
        return dot < 0 ? "file" : filename.substring(dot + 1).toUpperCase(java.util.Locale.ROOT);
    }
}
