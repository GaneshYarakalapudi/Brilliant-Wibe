package com.b78.studentapp.service;

import com.b78.studentapp.entity.Account;
import com.b78.studentapp.entity.StudyNote;
import com.b78.studentapp.repository.StudyNoteRepository;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class StudyNoteService {
    private static final Set<String> EXTENSIONS = Set.of("pdf", "doc", "docx", "ppt", "pptx");
    private final StudyNoteRepository notes;
    private final Path root;

    public StudyNoteService(StudyNoteRepository notes, @Value("${app.notes.storage:uploads/notes}") String dir) {
        this.notes = notes;
        this.root = Paths.get(dir).toAbsolutePath().normalize();
    }

    public List<StudyNote> listFor(Account student) {
        return notes.findAllByOrderByUploadedAtDesc().stream()
                .filter(note -> isVisibleTo(note, student)).toList();
    }

    public boolean isVisibleTo(StudyNote note, Account student) {
        if ("ADMIN".equalsIgnoreCase(student.getRole())) return true;
        String studentLevel = normalized(student.getAcademicLevel());
        String noteLevel = normalized(note.getAcademicLevel());
        // Existing records predate academic levels and are treated as college records.
        if (studentLevel.isBlank()) studentLevel = "COLLEGE";
        if (noteLevel.isBlank()) noteLevel = "COLLEGE";
        if (!noteLevel.equals("ALL") && !noteLevel.equals(studentLevel)) return false;

        if ("SCHOOL".equals(studentLevel)) {
            return matches(note.getTargetClass(), student.getClassGrade())
                    && matches(note.getTargetSection(), student.getSection())
                    && matches(note.getAcademicYear(), student.getAcademicYear());
        }

        return matches(note.getCourse(), student.getCourse())
                && matches(note.getDepartment(), student.getDepartment())
                && matches(note.getAcademicYear(), student.getAcademicYear())
                && (note.getSemester() == null || note.getSemester() <= 0
                    || student.getSemester() == null || note.getSemester().equals(student.getSemester()));
    }

    private boolean matches(String target, String actual) {
        if (target == null || target.isBlank() || target.equalsIgnoreCase("ALL")) return true;
        return actual != null && target.trim().equalsIgnoreCase(actual.trim());
    }

    public StudyNote create(String title, String subject, String academicLevel, String targetClass,
            String targetSection, String academicYear, String course, String department,
            Integer semester, String description, MultipartFile file) {
        StudyNote note = new StudyNote();
        metadata(note, title, subject, academicLevel, targetClass, targetSection, academicYear,
                course, department, semester, description);
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A note file is required");
        }
        saveFile(note, file);
        return notes.save(note);
    }

    public StudyNote update(long id, String title, String subject, String academicLevel, String targetClass,
            String targetSection, String academicYear, String course, String department,
            Integer semester, String description, MultipartFile file) {
        StudyNote note = get(id);
        metadata(note, title, subject, academicLevel, targetClass, targetSection, academicYear,
                course, department, semester, description);
        String oldStoredName = note.getStoredName();
        boolean replacement = file != null && !file.isEmpty();
        if (replacement) saveFile(note, file);
        StudyNote saved = notes.save(note);
        if (replacement) deleteFile(oldStoredName);
        return saved;
    }

    private void metadata(StudyNote note, String title, String subject, String academicLevel,
            String targetClass, String targetSection, String academicYear, String course,
            String department, Integer semester, String description) {
        String level = normalized(academicLevel);
        if (level.isBlank()) level = "COLLEGE"; // backward-compatible default for older clients
        if (!Set.of("SCHOOL", "COLLEGE").contains(level)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Academic level must be School or College");
        }
        if (title == null || title.isBlank() || subject == null || subject.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Title and subject are required");
        }
        if ("COLLEGE".equals(level) && semester != null && (semester < 1 || semester > 12)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Semester must be from 1 to 12 or left blank for all semesters");
        }
        if ("SCHOOL".equals(level) && (targetClass == null || targetClass.isBlank())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "School notes require a class or ALL classes");
        }
        note.setTitle(title.trim());
        note.setSubject(subject.trim());
        note.setAcademicLevel(level);
        note.setTargetClass(clean(targetClass));
        note.setTargetSection(clean(targetSection));
        note.setAcademicYear(clean(academicYear));
        note.setCourse(clean(course));
        note.setDepartment(department == null || department.isBlank() ? "ALL" : department.trim());
        note.setSemester("COLLEGE".equals(level) ? semester : null);
        note.setDescription(description == null ? "" : description.trim());
    }

    private String normalized(String value) { return value == null ? "" : value.trim().toUpperCase(Locale.ROOT); }
    private String clean(String value) { return value == null || value.isBlank() ? "ALL" : value.trim(); }

    private void saveFile(StudyNote note, MultipartFile file) {
        if (file.getSize() > 15L * 1024 * 1024) {
            throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE, "Maximum note size is 15 MB");
        }
        String original = Paths.get(Objects.requireNonNullElse(file.getOriginalFilename(), ""))
                .getFileName().toString();
        int dot = original.lastIndexOf('.');
        String extension = dot < 0 ? "" : original.substring(dot + 1).toLowerCase(Locale.ROOT);
        if (!EXTENSIONS.contains(extension)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only PDF, DOC, DOCX, PPT and PPTX files are accepted");
        }
        try {
            Files.createDirectories(root);
            String stored = UUID.randomUUID() + "." + extension;
            Files.copy(file.getInputStream(), root.resolve(stored), StandardCopyOption.REPLACE_EXISTING);
            note.setStoredName(stored);
            note.setOriginalName(original);
            note.setContentType(Optional.ofNullable(file.getContentType()).orElse("application/octet-stream"));
            note.setSize(file.getSize());
        } catch (IOException exception) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Unable to store note file");
        }
    }

    public Path file(StudyNote note) {
        Path path = root.resolve(note.getStoredName()).normalize();
        if (!path.startsWith(root) || !Files.exists(path)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "File not found");
        }
        return path;
    }

    public StudyNote get(long id) {
        return notes.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Note not found"));
    }

    public void delete(long id) {
        StudyNote note = get(id);
        deleteFile(note.getStoredName());
        notes.delete(note);
    }

    private void deleteFile(String storedName) {
        try {
            if (storedName != null) Files.deleteIfExists(root.resolve(storedName).normalize());
        } catch (IOException exception) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Unable to delete stored note file");
        }
    }
}
