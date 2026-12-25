package com.b78.studentapp.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.b78.studentapp.entity.Account;
import com.b78.studentapp.entity.StudyNote;
import com.b78.studentapp.repository.StudyNoteRepository;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;

class StudyNoteServiceTest {
    @TempDir Path storage;
    private StudyNoteRepository repository;
    private StudyNoteService service;

    @BeforeEach
    void setUp() {
        repository = mock(StudyNoteRepository.class);
        service = new StudyNoteService(repository, storage.toString());
    }

    @Test
    void legacyCollegeStudentWithoutYearCanSeeMatchingDepartmentNoteAtSemesterThree() {
        Account student = new Account();
        student.setRole("STUDENT");
        student.setDepartment("IT");
        StudyNote oldNote = note(null, null, null, "IT", 3, null, null);
        when(repository.findAllByOrderByUploadedAtDesc()).thenReturn(List.of(oldNote));

        assertEquals(List.of(oldNote), service.listFor(student));
    }

    @Test
    void schoolStudentOnlySeesMatchingClassSectionAndAcademicYear() {
        Account student = new Account();
        student.setRole("STUDENT");
        student.setAcademicLevel("SCHOOL");
        student.setClassGrade("10");
        student.setSection("A");
        student.setAcademicYear("2026-2027");
        StudyNote matching = note("SCHOOL", "10", "A", "ALL", null, "2026-2027", null);
        StudyNote otherClass = note("SCHOOL", "9", "A", "ALL", null, "2026-2027", null);
        StudyNote otherYear = note("SCHOOL", "10", "A", "ALL", null, "2025-2026", null);
        when(repository.findAllByOrderByUploadedAtDesc()).thenReturn(List.of(matching, otherClass, otherYear));

        assertEquals(List.of(matching), service.listFor(student));
    }

    @Test
    void collegeStudentOnlySeesMatchingCourseDepartmentSemesterAndYear() {
        Account student = new Account();
        student.setRole("STUDENT");
        student.setAcademicLevel("COLLEGE");
        student.setCourse("BSc Computer Science");
        student.setDepartment("IT");
        student.setSemester(1);
        student.setAcademicYear("2026-2027");
        StudyNote matching = note("COLLEGE", null, null, "IT", 1, "2026-2027", "BSc Computer Science");
        StudyNote wrongSemester = note("COLLEGE", null, null, "IT", 2, "2026-2027", "BSc Computer Science");
        StudyNote wrongCourse = note("COLLEGE", null, null, "IT", 1, "2026-2027", "BCom");
        when(repository.findAllByOrderByUploadedAtDesc()).thenReturn(List.of(matching, wrongSemester, wrongCourse));

        assertEquals(List.of(matching), service.listFor(student));
    }

    @Test
    void uploadPersistsMetadataAndFileCanBeResolvedForDownload() throws Exception {
        when(repository.save(any(StudyNote.class))).thenAnswer(invocation -> invocation.getArgument(0));
        var upload = new MockMultipartFile("file", "chapter.pdf", "application/pdf", "pdf bytes".getBytes());

        StudyNote saved = service.create("Chapter 1", "Math", "SCHOOL", "10", "ALL",
                "2026-2027", null, "ALL", null, "Notes", upload);

        assertEquals("SCHOOL", saved.getAcademicLevel());
        assertEquals("10", saved.getTargetClass());
        assertTrue(Files.exists(service.file(saved)));
        assertEquals((long) "pdf bytes".getBytes().length, Files.size(service.file(saved)));
    }

    @Test
    void replacingAFileKeepsTheNewFileAndRemovesTheOldOne() throws Exception {
        StudyNote existing = note("SCHOOL", "10", "ALL", "ALL", null, "2026-2027", null);
        existing.setTitle("Old title");
        existing.setSubject("Math");
        existing.setStoredName("old.pdf");
        existing.setOriginalName("old.pdf");
        Path oldFile = storage.resolve("old.pdf");
        Files.writeString(oldFile, "old bytes");
        when(repository.findById(1L)).thenReturn(java.util.Optional.of(existing));
        when(repository.save(any(StudyNote.class))).thenAnswer(invocation -> invocation.getArgument(0));

        StudyNote updated = service.update(1L, "New title", "Math", "SCHOOL", "10", "ALL",
                "2026-2027", null, "ALL", null, "Updated", new MockMultipartFile("file", "new.pdf", "application/pdf", "new bytes".getBytes()));

        assertFalse(Files.exists(oldFile));
        assertEquals("New title", updated.getTitle());
        assertTrue(Files.exists(service.file(updated)));
    }

    @Test
    void deletingANoteRemovesItsFileAndDatabaseRow() throws Exception {
        StudyNote existing = note("SCHOOL", "10", "ALL", "ALL", null, "2026-2027", null);
        existing.setStoredName("delete.pdf");
        Path oldFile = storage.resolve("delete.pdf");
        Files.writeString(oldFile, "old bytes");
        when(repository.findById(2L)).thenReturn(java.util.Optional.of(existing));

        service.delete(2L);

        assertFalse(Files.exists(oldFile));
        verify(repository).delete(existing);
    }

    private StudyNote note(String level, String targetClass, String section, String department,
            Integer semester, String academicYear, String course) {
        StudyNote note = new StudyNote();
        note.setAcademicLevel(level);
        note.setTargetClass(targetClass);
        note.setTargetSection(section);
        note.setDepartment(department);
        note.setSemester(semester);
        note.setAcademicYear(academicYear);
        note.setCourse(course);
        return note;
    }
}
