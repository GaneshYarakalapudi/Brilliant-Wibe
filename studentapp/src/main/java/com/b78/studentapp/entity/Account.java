package com.b78.studentapp.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "accounts", uniqueConstraints = {
        @UniqueConstraint(columnNames = "email"),
        @UniqueConstraint(columnNames = "roll_number"),
        @UniqueConstraint(columnNames = "employee_id")
})
public class Account {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false) private String name;
    @Column(nullable = false) private String email;
    @Column(name = "roll_number") private String rollNumber;
    @Column(name = "employee_id") private String employeeId;
    private String phone;
    private String department;
    private Integer yearOfStudy;
    @Column(nullable = false) private String password;
    @Column(nullable = false) private String role;

    @Column(name = "academic_level", length = 20) private String academicLevel;
    @Column(name = "academic_program", length = 40) private String academicProgram;
    @Column(name = "school_name", length = 160) private String schoolName;
    @Column(name = "class_grade", length = 20) private String classGrade;
    @Column(length = 20) private String section;
    @Column(length = 100) private String board;
    @Column(name = "college_name", length = 160) private String collegeName;
    @Column(length = 160) private String course;
    private Integer semester;
    @Column(name = "academic_year", length = 30) private String academicYear;

    public Long getId() { return id; }
    public String getName() { return name; }
    public void setName(String v) { name = v; }
    public String getEmail() { return email; }
    public void setEmail(String v) { email = v; }
    public String getRollNumber() { return rollNumber; }
    public void setRollNumber(String v) { rollNumber = v; }
    public String getEmployeeId() { return employeeId; }
    public void setEmployeeId(String v) { employeeId = v; }
    public String getPhone() { return phone; }
    public void setPhone(String v) { phone = v; }
    public String getDepartment() { return department; }
    public void setDepartment(String v) { department = v; }
    public Integer getYearOfStudy() { return yearOfStudy; }
    public void setYearOfStudy(Integer v) { yearOfStudy = v; }
    public String getPassword() { return password; }
    public void setPassword(String v) { password = v; }
    public String getRole() { return role; }
    public void setRole(String v) { role = v; }
    public String getAcademicLevel() { return academicLevel; }
    public void setAcademicLevel(String v) { academicLevel = v; }
    public String getAcademicProgram() { return academicProgram; }
    public void setAcademicProgram(String v) { academicProgram = v; }
    public String getSchoolName() { return schoolName; }
    public void setSchoolName(String v) { schoolName = v; }
    public String getClassGrade() { return classGrade; }
    public void setClassGrade(String v) { classGrade = v; }
    public String getSection() { return section; }
    public void setSection(String v) { section = v; }
    public String getBoard() { return board; }
    public void setBoard(String v) { board = v; }
    public String getCollegeName() { return collegeName; }
    public void setCollegeName(String v) { collegeName = v; }
    public String getCourse() { return course; }
    public void setCourse(String v) { course = v; }
    public Integer getSemester() { return semester; }
    public void setSemester(Integer v) { semester = v; }
    public String getAcademicYear() { return academicYear; }
    public void setAcademicYear(String v) { academicYear = v; }
}
