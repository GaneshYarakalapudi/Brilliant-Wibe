package com.b78.studentapp.controller;

import com.b78.studentapp.entity.Account;
import com.b78.studentapp.repository.AccountRepository;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/admin/students")
@CrossOrigin(origins = "http://localhost:3000")
public class AdminStudentController {
    private final AccountRepository accounts;

    public AdminStudentController(AccountRepository accounts) { this.accounts = accounts; }

    @GetMapping
    public java.util.List<Map<String, Object>> list(
            @RequestParam(required = false) String academicLevel,
            @RequestParam(required = false) String classGrade,
            @RequestParam(required = false) String course,
            @RequestParam(required = false) String search) {
        String level = clean(academicLevel).toUpperCase(Locale.ROOT);
        String grade = clean(classGrade);
        String selectedCourse = clean(course);
        String query = clean(search).toLowerCase(Locale.ROOT);
        return accounts.findAll().stream().filter(a -> "STUDENT".equalsIgnoreCase(a.getRole()))
                .filter(a -> level.isBlank() || level.equalsIgnoreCase(a.getAcademicLevel()))
                .filter(a -> grade.isBlank() || grade.equalsIgnoreCase(a.getClassGrade()))
                .filter(a -> selectedCourse.isBlank() || selectedCourse.equalsIgnoreCase(a.getCourse()))
                .filter(a -> query.isBlank() || contains(a.getName(), query) || contains(a.getEmail(), query)
                        || contains(a.getRollNumber(), query))
                .map(this::view).toList();
    }

    private boolean contains(String value, String query) {
        return value != null && value.toLowerCase(Locale.ROOT).contains(query);
    }
    private String clean(String value) { return value == null ? "" : value.trim(); }
    private Map<String, Object> view(Account account) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("id", account.getId()); data.put("name", account.getName()); data.put("email", account.getEmail());
        data.put("rollNumber", account.getRollNumber()); data.put("academicLevel", account.getAcademicLevel());
        data.put("academicProgram", account.getAcademicProgram()); data.put("schoolName", account.getSchoolName());
        data.put("classGrade", account.getClassGrade()); data.put("section", account.getSection());
        data.put("board", account.getBoard()); data.put("collegeName", account.getCollegeName());
        data.put("course", account.getCourse()); data.put("department", account.getDepartment());
        data.put("yearOfStudy", account.getYearOfStudy()); data.put("semester", account.getSemester());
        data.put("academicYear", account.getAcademicYear());
        return data;
    }
}
