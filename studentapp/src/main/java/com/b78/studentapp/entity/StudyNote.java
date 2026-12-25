package com.b78.studentapp.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "study_notes")
public class StudyNote {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false) private String title;
    @Column(nullable = false) private String subject;
    @Column(nullable = false) private String department;
    private Integer semester;
    @Column(length = 1000) private String description;
    @Column(nullable = false) private String storedName;
    @Column(nullable = false) private String originalName;
    @Column(nullable = false) private String contentType;
    @Column(nullable = false) private Long size;
    @Column(nullable = false) private Instant uploadedAt = Instant.now();

    @Column(name = "academic_level", length = 20) private String academicLevel;
    @Column(name = "target_class", length = 20) private String targetClass;
    @Column(name = "target_section", length = 20) private String targetSection;
    @Column(name = "academic_year", length = 30) private String academicYear;
    @Column(length = 160) private String course;

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public void setTitle(String v) { title = v; }
    public String getSubject() { return subject; }
    public void setSubject(String v) { subject = v; }
    public String getDepartment() { return department; }
    public void setDepartment(String v) { department = v; }
    public Integer getSemester() { return semester; }
    public void setSemester(Integer v) { semester = v; }
    public String getDescription() { return description; }
    public void setDescription(String v) { description = v; }
    public String getStoredName() { return storedName; }
    public void setStoredName(String v) { storedName = v; }
    public String getOriginalName() { return originalName; }
    public void setOriginalName(String v) { originalName = v; }
    public String getContentType() { return contentType; }
    public void setContentType(String v) { contentType = v; }
    public Long getSize() { return size; }
    public void setSize(Long v) { size = v; }
    public Instant getUploadedAt() { return uploadedAt; }
    public String getAcademicLevel() { return academicLevel; }
    public void setAcademicLevel(String v) { academicLevel = v; }
    public String getTargetClass() { return targetClass; }
    public void setTargetClass(String v) { targetClass = v; }
    public String getTargetSection() { return targetSection; }
    public void setTargetSection(String v) { targetSection = v; }
    public String getAcademicYear() { return academicYear; }
    public void setAcademicYear(String v) { academicYear = v; }
    public String getCourse() { return course; }
    public void setCourse(String v) { course = v; }
}
